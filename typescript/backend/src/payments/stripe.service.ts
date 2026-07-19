import { Injectable, Logger, BadRequestException } from '@nestjs/common';
import Stripe from 'stripe';

@Injectable()
export class StripeService {
  private readonly logger = new Logger(StripeService.name);
  private stripe: Stripe;

  constructor() {
    this.stripe = new Stripe(process.env.STRIPE_SECRET_KEY || '', {
      apiVersion: '2023-10-16',
    });
  }

  async verifyBankAccount(bankAccountToken: string): Promise<boolean> {
    try {
      // In production, verify with Stripe that token is valid
      // For now, assume token is valid if provided
      return true;
    } catch (error) {
      this.logger.error('Bank account verification failed:', error);
      throw new BadRequestException('Invalid bank account');
    }
  }

  async transferToBank(bankAccountToken: string, amountInCents: number): Promise<string> {
    try {
      // Create connected account transfer
      // This requires Stripe Connect setup
      // For MVP, we can use simple transfer or bank account

      const transfer = await this.stripe.transfers.create({
        amount: Math.round(amountInCents * 100), // Convert to cents
        currency: 'eur',
        destination: bankAccountToken, // Connected account ID
        description: 'AppGlückspot withdrawal',
      });

      this.logger.log(`Stripe transfer created: ${transfer.id}`);
      return transfer.id;
    } catch (error) {
      this.logger.error('Stripe transfer failed:', error);
      throw new BadRequestException(`Stripe transfer failed: ${(error as Error).message}`);
    }
  }

  async createConnectedAccount(email: string, country: string): Promise<string> {
    try {
      const account = await this.stripe.accounts.create({
        type: 'express',
        email,
        country,
        capabilities: {
          transfers: { requested: true },
        },
      });

      this.logger.log(`Stripe Connect account created: ${account.id}`);
      return account.id;
    } catch (error) {
      this.logger.error('Failed to create Stripe Connect account:', error);
      throw new BadRequestException('Failed to create payment account');
    }
  }

  async getAccountBalance(accountId: string): Promise<number> {
    try {
      const balance = await this.stripe.balance.retrieve({ stripeAccount: accountId });
      const available = balance.available[0]?.amount || 0;
      return available / 100; // Convert from cents
    } catch (error) {
      this.logger.error('Failed to get account balance:', error);
      throw new BadRequestException('Failed to retrieve balance');
    }
  }

  // Webhook handler for Stripe events
  // @ts-ignore
  async handleWebhook(event: Stripe.Event): Promise<void> {
    // @ts-ignore
    switch (event.type) {
      case 'transfer.created':
        this.logger.log(`Transfer created: ${(event.data.object as Stripe.Transfer).id}`);
        break;
      // @ts-ignore
      case 'transfer.failed':
        // @ts-ignore
        this.logger.error(`Transfer failed: ${(event.data.object as Stripe.Transfer).id}`);
        break;
      case 'account.updated':
        this.logger.log(`Account updated: ${(event.data.object as Stripe.Account).id}`);
        break;
      default:
        this.logger.debug(`Unhandled Stripe event: ${event.type}`);
    }
  }
}
