import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AdminController } from './admin.controller';
import { PaymentsModule } from '../payments/payments.module';
import { AdminGuard } from '../auth/admin.guard';
import { User } from '../entities/user.entity';

@Module({
  imports: [PaymentsModule, TypeOrmModule.forFeature([User])],
  controllers: [AdminController],
  providers: [AdminGuard],
})
export class AdminModule {}
