import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  OneToOne,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { User } from './user.entity';

export enum NotificationCategory {
  LOTTERY = 'LOTTERY',
  ACCOUNT = 'ACCOUNT',
  SOCIAL = 'SOCIAL',
  PROMOTIONS = 'PROMOTIONS',
  SYSTEM = 'SYSTEM',
}

@Entity('notification_preferences')
export class NotificationPreference {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true })
  userId: number;

  @OneToOne(() => User)
  user: User;

  // LOTTERY: Draw starting (5 min before), Winner announcement
  @Column({ default: true })
  lotteryDrawStarting: boolean;

  @Column({ default: true })
  lotteryWinner: boolean;

  // ACCOUNT: Withdrawal approved, completed, failed
  @Column({ default: true })
  accountWithdrawalApproved: boolean;

  @Column({ default: true })
  accountWithdrawalCompleted: boolean;

  @Column({ default: true })
  accountWithdrawalFailed: boolean;

  // SOCIAL: Friend won, Friend position changed
  @Column({ default: true })
  socialFriendWon: boolean;

  @Column({ default: true })
  socialPositionChanged: boolean;

  // PROMOTIONS: General promotions
  @Column({ default: true })
  promotions: boolean;

  // SYSTEM: Maintenance alerts
  @Column({ default: true })
  systemAlerts: boolean;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
