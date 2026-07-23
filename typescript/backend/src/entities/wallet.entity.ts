import { decimalTransformer } from './column-types';
import { Entity, PrimaryColumn, Column, ManyToOne, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { User } from './user.entity';

@Entity('wallets')
export class Wallet {
  @PrimaryColumn()
  userId: number;

  @ManyToOne(() => User, (user) => user.wallet, { onDelete: 'CASCADE' })
  user: User;

  @Column('numeric', { precision: 12, scale: 2, default: 0, transformer: decimalTransformer })
  balance: number; // Total balance available for withdrawal

  @Column('numeric', { precision: 12, scale: 2, default: 0, transformer: decimalTransformer })
  pending: number; // Balance in pending withdrawals

  @Column('numeric', { precision: 12, scale: 2, default: 0, transformer: decimalTransformer })
  withdrawn: number; // Total withdrawn lifetime

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
