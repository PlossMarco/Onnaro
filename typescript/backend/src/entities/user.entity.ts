import { TIMESTAMP, decimalTransformer } from './column-types';
import { Exclude } from 'class-transformer';
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
  OneToOne,
} from 'typeorm';
import { Participation } from './participation.entity';
import { Draw } from './draw.entity';
import { AuditLog } from './audit-log.entity';
import { Wallet } from './wallet.entity';
import { PaymentMethod } from './payment-method.entity';
import { Withdrawal } from './withdrawal.entity';
import { Transaction } from './transaction.entity';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true, length: 50 })
  name: string;

  @Column({ unique: true })
  email: string;

  @Exclude()
  @Column()
  password: string; // BCrypt hash — never serialized into API responses

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0, transformer: decimalTransformer })
  tickets: number;

  @Column({ default: true })
  active: boolean;

  // Grants access to the audit log and to approving withdrawals. Never set
  // through the API — only directly in the database, so a compromised
  // registration or profile endpoint can never mint an administrator.
  @Column({ default: false })
  isAdmin: boolean;

  // Login Streak & Gamification
  @Column({ default: 0 })
  consecutiveLoginDays: number;

  @Column({ type: TIMESTAMP, nullable: true })
  lastLoginDate: Date | null;

  // Video Stacking — videoStreakCount is the number of videos watched today;
  // the position in the doubling cycle is derived from it (see TicketRules).
  @Column({ default: 0 })
  videoStreakCount: number;

  @Column({ type: TIMESTAMP, nullable: true })
  lastVideoWatchDate: Date | null;

  // Tickets earned today across all sources, for the "Earned Today" tile.
  // Carries its own date because videos and login bonuses each move only
  // their own timestamp.
  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0, transformer: decimalTransformer })
  ticketsEarnedToday: number;

  @Column({ type: TIMESTAMP, nullable: true })
  ticketsEarnedDate: Date | null;

  // Password Reset
  @Exclude()
  @Column({ nullable: true })
  resetCode: string | null; // BCrypt hash — never serialized into API responses

  @Exclude()
  @Column({ type: TIMESTAMP, nullable: true })
  resetCodeExpiry: Date | null;

  // Referral System
  @Column({ nullable: true, unique: true, length: 10 })
  referralCode: string | null; // e.g., "XY2K9J"

  @Column({ type: 'integer', nullable: true })
  referredByUserId: number | null; // User who referred this user

  @Column({ type: TIMESTAMP, nullable: true })
  referralCompletedAt: Date | null; // When referral conditions met (1h + 100 ads)

  @Column({ type: 'integer', default: 0 })
  totalReferrals: number; // Count of successful referrals

  // Relations
  @OneToMany(() => Participation, (p) => p.user)
  participations: Participation[];

  @OneToMany(() => Draw, (d) => d.winner)
  winsAsWinner: Draw[];

  @OneToMany(() => AuditLog, (a) => a.user)
  auditLogs: AuditLog[];

  @OneToOne(() => Wallet, (w) => w.user)
  wallet: Wallet;

  @OneToMany(() => PaymentMethod, (pm) => pm.user)
  paymentMethods: PaymentMethod[];

  @OneToMany(() => Withdrawal, (w) => w.user)
  withdrawals: Withdrawal[];

  @OneToMany(() => Transaction, (t) => t.user)
  transactions: Transaction[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
