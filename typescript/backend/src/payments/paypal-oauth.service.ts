import { Injectable, Logger, BadRequestException } from '@nestjs/common';
import axios from 'axios';

interface PayPalOAuthToken {
  access_token: string;
  token_type: string;
  expires_in: number;
  refresh_token?: string;
}

interface PayPalUserInfo {
  user_id: string;
  email: string;
  name?: string;
  verified_account: boolean;
}

@Injectable()
export class PayPalOAuthService {
  private readonly logger = new Logger(PayPalOAuthService.name);
  private readonly sandboxUrl = 'https://www.sandbox.paypal.com';
  private readonly productionUrl = 'https://www.paypal.com';
  private readonly apiUrl = process.env.PAYPAL_SANDBOX === 'true'
    ? 'https://api.sandbox.paypal.com'
    : 'https://api.paypal.com';

  constructor() {}

  /**
   * Generate PayPal OAuth login URL
   * User redirects to this URL to authorize our app
   */
  getAuthorizationUrl(redirectUri: string): string {
    const baseUrl = process.env.PAYPAL_SANDBOX === 'true' ? this.sandboxUrl : this.productionUrl;

    const params = new URLSearchParams({
      client_id: process.env.PAYPAL_CLIENT_ID || '',
      response_type: 'code',
      scope: 'openid profile email https://api.paypal.com/v1/payments/payouts',
      redirect_uri: redirectUri,
      state: Buffer.from(JSON.stringify({ timestamp: Date.now() })).toString('base64'),
    });

    return `${baseUrl}/signin/authorize?${params.toString()}`;
  }

  /**
   * Exchange authorization code for access token
   */
  async exchangeCodeForToken(code: string, redirectUri: string): Promise<PayPalOAuthToken> {
    try {
      const response = await axios.post(
        `${this.apiUrl}/v1/oauth2/token`,
        new URLSearchParams({
          grant_type: 'authorization_code',
          code,
          redirect_uri: redirectUri,
        }),
        {
          auth: {
            username: process.env.PAYPAL_CLIENT_ID || '',
            password: process.env.PAYPAL_CLIENT_SECRET || '',
          },
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
          },
        },
      );

      return response.data;
    } catch (error) {
      this.logger.error('Failed to exchange code for token:', error);
      throw new BadRequestException('Failed to authenticate with PayPal');
    }
  }

  /**
   * Get PayPal user info using access token
   */
  async getUserInfo(accessToken: string): Promise<PayPalUserInfo> {
    try {
      const response = await axios.get(`${this.apiUrl}/v1/oauth2/token/userinfo`, {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
      });

      return {
        user_id: response.data.user_id,
        email: response.data.email,
        name: response.data.name,
        verified_account: response.data.verified_account || false,
      };
    } catch (error) {
      this.logger.error('Failed to get user info:', error);
      throw new BadRequestException('Failed to get PayPal user info');
    }
  }

  /**
   * Refresh access token
   */
  async refreshAccessToken(refreshToken: string): Promise<PayPalOAuthToken> {
    try {
      const response = await axios.post(
        `${this.apiUrl}/v1/oauth2/token`,
        new URLSearchParams({
          grant_type: 'refresh_token',
          refresh_token: refreshToken,
        }),
        {
          auth: {
            username: process.env.PAYPAL_CLIENT_ID || '',
            password: process.env.PAYPAL_CLIENT_SECRET || '',
          },
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
          },
        },
      );

      return response.data;
    } catch (error) {
      this.logger.error('Failed to refresh token:', error);
      throw new BadRequestException('Failed to refresh PayPal token');
    }
  }
}
