import { Injectable, Logger, BadRequestException } from '@nestjs/common';
import axios, { AxiosInstance } from 'axios';

interface PayPalAccessToken {
  access_token: string;
  token_type: string;
  expires_in: number;
}

interface PayPalPayoutRequest {
  email_subject?: string;
  email_message?: string;
  recipient_type: 'EMAIL' | 'PHONENUMBER' | 'PAYPAL_ID';
  recipients: Array<{
    recipient_wallet: 'PAYPAL';
    amount: {
      value: string;
      currency: string;
    };
    receiver: string; // Email or PayPal ID
    note?: string;
    sender_item_id?: string;
  }>;
}

@Injectable()
export class PayPalService {
  private readonly logger = new Logger(PayPalService.name);
  private client: AxiosInstance;
  private accessToken: string;
  private tokenExpiresAt: Date;

  constructor() {
    const baseURL = process.env.PAYPAL_SANDBOX === 'true'
      ? 'https://api.sandbox.paypal.com'
      : 'https://api.paypal.com';

    this.client = axios.create({
      baseURL,
      auth: {
        username: process.env.PAYPAL_CLIENT_ID || '',
        password: process.env.PAYPAL_CLIENT_SECRET || '',
      },
    });

    this.tokenExpiresAt = new Date(0);
  }

  private async getAccessToken(): Promise<string> {
    // Return cached token if still valid
    if (this.accessToken && this.tokenExpiresAt > new Date()) {
      return this.accessToken;
    }

    try {
      const response = await this.client.post<PayPalAccessToken>(
        '/v1/oauth2/token',
        'grant_type=client_credentials',
        {
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
          },
        },
      );

      this.accessToken = response.data.access_token;
      this.tokenExpiresAt = new Date(Date.now() + response.data.expires_in * 1000);

      return this.accessToken;
    } catch (error) {
      this.logger.error('Failed to get PayPal access token:', error);
      throw new BadRequestException('Failed to authenticate with PayPal');
    }
  }

  async verifyEmail(email: string): Promise<boolean> {
    try {
      // In production, you could verify the email exists in PayPal
      // For now, just validate format
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        throw new BadRequestException('Invalid email format');
      }
      return true;
    } catch (error) {
      this.logger.error('Email verification failed:', error);
      throw new BadRequestException('Invalid email address');
    }
  }

  async sendMoney(email: string, amount: number): Promise<string> {
    try {
      const token = await this.getAccessToken();

      const payoutRequest: PayPalPayoutRequest = {
        email_subject: 'AppGlückspot Withdrawal',
        email_message: `You have received €${amount.toFixed(2)} from AppGlückspot lottery winnings.`,
        recipient_type: 'EMAIL',
        recipients: [
          {
            recipient_wallet: 'PAYPAL',
            amount: {
              value: amount.toFixed(2),
              currency: 'EUR',
            },
            receiver: email,
            note: 'Lottery winnings',
          },
        ],
      };

      const response = await this.client.post(
        '/v1/payments/payouts',
        payoutRequest,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        },
      );

      const batchId = response.data.batch_header.payout_batch_id;
      this.logger.log(`PayPal payout created: ${batchId}`);

      return batchId;
    } catch (error) {
      this.logger.error('PayPal payout failed:', error);
      throw new BadRequestException(`PayPal transfer failed: ${(error as Error).message}`);
    }
  }

  async getPayoutStatus(batchId: string): Promise<string> {
    try {
      const token = await this.getAccessToken();

      const response = await this.client.get(
        `/v1/payments/payouts/${batchId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      return response.data.batch_header.batch_status;
    } catch (error) {
      this.logger.error('Failed to get payout status:', error);
      throw new BadRequestException('Failed to retrieve payout status');
    }
  }

  // Webhook handler for PayPal Instant Payment Notifications (IPN)
  async handleWebhook(data: Record<string, string>): Promise<void> {
    const txnId = data.txn_id;
    const status = data.payment_status;

    switch (status) {
      case 'Completed':
        this.logger.log(`PayPal transaction completed: ${txnId}`);
        break;
      case 'Failed':
        this.logger.error(`PayPal transaction failed: ${txnId}`);
        break;
      case 'Pending':
        this.logger.log(`PayPal transaction pending: ${txnId}`);
        break;
      default:
        this.logger.debug(`PayPal transaction status: ${status}`);
    }
  }
}
