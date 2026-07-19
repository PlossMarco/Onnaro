import { Injectable, Logger, BadRequestException } from '@nestjs/common';
import axios from 'axios';

interface StripeOAuthToken {
  access_token: string;
  token_type: string;
  stripe_publishable_key: string;
  stripe_user_id: string;
  scope: string;
  livemode: boolean;
  refresh_token?: string;
}

interface StripeAccountInfo {
  id: string;
  object: string;
  type: string;
  email: string;
  country: string;
  charges_enabled: boolean;
  payouts_enabled: boolean;
}

@Injectable()
export class StripeOAuthService {
  private readonly logger = new Logger(StripeOAuthService.name);
  private readonly baseUrl = 'https://connect.stripe.com';
  private readonly apiUrl = 'https://api.stripe.com';

  constructor() {}

  /**
   * Generate Stripe OAuth login URL
   */
  getAuthorizationUrl(redirectUri: string, state: string): string {
    const params = new URLSearchParams({
      client_id: process.env.STRIPE_CLIENT_ID || '',
      response_type: 'code',
      scope: 'read_write',
      redirect_uri: redirectUri,
      state,
      stripe_landing: 'register',
    });

    return `${this.baseUrl}/oauth/authorize?${params.toString()}`;
  }

  /**
   * Exchange authorization code for access token
   */
  async exchangeCodeForToken(code: string): Promise<StripeOAuthToken> {
    try {
      const response = await axios.post(
        `${this.apiUrl}/v1/oauth/token`,
        {
          client_secret: process.env.STRIPE_SECRET_KEY,
          code,
          grant_type: 'authorization_code',
        },
        {
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
          },
        },
      );

      return response.data;
    } catch (error) {
      this.logger.error('Failed to exchange code for token:', error);
      throw new BadRequestException('Failed to authenticate with Stripe');
    }
  }

  /**
   * Get Stripe account info
   */
  async getAccountInfo(accessToken: string): Promise<StripeAccountInfo> {
    try {
      const response = await axios.get(`${this.apiUrl}/v1/account`, {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });

      return response.data;
    } catch (error) {
      this.logger.error('Failed to get account info:', error);
      throw new BadRequestException('Failed to get Stripe account info');
    }
  }

  /**
   * Revoke OAuth token (disconnect account)
   */
  async revokeToken(accessToken: string): Promise<void> {
    try {
      await axios.post(
        `${this.apiUrl}/v1/oauth/deauthorize`,
        {
          client_id: process.env.STRIPE_CLIENT_ID,
          access_token: accessToken,
        },
      );

      this.logger.log('Stripe token revoked');
    } catch (error) {
      this.logger.error('Failed to revoke token:', error);
      throw new BadRequestException('Failed to disconnect Stripe');
    }
  }
}
