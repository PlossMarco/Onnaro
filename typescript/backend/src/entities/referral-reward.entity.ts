import { TIMESTAMP, ENUM, decimalTransformer } from './column-types';
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
} from 'typeorm';
import { User } from './user.entity';

export enum RewardStatus {
  PENDING = 'PENDING', // Waiting for 1h + 100 ads
  ELIGIBLE = 'ELIGIBLE', // Conditions met, ready to reward
  COMPLETED = 'COMPLETED', // Reward distributed
  EXPIRED = 'EXPIRED', // Took too long, reward cancelled
}

@Entity('referral_rewards')
export class ReferralReward {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'integer' })
  referrerId: number; // User who referred

  @Column({ type: 'integer' })
  referredUserId: number; // User who was referred

  @Column({ type: ENUM, enum: RewardStatus, default: RewardStatus.PENDING })
  status: RewardStatus;

  // Tracking progress to eligibility
  @Column({ type: 'integer', default: 0 })
  sessionMinutes: number; // Total minutes in app

  @Column({ type: 'integer', default: 0 })
  adsWatched: number; // Total ads watched

  // Revenue tracking (new: 60/40 split)
  @Column({ type: 'decimal', precision: 10, scale: 4, default: 0, transformer: decimalTransformer })
  revenueGenerated: number; // Total € earned by referred user from ads

  @Column({ type: 'decimal', precision: 10, scale: 4, default: 0, transformer: decimalTransformer })
  rewardValue: number; // € value of reward (60% of revenue)

  @Column({ type: TIMESTAMP })
  createdAt: Date;

  @Column({ type: TIMESTAMP, nullable: true })
  eligibleAt: Date | null; // When conditions were met

  @Column({ type: TIMESTAMP, nullable: true })
  completedAt: Date | null; // When reward was distributed

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0, transformer: decimalTransformer })
  rewardTickets: number; // Calculated from rewardValue (rewardValue / ticketPrice)

  @ManyToOne(() => User)
  referrer: User;

  @ManyToOne(() => User)
  referredUser: User;
}
