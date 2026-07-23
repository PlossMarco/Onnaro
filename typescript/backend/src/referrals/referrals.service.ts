import { Injectable, BadRequestException, NotFoundException, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../entities/user.entity';
import { ReferralReward, RewardStatus } from '../entities/referral-reward.entity';
import { AnalyticsService } from '../analytics/analytics.service';
import { AnalyticsEvent } from '../analytics/analytics.events';
import * as crypto from 'crypto';

@Injectable()
export class ReferralsService {
  private readonly logger = new Logger(ReferralsService.name);

  // Configuration
  private readonly VIDEOS_REQUIRED = 100;
  private readonly SESSION_MINUTES_REQUIRED = 60;
  private readonly CPM_VALUE = parseFloat(process.env.AD_CPM || '6'); // Cost per 1000 impressions
  private readonly REFERRAL_REVENUE_SPLIT = 0.6; // 60% to referrer, 40% to platform
  // NOTE: inconsistent with TICKET_VALUE_EUR (€0.001) in config/economy.ts.
  // At €0.07 a completed referral converts to 5 tickets, at €0.001 it would be
  // 360. Left as is pending a decision — if 360 is too generous the lever is
  // REFERRAL_REVENUE_SPLIT below, not the exchange rate.
  private readonly TICKET_VALUE = parseFloat(process.env.TICKET_VALUE || '0.07'); // € per ticket

  constructor(
    @InjectRepository(User)
    private usersRepository: Repository<User>,
    @InjectRepository(ReferralReward)
    private referralRewardsRepository: Repository<ReferralReward>,
    private analyticsService: AnalyticsService,
  ) {}

  /**
   * Generate a unique referral code for a user
   */
  async generateReferralCode(userId: number): Promise<string> {
    const user = await this.usersRepository.findOne({ where: { id: userId } });
    if (!user) throw new NotFoundException('User not found');

    // If already has code, return it
    if (user.referralCode) {
      return user.referralCode;
    }

    // Generate unique code (6 chars, alphanumeric)
    let code: string;
    let isUnique = false;
    let attempts = 0;

    while (!isUnique && attempts < 10) {
      code = crypto.randomBytes(4).toString('hex').toUpperCase().slice(0, 6);
      const existing = await this.usersRepository.findOne({ where: { referralCode: code } });
      if (!existing) isUnique = true;
      attempts++;
    }

    if (!isUnique) {
      throw new Error('Failed to generate unique referral code');
    }

    user.referralCode = code;
    await this.usersRepository.save(user);

    await this.analyticsService.trackEvent({
      eventType: AnalyticsEvent.REFERRAL_COMPLETED,
      userId,
    });

    return code;
  }

  /**
   * Get referral info for a user
   */
  async getReferralInfo(userId: number): Promise<{
    referralCode: string;
    referralLink: string;
    totalReferrals: number;
    pendingRewards: number;
    completedRewards: number;
  }> {
    const user = await this.usersRepository.findOne({ where: { id: userId } });
    if (!user) throw new NotFoundException('User not found');

    // Generate code if not exists
    const code = user.referralCode || (await this.generateReferralCode(userId));

    const rewards = await this.referralRewardsRepository.find({
      where: { referrerId: userId },
    });

    const pending = rewards.filter((r) => r.status === RewardStatus.PENDING).length;
    const completed = rewards.filter((r) => r.status === RewardStatus.COMPLETED).length;

    return {
      referralCode: code,
      referralLink: `${process.env.FRONTEND_URL || 'http://localhost:5173'}/signup?ref=${code}`,
      totalReferrals: user.totalReferrals || 0,
      pendingRewards: pending,
      completedRewards: completed,
    };
  }

  /**
   * Handle signup via referral link
   */
  async handleReferralSignup(referralCode: string, newUserId: number): Promise<void> {
    if (!referralCode) return; // No referral

    const referrer = await this.usersRepository.findOne({
      where: { referralCode },
    });

    if (!referrer) {
      this.logger.warn(`Invalid referral code: ${referralCode}`);
      return;
    }

    const newUser = await this.usersRepository.findOne({ where: { id: newUserId } });
    if (!newUser) throw new NotFoundException('New user not found');

    // Set up referral relationship
    newUser.referredByUserId = referrer.id;
    await this.usersRepository.save(newUser);

    // Create automatic friendship (both follow each other)
    // TODO: Call friends service to auto-friend

    // Create reward tracking record (will be calculated once conditions met)
    const reward = new ReferralReward();
    reward.referrerId = referrer.id;
    reward.referredUserId = newUserId;
    reward.status = RewardStatus.PENDING;
    reward.createdAt = new Date();
    reward.revenueGenerated = 0; // Will be calculated
    reward.rewardValue = 0; // Will be calculated (60% of revenue)
    reward.rewardTickets = 0; // Will be calculated

    await this.referralRewardsRepository.save(reward);

    // Track event
    await this.analyticsService.trackEvent({
      eventType: AnalyticsEvent.REFERRAL_COMPLETED,
      userId: referrer.id,
      metadata: {
        referredUserId: newUserId,
      },
    });

    this.logger.log(`User ${newUserId} referred by ${referrer.id}`);
  }

  /**
   * Calculate revenue generated by ads watched
   * Formula: (adsWatched / 1000) * CPM
   */
  private calculateRevenueFromAds(adsWatched: number): number {
    return (adsWatched / 1000) * this.CPM_VALUE;
  }

  /**
   * Calculate referrer reward (60% of revenue)
   */
  private calculateRewardValue(revenueGenerated: number): number {
    return revenueGenerated * this.REFERRAL_REVENUE_SPLIT;
  }

  /**
   * Convert reward value (€) to tickets
   */
  private convertValueToTickets(rewardValue: number): number {
    return Math.floor(rewardValue / this.TICKET_VALUE);
  }

  /**
   * Check and update reward eligibility (1h + 100 ads)
   */
  async checkRewardEligibility(referralRewardId: number): Promise<void> {
    const reward = await this.referralRewardsRepository.findOne({
      where: { id: referralRewardId },
    });

    if (!reward) throw new NotFoundException('Referral reward not found');

    // Check if conditions met: 60 minutes + 100 ads (fully watched)
    const meetsConditions =
      reward.sessionMinutes >= this.SESSION_MINUTES_REQUIRED &&
      reward.adsWatched >= this.VIDEOS_REQUIRED;

    if (meetsConditions && reward.status === RewardStatus.PENDING) {
      // Calculate revenue and reward
      reward.revenueGenerated = this.calculateRevenueFromAds(reward.adsWatched);
      reward.rewardValue = this.calculateRewardValue(reward.revenueGenerated);
      reward.rewardTickets = this.convertValueToTickets(reward.rewardValue);

      reward.status = RewardStatus.ELIGIBLE;
      reward.eligibleAt = new Date();
      await this.referralRewardsRepository.save(reward);

      await this.analyticsService.trackEvent({
        eventType: AnalyticsEvent.REFERRAL_REWARDED,
        userId: reward.referrerId,
        metadata: {
          referredUserId: reward.referredUserId,
          sessionMinutes: reward.sessionMinutes,
          adsWatched: reward.adsWatched,
          revenueGenerated: Number(reward.revenueGenerated),
          rewardValue: Number(reward.rewardValue),
          rewardTickets: reward.rewardTickets,
        },
      });

      this.logger.log(
        `Referral ${reward.id} eligible: €${Number(reward.revenueGenerated).toFixed(2)} revenue → €${Number(reward.rewardValue).toFixed(2)} reward (60%) → ${reward.rewardTickets} tickets`,
      );
    }
  }

  /**
   * Distribute rewards to referrer
   */
  async distributeReward(referralRewardId: number): Promise<void> {
    const reward = await this.referralRewardsRepository.findOne({
      where: { id: referralRewardId },
    });

    if (!reward) throw new NotFoundException('Referral reward not found');

    if (reward.status !== RewardStatus.ELIGIBLE) {
      throw new BadRequestException('Reward is not eligible for distribution');
    }

    const referrer = await this.usersRepository.findOne({
      where: { id: reward.referrerId },
    });

    if (!referrer) throw new NotFoundException('Referrer not found');

    // Add tickets based on calculated reward value (60% revenue share)
    const ticketsToAdd = reward.rewardTickets || 0;
    referrer.tickets = (Number(referrer.tickets) || 0) + ticketsToAdd;
    referrer.totalReferrals = (referrer.totalReferrals || 0) + 1;
    await this.usersRepository.save(referrer);

    // Mark reward as completed
    reward.status = RewardStatus.COMPLETED;
    reward.completedAt = new Date();
    await this.referralRewardsRepository.save(reward);

    this.logger.log(
      `Referral reward ${referralRewardId} distributed: +${ticketsToAdd} tickets (€${Number(reward.rewardValue).toFixed(2)}) to referrer ${referrer.id}`,
    );
  }

  /**
   * Get all pending rewards ready for distribution
   */
  async getPendingDistributions(): Promise<ReferralReward[]> {
    return this.referralRewardsRepository.find({
      where: { status: RewardStatus.ELIGIBLE },
      relations: ['referrer', 'referredUser'],
    });
  }

  /**
   * Track user activity for referral (session time, ads watched)
   */
  async trackReferralActivity(
    userId: number,
    sessionMinutes: number,
    adsWatched: number,
  ): Promise<void> {
    const rewards = await this.referralRewardsRepository.find({
      where: { referredUserId: userId, status: RewardStatus.PENDING },
    });

    for (const reward of rewards) {
      reward.sessionMinutes += sessionMinutes;
      reward.adsWatched += adsWatched;
      await this.referralRewardsRepository.save(reward);

      // Check eligibility after each update
      await this.checkRewardEligibility(reward.id);
    }
  }
}
