import {
  HttpException,
  Injectable,
  Logger,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import OpenAI, { APIError } from 'openai';
import type { ClerkAuthUser } from '../auth/clerk/clerk-user.decorator';
import type { HelpChatDto, HelpChatMessageDto } from './dto/help-chat.dto';

export type HelpAgentRoleContext =
  | 'customer'
  | 'kitchen'
  | 'driver'
  | 'admin';

@Injectable()
export class HelpAgentService {
  private readonly logger = new Logger(HelpAgentService.name);
  private readonly openai: OpenAI | null;

  constructor(private readonly configService: ConfigService) {
    const apiKey = this.configService.get<string>('OPENAI_API_KEY')?.trim();
    this.openai = apiKey ? new OpenAI({ apiKey }) : null;
  }

  async chat(dto: HelpChatDto, clerkUser: ClerkAuthUser) {
    const roleContext = this.resolveRoleContext(clerkUser);
    const systemPrompt = this.buildSystemPrompt(roleContext);

    const history = (dto.history ?? []).slice(-20);
    const messages: OpenAI.Chat.Completions.ChatCompletionMessageParam[] = [
      { role: 'system', content: systemPrompt },
      ...history.map(
        (item): OpenAI.Chat.Completions.ChatCompletionMessageParam => ({
          role: item.role,
          content: item.content,
        }),
      ),
      { role: 'user', content: dto.message.trim() },
    ];

    let reply: string;

    if (!this.openai) {
      reply = this.buildOfflineReply(roleContext, dto.message, {
        reason: 'unconfigured',
      });
    } else {
      try {
        reply = await this.completeWithOpenAi(messages);
      } catch (error) {
        if (this.isQuotaOrRateLimitError(error)) {
          this.logger.warn(
            `OpenAI quota/rate limit hit; falling back to offline help reply (${this.describeOpenAiError(error)})`,
          );
          reply = this.buildOfflineReply(roleContext, dto.message, {
            reason: 'quota',
          });
        } else if (error instanceof HttpException) {
          throw error;
        } else {
          this.logger.error(
            `OpenAI help agent failed: ${this.describeOpenAiError(error)}`,
          );
          throw new ServiceUnavailableException(
            this.userFacingOpenAiMessage(error),
          );
        }
      }
    }

    const nextHistory: HelpChatMessageDto[] = [
      ...history,
      { role: 'user' as const, content: dto.message.trim() },
      { role: 'assistant' as const, content: reply },
    ].slice(-40);

    return {
      reply,
      roleContext,
      history: nextHistory,
    };
  }

  private async completeWithOpenAi(
    messages: OpenAI.Chat.Completions.ChatCompletionMessageParam[],
  ): Promise<string> {
    if (!this.openai) {
      throw new ServiceUnavailableException('OpenAI client is not configured');
    }

    const model =
      this.configService.get<string>('OPENAI_HELP_MODEL')?.trim() ||
      'gpt-4o-mini';

    const completion = await this.openai.chat.completions.create({
      model,
      temperature: 0.4,
      max_tokens: 700,
      messages,
    });

    const content = completion.choices[0]?.message?.content?.trim();
    if (!content) {
      throw new ServiceUnavailableException('Help agent returned an empty reply');
    }

    return content;
  }

  private isQuotaOrRateLimitError(error: unknown): boolean {
    if (!(error instanceof APIError)) {
      return false;
    }

    return (
      error.status === 429 ||
      error.code === 'insufficient_quota' ||
      error.code === 'rate_limit_exceeded' ||
      error.type === 'insufficient_quota'
    );
  }

  private describeOpenAiError(error: unknown): string {
    if (error instanceof APIError) {
      return `${error.status ?? 'unknown'} ${error.code ?? error.type ?? error.message}`;
    }

    return error instanceof Error ? error.message : String(error);
  }

  private userFacingOpenAiMessage(error: unknown): string {
    if (error instanceof APIError) {
      if (this.isQuotaOrRateLimitError(error)) {
        return 'The AI help service is temporarily unavailable because the OpenAI account is out of quota. Please add billing credit at platform.openai.com, or try again later.';
      }

      return (
        error.message ||
        'The AI help service is temporarily unavailable. Please try again shortly.'
      );
    }

    return 'The AI help service is temporarily unavailable. Please try again shortly.';
  }

  private resolveRoleContext(clerkUser: ClerkAuthUser): HelpAgentRoleContext {
    const role =
      typeof clerkUser.publicMetadata?.role === 'string'
        ? clerkUser.publicMetadata.role
        : 'customer';

    if (role === 'kitchen_owner' || role === 'kitchen_staff') {
      return 'kitchen';
    }

    if (role === 'driver') {
      return 'driver';
    }

    if (role === 'admin') {
      return 'admin';
    }

    return 'customer';
  }

  private buildSystemPrompt(roleContext: HelpAgentRoleContext): string {
    const base = [
      'You are the KitchNazo Help Agent for a three-sided local food marketplace.',
      'Be concise, accurate, and friendly. Prefer short actionable answers.',
      'If you are unsure, say so and suggest contacting support via the Contact page.',
      'Never invent payout amounts, legal advice, or policy guarantees beyond the context below.',
    ].join(' ');

    if (roleContext === 'kitchen') {
      return [
        base,
        'The current user is a Kitchen Owner / kitchen staff member.',
        'Key kitchen context:',
        '- Platform service fee: KitchNazo charges approximately 10% on order subtotals as a marketplace fee.',
        '- Order preparation lifecycle: incoming order → kitchen prepares food → mark ready for pickup → driver collects → customer receives. Keep prep times honest and update status promptly.',
        '- Kitchen Vendor Agreement: kitchen partners accept insurance, premises liability, and food-safety responsibilities at application time before admin approval.',
        '- Food safety: kitchens must maintain valid food handler certification and hygienic preparation practices.',
        '- Dashboard: menus, deals, promotions, open/closed status, archives, and order cards live in the kitchen web dashboard.',
        'Answer only with guidance relevant to kitchen operations unless the user asks something general about the marketplace.',
      ].join('\n');
    }

    if (roleContext === 'driver') {
      return [
        base,
        'The current user is a Delivery Driver.',
        'Key driver context:',
        '- Pickup protocol: arrive at the kitchen address shown on the job, confirm the order, collect sealed food, and mark pickup when leaving the kitchen.',
        '- Drop-off protocol: navigate to the customer delivery address, contact the customer by phone if access is unclear, hand off the order, and confirm delivery in-app.',
        '- Privacy: use customer phone numbers only for delivery coordination.',
        '- Payouts: drivers earn delivery fees associated with completed trips; payout timing and amounts are shown in the driver app / account records once trips are completed. Do not invent specific dollar amounts.',
        '- Safety: follow traffic laws, handle food carefully, and never leave orders unattended without customer confirmation when required.',
        'Answer with driver-focused guidance unless the user asks something general.',
      ].join('\n');
    }

    if (roleContext === 'admin') {
      return [
        base,
        'The current user is a platform Admin.',
        'Help with registrations review, entity directories, suspensions, and operational troubleshooting.',
        'Remind admins to review certificates and Vendor Agreement timestamps before approving kitchen applications.',
      ].join('\n');
    }

    return [
      base,
      'The current user is a Customer.',
      'Key customer context:',
      '- Ordering: browse nearby kitchens, add items to cart, choose pickup or delivery, and check out securely.',
      '- Order tracking: after checkout, customers can follow preparation and delivery status in the app/web order tracking screens.',
      '- Food safety liability: kitchen partners are responsible for preparing food safely under the Kitchen Vendor Agreement; KitchNazo facilitates the marketplace and does not prepare the meals.',
      '- Refunds: refund eligibility depends on order status and issue type (missing items, never delivered, quality concerns). Advise customers to report issues promptly through support/contact channels; do not promise automatic refunds.',
      '- Group orders: customers may start or join group orders where participants add items and the host checks out.',
      'Answer with customer-focused guidance unless the user asks something general.',
    ].join('\n');
  }

  private buildOfflineReply(
    roleContext: HelpAgentRoleContext,
    message: string,
    options?: { reason?: 'quota' | 'unconfigured' },
  ): string {
    const prefix =
      options?.reason === 'quota'
        ? 'OpenAI quota/billing limit reached, so I am answering from built-in KitchNazo help notes. Add billing credit at platform.openai.com to restore full AI replies. '
        : 'Help Agent is running in offline mode (OPENAI_API_KEY not set). ';

    const normalized = message.trim().toLowerCase();
    const asksKitchenSignup =
      /(sign\s*up|apply|register|application|become|join).*(kitchen|merchant|owner)|kitchen.*(sign\s*up|apply|register|application)/i.test(
        normalized,
      ) ||
      (normalized.includes('kitchen') &&
        (normalized.includes('sign') ||
          normalized.includes('apply') ||
          normalized.includes('steps')));

    if (asksKitchenSignup) {
      return (
        prefix +
        'To sign up as a kitchen on KitchNazo: (1) Create an account and choose kitchen owner. ' +
        '(2) Open /apply/kitchen-owner and submit kitchen name, operating address, and contact details. ' +
        '(3) Confirm food-handler certification and upload your certificate. ' +
        '(4) Read and accept the Kitchen Vendor Agreement. ' +
        '(5) Wait for admin compliance review/approval. ' +
        '(6) After approval, finish storefront setup (branding/menu) in the kitchen dashboard, then open for orders. ' +
        'Platform fee is about 10% of the order subtotal.'
      );
    }

    if (roleContext === 'kitchen') {
      return (
        prefix +
        'As a kitchen partner: KitchNazo takes about a 10% service fee on subtotals. ' +
        'Prepare orders promptly, keep your Vendor Agreement and food-safety certificate current, ' +
        'and update order status when food is ready for pickup. ' +
        `You asked: "${message.trim()}".`
      );
    }

    if (roleContext === 'driver') {
      return (
        prefix +
        'As a driver: confirm pickup at the kitchen, handle food carefully, ' +
        'use the customer phone only for delivery coordination, and mark drop-off complete. ' +
        'Payouts follow completed trips in the driver app. ' +
        `You asked: "${message.trim()}".`
      );
    }

    return (
      prefix +
      'As a customer: track orders in the app after checkout. Kitchens prepare the food and are responsible for food safety; ' +
      'for refunds, report issues quickly via support. ' +
      `You asked: "${message.trim()}".`
    );
  }
}
