import { TIMESTAMP, ENUM, decimalTransformer } from './column-types';
import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { User } from './user.entity';
import { PaymentMethod, PaymentMethodType } from './payment-method.entity';

export enum WithdrawalStatus {
  PENDING = 'PENDING',           // Waiting for admin approval
  APPROVED = 'APPROVED',         // Admin approved, processing
  PROCESSING = 'PROCESSING',     // Sending to payment provider
  COMPLETED = 'COMPLETED',       // Successfully transferred
  FAILED = 'FAILED',             // Payment failed
  CANCELLED = 'CANCELLED',       // User or admin cancelled
}

@Entity('withdrawals')
export class Withdrawal {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => User, (user) => user.withdrawals, { onDelete: 'CASCADE' })
  user: User;

  @ManyToOne(() => PaymentMethod)
  paymentMethod: PaymentMethod;

  @Column('numeric', { precision: 12, scale: 2, transformer: decimalTransformer })
  amount: number;

  @Column('numeric', { precision: 5, scale: 2, transformer: decimalTransformer })
  feePercentage: number; // Fee charged for this withdrawal

  @Column('numeric', { precision: 12, scale: 2, transformer: decimalTransformer })
  feeAmount: number; // Actual fee (amount * feePercentage / 100)

  @Column('numeric', { precision: 12, scale: 2, transformer: decimalTransformer })
  netAmount: number; // amount - feeAmount

  @Column({ type: ENUM, enum: WithdrawalStatus, default: WithdrawalStatus.PENDING })
  status: WithdrawalStatus;

  @Column({ type: ENUM, enum: PaymentMethodType })
  paymentType: PaymentMethodType;

  // Transaction IDs from payment providers
  @Column({ type: 'text', nullable: true })
  stripeTransferId: string;

  @Column({ type: 'text', nullable: true })
  paypalTransactionId: string;

  // Error message if failed
  @Column({ type: 'text', nullable: true })
  errorMessage: string;

  @CreateDateColumn()
  requestedAt: Date;

  @Column({ type: TIMESTAMP, nullable: true })
  approvedAt: Date;

  @Column({ type: TIMESTAMP, nullable: true })
  processedAt: Date;

  @Column({ type: TIMESTAMP, nullable: true })
  completedAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  // Notes from admin
  @Column({ type: 'text', nullable: true })
  adminNotes: string;
}
