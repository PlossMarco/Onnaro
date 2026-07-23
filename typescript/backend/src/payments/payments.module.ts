import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PaymentController } from './payment.controller';
import { PaymentService } from './payment.service';
import { StripeService } from './stripe.service';
import { PayPalService } from './paypal.service';
import { StripeOAuthService } from './stripe-oauth.service';
import { PayPalOAuthService } from './paypal-oauth.service';
import { AuditService } from '../audit/audit.service';
import { Wallet } from '../entities/wallet.entity';
import { PaymentMethod } from '../entities/payment-method.entity';
import { Withdrawal } from '../entities/withdrawal.entity';
import { Transaction } from '../entities/transaction.entity';
import { AuditLog } from '../entities/audit-log.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([Wallet, PaymentMethod, Withdrawal, Transaction, AuditLog]),
  ],
  controllers: [PaymentController],
  providers: [
    PaymentService,
    StripeService,
    PayPalService,
    StripeOAuthService,
    PayPalOAuthService,
    AuditService,
  ],
  exports: [PaymentService],
})
export class PaymentsModule {}
