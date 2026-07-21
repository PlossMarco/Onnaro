import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../entities/user.entity';
import { Draw } from '../entities/draw.entity';
import { Participation } from '../entities/participation.entity';
import { AnalyticsEvent, AnalyticsEventPayload } from './analytics.events';
import { CacheService } from '../services/cache.service';
import { CacheStrategy, CacheKeys } from '../services/cache-strategies';

export interface UserAnalytics {
  totalUsers: number;
  activeUsers: number;
  totalStakes: number;
  totalTicketsDistributed: number;
  averageTicketsPerUser: number;
  totalDraws: number;
  totalPrizeDistributed: number;
}

export interface UserStats {
  userId: number;
  stakes: number;
  wins: number;
  totalWinnings: number;
  tickets: number;
  loginStreak: number;
}

@Injectable()
export class AnalyticsService {
  private readonly logger = new Logger(AnalyticsService.name);
  private eventQueue: AnalyticsEventPayload[] = [];
  private flushInterval = 30000; // Flush every 30s

  constructor(
    @InjectRepository(User)
    private usersRepository: Repository<User>,
    @InjectRepository(Draw)
    private drawsRepository: Repository<Draw>,
    @InjectRepository(Participation)
    private participationsRepository: Repository<Participation>,
    private cacheService: CacheService,
  ) {
    this.startEventFlush();
  }

  /**
   * Track an analytics event
   */
  async trackEvent(payload: AnalyticsEventPayload): Promise<void> {
    try {
      payload.timestamp = payload.timestamp || new Date();
      this.eventQueue.push(payload);

      // Auto-flush for critical events
      if (
        [
          AnalyticsEvent.USER_REGISTERED,
          AnalyticsEvent.DRAW_WON,
          AnalyticsEvent.WITHDRAWAL_COMPLETED,
        ].includes(payload.eventType)
      ) {
        await this.flushEvents();
      }

      // Invalidate relevant caches
      if (payload.userId) {
        await this.cacheService.invalidate(CacheKeys.userEvents(payload.userId));
      }
    } catch (error) {
      this.logger.error('Failed to track event:', error);
    }
  }

  /**
   * Flush queued events to persistence layer
   */
  private async flushEvents(): Promise<void> {
    if (this.eventQueue.length === 0) return;

    try {
      const batch = this.eventQueue.splice(0, this.eventQueue.length);
      // TODO: Send to analytics service (Mixpanel, Amplitude, custom DB, etc.)
      this.logger.debug(`Flushed ${batch.length} analytics events`);
    } catch (error) {
      this.logger.error('Failed to flush analytics events:', error);
      // Re-queue on failure
      this.eventQueue = this.eventQueue.concat(this.eventQueue);
    }
  }

  /**
   * Start periodic event flush
   */
  private startEventFlush(): void {
    setInterval(() => this.flushEvents(), this.flushInterval);
  }

  async getGlobalAnalytics(): Promise<UserAnalytics> {
    try {
      const totalUsers = await this.usersRepository.count({ where: { active: true } });
      const activeUsers = await this.usersRepository.count({
        where: { active: true, lastLoginDate: this.getLast24Hours() },
      });

      const totalStakes = await this.participationsRepository.count();
      const users = await this.usersRepository.find();
      const totalTickets = users.reduce((sum, u) => sum + Number(u.tickets), 0);

      const draws = await this.drawsRepository.find();
      const totalDraws = draws.length;
      const totalPrizeDistributed = draws.reduce((sum, d) => sum + Number(d.payout), 0);

      return {
        totalUsers,
        activeUsers,
        totalStakes,
        totalTicketsDistributed: totalTickets,
        averageTicketsPerUser: totalUsers > 0 ? totalTickets / totalUsers : 0,
        totalDraws,
        totalPrizeDistributed,
      };
    } catch (error) {
      this.logger.error('Failed to get global analytics:', error);
      throw error;
    }
  }

  async getUserStats(userId: number): Promise<UserStats> {
    try {
      const user = await this.usersRepository.findOne({ where: { id: userId } });
      if (!user) throw new Error('User not found');

      const stakes = await this.participationsRepository.count({ where: { userId } });
      const wins = await this.drawsRepository.count({ where: { userId } });
      const draws = await this.drawsRepository.find({ where: { userId } });
      const totalWinnings = draws.reduce((sum, d) => sum + Number(d.payout), 0);

      return {
        userId,
        stakes,
        wins,
        totalWinnings,
        tickets: Number(user.tickets),
        loginStreak: user.consecutiveLoginDays,
      };
    } catch (error) {
      this.logger.error(`Failed to get stats for user ${userId}:`, error);
      throw error;
    }
  }

  async trackPageView(userId: number, page: string): Promise<void> {
    try {
      // TODO: Store in analytics database/service (Mixpanel, Amplitude, etc.)
      this.logger.debug(`User ${userId} viewed page: ${page}`);
    } catch (error) {
      this.logger.error('Failed to track page view:', error);
    }
  }

  async trackEvent(userId: number, event: string, metadata?: Record<string, any>): Promise<void> {
    try {
      // TODO: Store in analytics database/service
      this.logger.debug(`User ${userId} event: ${event}`, metadata);
    } catch (error) {
      this.logger.error('Failed to track event:', error);
    }
  }

  async getRetentionMetrics(): Promise<{
    day1: number;
    day7: number;
    day30: number;
  }> {
    try {
      const today = new Date();
      const oneDayAgo = new Date(today.getTime() - 1 * 24 * 60 * 60 * 1000);
      const sevenDaysAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
      const thirtyDaysAgo = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000);

      const day1 = await this.usersRepository.count({
        where: { lastLoginDate: oneDayAgo },
      });

      const day7 = await this.usersRepository.count({
        where: { lastLoginDate: sevenDaysAgo },
      });

      const day30 = await this.usersRepository.count({
        where: { lastLoginDate: thirtyDaysAgo },
      });

      return { day1, day7, day30 };
    } catch (error) {
      this.logger.error('Failed to get retention metrics:', error);
      throw error;
    }
  }

  private getLast24Hours(): Date {
    const now = new Date();
    return new Date(now.getTime() - 24 * 60 * 60 * 1000);
  }
}
