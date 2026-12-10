import { Controller, Get, Post, Body, UseGuards, Param, Req, Query, Redirect } from '@nestjs/common';
import { PaymentService } from './payment.service';
import { PayPalOAuthService } from './paypal-oauth.service';
import { StripeOAuthService } from './stripe-oauth.service';
import { JwtGuard } from '../auth/jwt.guard';
import { Wallet } from '../entities/wallet.entity';
import { PaymentMethod, PaymentMethodType } from '../entities/payment-method.entity';
import { Withdrawal } from '../entities/withdrawal.entity';
import { Transaction } from '../entities/transaction.entity';

@Controller('api/payments')
@UseGuards(JwtGuard)
export class PaymentController {
  constructor(
    private paymentService: PaymentService,
    private paypalOAuthService: PayPalOAuthService,
    private stripeOAuthService: StripeOAuthService,
  ) {}

  // === Wallet ===

  @Get('wallet')
  async getWallet(@Req() req: any): Promise<Wallet> {
    return this.paymentService.getWallet(req.user.id);
  }

  // === Payment Methods ===

  @Get('payment-methods')
  async getPaymentMethods(@Req() req: any): Promise<PaymentMethod[]> {
    return this.paymentService.getPaymentMethods(req.user.id);
  }

  @Post('payment-methods')
  async addPaymentMethod(
    @Req() req: any,
    @Body() body: { type: PaymentMethodType; identifier: string; displayName: string },
  ): Promise<PaymentMethod> {
    return this.paymentService.addPaymentMethod(
      req.user.id,
      body.type,
      body.identifier,
      body.displayName,
    );
  }

  @Post('payment-methods/:id/confirm')
  async confirmPaymentMethod(
    @Req() req: any,
    @Param('id') id: string,
    @Body() body: { code: string },
  ): Promise<PaymentMethod> {
    return this.paymentService.confirmPaymentMethod(req.user.id, Number(id), body.code);
  }

  // === Withdrawals ===

  @Post('withdrawals')
  async requestWithdrawal(
    @Req() req: any,
    @Body() body: { amount: number; paymentMethodId: number },
  ): Promise<Withdrawal> {
    // Sends straight away only for a destination that was confirmed by e-mail
    // and has since sat out the trust delay; everything else stays PENDING.
    return this.paymentService.requestWithdrawalAndAutoApprove(req.user.id, body.amount, body.paymentMethodId);
  }

  @Get('withdrawals')
  async getWithdrawals(@Req() req: any): Promise<Withdrawal[]> {
    return this.paymentService.getWithdrawals(req.user.id);
  }

  @Get('withdrawals/:id')
  async getWithdrawal(@Req() req: any, @Param('id') id: number): Promise<Withdrawal> {
    // TODO: Implement get single withdrawal with user check
    return null;
  }

  // === Transaction History ===

  @Get('transactions')
  async getTransactionHistory(
    @Req() req: any,
    @Body() body?: { limit?: number },
  ): Promise<Transaction[]> {
    return this.paymentService.getTransactionHistory(req.user.id, body?.limit || 50);
  }

  // === OAuth Integration ===

  @Get('oauth/paypal/auth-url')
  async getPayPalAuthUrl(@Req() req: any): Promise<any> {
    const redirectUri = `${process.env.BACKEND_URL}/api/payments/oauth/paypal/callback`;
    const authUrl = this.paypalOAuthService.getAuthorizationUrl(redirectUri);
    return { authUrl };
  }

  @Get('oauth/paypal/callback')
  @Redirect()
  async paypalCallback(@Query('code') code: string, @Req() req: any): Promise<any> {
    try {
      const redirectUri = `${process.env.BACKEND_URL}/api/payments/oauth/paypal/callback`;
      const tokenData = await this.paypalOAuthService.exchangeCodeForToken(code, redirectUri);
      const userInfo = await this.paypalOAuthService.getUserInfo(tokenData.access_token);

      // Save payment method
      const method = await this.paymentService.connectPayPalAccount(req.user.id, userInfo, tokenData);

      // Redirect to frontend with success
      return { url: `${process.env.FRONTEND_URL}/profile?payment=paypal-connected&method=${method.id}` };
    } catch (error) {
      return { url: `${process.env.FRONTEND_URL}/profile?payment=error&reason=${(error as Error).message}` };
    }
  }

  @Get('oauth/stripe/auth-url')
  async getStripeAuthUrl(@Req() req: any): Promise<any> {
    const redirectUri = `${process.env.BACKEND_URL}/api/payments/oauth/stripe/callback`;
    const state = Buffer.from(JSON.stringify({ userId: req.user.id, timestamp: Date.now() })).toString('base64');
    const authUrl = this.stripeOAuthService.getAuthorizationUrl(redirectUri, state);
    return { authUrl };
  }

  @Get('oauth/stripe/callback')
  @Redirect()
  async stripeCallback(@Query('code') code: string, @Query('state') state: string, @Req() req: any): Promise<any> {
    try {
      const tokenData = await this.stripeOAuthService.exchangeCodeForToken(code);
      const accountInfo = await this.stripeOAuthService.getAccountInfo(tokenData.access_token);

      // Parse user ID from state
      const stateData = JSON.parse(Buffer.from(state, 'base64').toString());

      // Save payment method
      const method = await this.paymentService.connectStripeAccount(stateData.userId, accountInfo, tokenData);

      return { url: `${process.env.FRONTEND_URL}/profile?payment=stripe-connected&method=${method.id}` };
    } catch (error) {
      return { url: `${process.env.FRONTEND_URL}/profile?payment=error&reason=${(error as Error).message}` };
    }
  }

  @Post('disconnect/:methodId')
  async disconnectPaymentMethod(@Param('methodId') methodId: number, @Req() req: any): Promise<any> {
    await this.paymentService.disconnectPaymentMethod(req.user.id, methodId);
    return { success: true, message: 'Payment method disconnected' };
  }
}
