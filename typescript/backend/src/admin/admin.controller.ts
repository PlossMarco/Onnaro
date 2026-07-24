import { Controller, Get, Post, Query, Param, UseGuards, Req } from '@nestjs/common';
import { PaymentService } from '../payments/payment.service';
import { AdminGuard } from '../auth/admin.guard';
import { Withdrawal } from '../entities/withdrawal.entity';

/**
 * Every route here is guarded by AdminGuard — see admin.guard.ts. Approving a
 * withdrawal moves real money, so this must never fall back to JwtGuard.
 */
@Controller('api/admin')
@UseGuards(AdminGuard)
export class AdminController {
  constructor(private paymentService: PaymentService) {}

  @Get('withdrawals')
  async getPendingWithdrawals(
    @Query('status') status: string = 'PENDING',
  ): Promise<Withdrawal[]> {
    return this.paymentService.getWithdrawalsByStatus(status);
  }

  @Post('withdrawals/:id/approve')
  async approveWithdrawal(@Param('id') id: number): Promise<any> {
    await this.paymentService.approveWithdrawal(id);
    return { success: true, message: 'Withdrawal approved' };
  }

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
