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

    // Create reward tracking record
    const reward = new ReferralReward();
    reward.referrerId = referrer.id;
    reward.referredUserId = newUserId;
    reward.status = RewardStatus.PENDING;
    reward.createdAt = new Date();
    reward.rewardAmount = 20; // 20 tickets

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
   * Check and update reward eligibility (1h + 100 ads)
   */
  async checkRewardEligibility(referralRewardId: number): Promise<void> {
    const reward = await this.referralRewardsRepository.findOne({
      where: { id: referralRewardId },
    });

    if (!reward) throw new NotFoundException('Referral reward not found');

    // Check if conditions met: 60 minutes + 100 ads
    const meetsConditions = reward.sessionMinutes >= 60 && reward.adsWatched >= 100;

    if (meetsConditions && reward.status === RewardStatus.PENDING) {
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
        },
      });

      this.logger.log(
        `Referral ${reward.id} eligible for reward (${reward.sessionMinutes}min, ${reward.adsWatched} ads)`,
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

    // Add tickets to referrer
    referrer.tickets = (Number(referrer.tickets) || 0) + reward.rewardAmount;
    referrer.totalReferrals = (referrer.totalReferrals || 0) + 1;
    await this.usersRepository.save(referrer);

    // Mark reward as completed
    reward.status = RewardStatus.COMPLETED;
    reward.completedAt = new Date();
    await this.referralRewardsRepository.save(reward);

    this.logger.log(
      `Referral reward ${referralRewardId} distributed: +${reward.rewardAmount} tickets to user ${referrer.id}`,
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
