import { AnalyticsService } from './analytics.service';
export declare class AnalyticsController {
    private analyticsService;
    constructor(analyticsService: AnalyticsService);
    getGlobalAnalytics(): Promise<import("./analytics.service").UserAnalytics>;
    getUserStats(userId: string): Promise<import("./analytics.service").UserStats>;
    getRetentionMetrics(): Promise<{
        day1: number;
        day7: number;
        day30: number;
    }>;
}
//# sourceMappingURL=analytics.controller.d.ts.map