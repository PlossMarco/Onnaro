import { ENUM, decimalTransformer } from './column-types';
import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, CreateDateColumn } from 'typeorm';
import { User } from './user.entity';

export enum TransactionType {
  DRAW_WIN = 'DRAW_WIN',           // Won lottery
  LOGIN_BONUS = 'LOGIN_BONUS',     // Daily login reward
  STREAK_BONUS = 'STREAK_BONUS',   // 7-day streak bonus
  WITHDRAWAL = 'WITHDRAWAL',       // Money withdrawn (negative)
  WITHDRAWAL_FEE = 'WITHDRAWAL_FEE', // Fee charged (negative)
  REFUND = 'REFUND',               // Admin refund
  ADJUSTMENT = 'ADJUSTMENT',       // Admin adjustment
}

@Entity('transactions')
export class Transaction {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => User, (user) => user.transactions, { onDelete: 'CASCADE' })
  user: User;

  @Column({ type: ENUM, enum: TransactionType })
  type: TransactionType;

  @Column('numeric', { precision: 12, scale: 2, transformer: decimalTransformer })
  amount: number; // Can be negative for withdrawals

  @Column('numeric', { precision: 12, scale: 2, transformer: decimalTransformer })
  balanceBefore: number;

  @Column('numeric', { precision: 12, scale: 2, transformer: decimalTransformer })
  balanceAfter: number;

  @Column({ type: 'text', nullable: true })
  description: string;

  // Reference to related entities
  @Column({ type: 'int', nullable: true })
  drawId: number; // If DRAW_WIN

  @Column({ type: 'int', nullable: true })
  withdrawalId: number; // If WITHDRAWAL

  @Column({ type: 'text', nullable: true })
  metadata: string; // JSON: additional data

  @CreateDateColumn()
  createdAt: Date;
}
