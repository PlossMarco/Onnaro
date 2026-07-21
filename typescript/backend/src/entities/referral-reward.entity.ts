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

  @Column({ type: 'enum', enum: RewardStatus, default: RewardStatus.PENDING })
  status: RewardStatus;

  // Tracking progress to eligibility
  @Column({ type: 'integer', default: 0 })
  sessionMinutes: number; // Total minutes in app

  @Column({ type: 'integer', default: 0 })
  adsWatched: number; // Total ads watched

  @Column({ type: 'timestamp' })
  createdAt: Date;

  @Column({ type: 'timestamp', nullable: true })
  eligibleAt: Date | null; // When conditions were met

  @Column({ type: 'timestamp', nullable: true })
  completedAt: Date | null; // When reward was distributed

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 20 })
  rewardAmount: number; // Tickets to award referrer

  @ManyToOne(() => User)
  referrer: User;

  @ManyToOne(() => User)
  referredUser: User;
}
