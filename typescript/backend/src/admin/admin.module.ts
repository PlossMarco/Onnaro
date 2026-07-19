import { Module } from '@nestjs/common';
import { AdminController } from './admin.controller';
import { PaymentService } from '../payments/payment.service';

@Module({
  controllers: [AdminController],
  providers: [PaymentService],
})
export class AdminModule {}
