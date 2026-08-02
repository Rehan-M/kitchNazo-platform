import {
  BadRequestException,
  Body,
  Controller,
  Headers,
  Post,
  Req,
} from '@nestjs/common';
import type { RawBodyRequest } from '@nestjs/common';
import { Request } from 'express';
import Stripe from 'stripe';
import { OrderStatus } from '../common/enums/order-status.enum';
import { OrdersService } from '../orders/orders.service';
import { PaymentsService } from './payments.service';

@Controller('payments')
export class PaymentsController {
  constructor(
    private readonly paymentsService: PaymentsService,
    private readonly ordersService: OrdersService,
  ) {}

  @Post('create-intent')
  async createIntent(@Body() body: { amountInCents: number }) {
    const amountInCents = body?.amountInCents;

    if (!Number.isInteger(amountInCents) || amountInCents < 50) {
      throw new BadRequestException(
        'amountInCents must be an integer of at least 50',
      );
    }

    const paymentIntent = await this.paymentsService.createPaymentIntent(
      amountInCents,
      process.env.STRIPE_CURRENCY ?? 'cad',
    );

    if (!paymentIntent.client_secret) {
      throw new BadRequestException('Payment intent is missing a client secret');
    }

    return { clientSecret: paymentIntent.client_secret };
  }

  @Post('webhook')
  async handleWebhook(
    @Req() req: RawBodyRequest<Request>,
    @Headers('stripe-signature') signature: string,
  ) {
    const event = this.paymentsService
      .getStripeClient()
      .webhooks.constructEvent(
        req.rawBody as Buffer,
        signature,
        process.env.STRIPE_WEBHOOK_SECRET as string,
      );

    if (event.type === 'payment_intent.succeeded') {
      const paymentIntent = event.data.object as Stripe.PaymentIntent;
      await this.ordersService.updateOrderStatusByPaymentIntent(
        paymentIntent.id,
        OrderStatus.PENDING,
      );
    }

    return { received: true };
  }
}
