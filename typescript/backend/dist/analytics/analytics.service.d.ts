import { Repository } from 'typeorm';
import { User } from '../entities/user.entity';
import { Draw } from '../entities/draw.entity';
import { Participation } from '../entities/participation.entity';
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
export declare class AnalyticsService {
    private usersRepository;
    private drawsRepository;
    private participationsRepository;
    private readonly logger;
    constructor(usersRepository: Repository<User>, drawsRepository: Repository<Draw>, participationsRepository: Repository<Participation>);
    getGlobalAnalytics(): Promise<UserAnalytics>;
    getUserStats(userId: number): Promise<UserStats>;
    trackPageView(userId: number, page: string): Promise<void>;
    trackEvent(userId: number, event: string, metadata?: Record<string, any>): Promise<void>;
    getRetentionMetrics(): Promise<{
        day1: number;
        day7: number;
        day30: number;
    }>;
    private getLast24Hours;
}
//# sourceMappingURL=analytics.service.d.ts.map