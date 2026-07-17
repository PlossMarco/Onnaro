import { Controller, Get, Post, Body, UseGuards, Param, Req } from '@nestjs/common';
import { PaymentService } from './payment.service';
import { JwtGuard } from '../auth/jwt.guard';
import { Wallet } from '../entities/wallet.entity';
import { PaymentMethod, PaymentMethodType } from '../entities/payment-method.entity';
import { Withdrawal } from '../entities/withdrawal.entity';
import { Transaction } from '../entities/transaction.entity';

@Controller('api/payments')
@UseGuards(JwtGuard)
export class PaymentController {
  constructor(private paymentService: PaymentService) {}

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

  // === Withdrawals ===

  @Post('withdrawals')
  async requestWithdrawal(
    @Req() req: any,
    @Body() body: { amount: number; paymentMethodId: number },
  ): Promise<Withdrawal> {
    return this.paymentService.requestWithdrawal(req.user.id, body.amount, body.paymentMethodId);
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
}
