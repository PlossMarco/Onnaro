import { Controller, Get, Post, Query, Param, UseGuards, Req } from '@nestjs/common';
import { PaymentService } from '../payments/payment.service';
import { JwtGuard } from '../auth/jwt.guard';
import { Withdrawal } from '../entities/withdrawal.entity';

@Controller('api/admin')
@UseGuards(JwtGuard)
export class AdminController {
  constructor(private paymentService: PaymentService) {}

  // Admin only - get pending withdrawals
  @Get('withdrawals')
  async getPendingWithdrawals(
    @Query('status') status: string = 'PENDING',
  ): Promise<Withdrawal[]> {
    return this.paymentService.getWithdrawalsByStatus(status);
  }

  // Admin only - approve withdrawal
  @Post('withdrawals/:id/approve')
  async approveWithdrawal(@Param('id') id: number): Promise<any> {
    await this.paymentService.approveWithdrawal(id);
    return { success: true, message: 'Withdrawal approved' };
  }

  // Admin only - reject withdrawal
  @Post('withdrawals/:id/reject')
  async rejectWithdrawal(@Param('id') id: number): Promise<any> {
    await this.paymentService.rejectWithdrawal(id);
    return { success: true, message: 'Withdrawal rejected' };
  }

  // Admin stats
  @Get('payments/stats')
  async getPaymentStats(): Promise<any> {
    return this.paymentService.getPaymentStats();
  }
}
