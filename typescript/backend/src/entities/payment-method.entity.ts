import { TIMESTAMP, ENUM, decimalTransformer } from './column-types';
import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, CreateDateColumn } from 'typeorm';
import { User } from './user.entity';

export enum PaymentMethodType {
  PAYPAL = 'PAYPAL',
  STRIPE = 'STRIPE',
}

export enum PaymentMethodStatus {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
  VERIFICATION_PENDING = 'VERIFICATION_PENDING',
  VERIFICATION_FAILED = 'VERIFICATION_FAILED',
}

@Entity('payment_methods')
export class PaymentMethod {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => User, (user) => user.paymentMethods, { onDelete: 'CASCADE' })
  user: User;

  @Column({ type: ENUM, enum: PaymentMethodType })
  type: PaymentMethodType;

  @Column({ type: ENUM, enum: PaymentMethodStatus, default: PaymentMethodStatus.ACTIVE })
  status: PaymentMethodStatus;

  // PayPal: email address
  // Stripe: bank account token (stored securely)
  @Column()
  identifier: string; // Encrypted PayPal email or Stripe bank account ID

  // For PayPal: "john@example.com"
  // For Stripe: "IBAN ending in 1234"
  @Column()
  displayName: string;

  @Column({ default: true })
  isDefault: boolean;

  @Column('numeric', { precision: 5, scale: 2, default: 0, transformer: decimalTransformer })
  feePercentage: number; // PayPal: 2.5%, Stripe: 1.5%

  @Column({ type: 'text', nullable: true })
  metadata: string; // JSON: additional provider data

  @CreateDateColumn()
  createdAt: Date;

  @Column({ type: TIMESTAMP, nullable: true })
  verifiedAt: Date;

  @Column({ type: TIMESTAMP, nullable: true })
  lastUsedAt: Date;
}
