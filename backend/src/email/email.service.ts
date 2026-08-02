import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Resend } from 'resend';

@Injectable()
export class EmailService {
  private readonly logger = new Logger(EmailService.name);
  private readonly resend: Resend | null;
  private readonly fromEmail: string;

  constructor(private readonly configService: ConfigService) {
    const apiKey = this.configService.get<string>('RESEND_API_KEY')?.trim();
    this.fromEmail =
      this.configService.get<string>('RESEND_FROM_EMAIL')?.trim() ||
      'KitchNazo <onboarding@resend.dev>';

    if (!apiKey) {
      this.logger.warn(
        'RESEND_API_KEY is not set — approval emails will be skipped until configured',
      );
      this.resend = null;
      return;
    }

    this.resend = new Resend(apiKey);
  }

  async sendApprovalEmail(ownerEmail: string, setupLink: string): Promise<void> {
    const subject = 'Your kitcheNazo Application has been Approved!';
    const html = this.buildApprovalEmailHtml(setupLink);

    if (!this.resend) {
      this.logger.warn(
        `Skipping approval email to ${ownerEmail} (Resend not configured). Setup link: ${setupLink}`,
      );
      return;
    }

    try {
      const { data, error } = await this.resend.emails.send({
        from: this.fromEmail,
        to: ownerEmail,
        subject,
        html,
      });

      if (error) {
        this.logger.error(
          `Resend failed to send approval email to ${ownerEmail}: ${error.message}`,
          error,
        );
        return;
      }

      this.logger.log(
        `Approval email sent to ${ownerEmail} (id: ${data?.id ?? 'unknown'})`,
      );
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      this.logger.error(
        `Unexpected error sending approval email to ${ownerEmail}: ${message}`,
        err instanceof Error ? err.stack : undefined,
      );
    }
  }

  private buildApprovalEmailHtml(setupLink: string): string {
    const safeLink = setupLink.replace(/"/g, '&quot;');

    return `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Application Approved</title>
  </head>
  <body style="margin:0;padding:0;background-color:#F4F1EC;font-family:Arial,Helvetica,sans-serif;color:#1A1A1A;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#F4F1EC;padding:32px 16px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background-color:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #F0E6DE;">
            <tr>
              <td style="background-color:#E85D04;padding:24px 28px;">
                <p style="margin:0;font-size:12px;letter-spacing:0.12em;text-transform:uppercase;color:#FFE4D1;font-weight:700;">kitcheNazo</p>
                <h1 style="margin:8px 0 0;font-size:22px;line-height:1.3;color:#ffffff;">You're approved!</h1>
              </td>
            </tr>
            <tr>
              <td style="padding:28px;">
                <p style="margin:0 0 16px;font-size:16px;line-height:1.6;color:#334155;">
                  Congratulations — your Kitchen Owner application has been approved.
                </p>
                <p style="margin:0 0 16px;font-size:16px;line-height:1.6;color:#334155;">
                  Next, finish setting up your storefront: upload your logo and banner,
                  choose your cuisine type, outline your initial menu, and add any launch deals.
                </p>
                <p style="margin:0 0 28px;font-size:16px;line-height:1.6;color:#334155;">
                  This only takes a few minutes and unlocks your kitchen for customers on kitcheNazo.
                </p>
                <table role="presentation" cellpadding="0" cellspacing="0" style="margin:0 auto 24px;">
                  <tr>
                    <td align="center" style="border-radius:12px;background-color:#E85D04;">
                      <a href="${safeLink}" style="display:inline-block;padding:14px 28px;font-size:14px;font-weight:700;letter-spacing:0.04em;text-transform:uppercase;text-decoration:none;color:#ffffff;">
                        Complete Kitchen Setup
                      </a>
                    </td>
                  </tr>
                </table>
                <p style="margin:0;font-size:13px;line-height:1.5;color:#64748b;">
                  If the button doesn't work, copy and paste this link into your browser:<br />
                  <a href="${safeLink}" style="color:#E85D04;word-break:break-all;">${safeLink}</a>
                </p>
              </td>
            </tr>
            <tr>
              <td style="padding:0 28px 28px;">
                <p style="margin:0;font-size:13px;line-height:1.5;color:#94a3b8;">
                  — The kitcheNazo Team
                </p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
  }
}
