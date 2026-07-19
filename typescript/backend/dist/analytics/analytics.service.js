"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var AnalyticsService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.AnalyticsService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const user_entity_1 = require("../entities/user.entity");
const draw_entity_1 = require("../entities/draw.entity");
const participation_entity_1 = require("../entities/participation.entity");
let AnalyticsService = AnalyticsService_1 = class AnalyticsService {
    constructor(usersRepository, drawsRepository, participationsRepository) {
        this.usersRepository = usersRepository;
        this.drawsRepository = drawsRepository;
        this.participationsRepository = participationsRepository;
        this.logger = new common_1.Logger(AnalyticsService_1.name);
    }
    async getGlobalAnalytics() {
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
        }
        catch (error) {
            this.logger.error('Failed to get global analytics:', error);
            throw error;
        }
    }
    async getUserStats(userId) {
        try {
            const user = await this.usersRepository.findOne({ where: { id: userId } });
            if (!user)
                throw new Error('User not found');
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
        }
        catch (error) {
            this.logger.error(`Failed to get stats for user ${userId}:`, error);
            throw error;
        }
    }
    async trackPageView(userId, page) {
        try {
            // TODO: Store in analytics database/service (Mixpanel, Amplitude, etc.)
            this.logger.debug(`User ${userId} viewed page: ${page}`);
        }
        catch (error) {
            this.logger.error('Failed to track page view:', error);
        }
    }
    async trackEvent(userId, event, metadata) {
        try {
            // TODO: Store in analytics database/service
            this.logger.debug(`User ${userId} event: ${event}`, metadata);
        }
        catch (error) {
            this.logger.error('Failed to track event:', error);
        }
    }
    async getRetentionMetrics() {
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
        }
        catch (error) {
            this.logger.error('Failed to get retention metrics:', error);
            throw error;
        }
    }
    getLast24Hours() {
        const now = new Date();
        return new Date(now.getTime() - 24 * 60 * 60 * 1000);
    }
};
exports.AnalyticsService = AnalyticsService;
exports.AnalyticsService = AnalyticsService = AnalyticsService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(user_entity_1.User)),
    __param(1, (0, typeorm_1.InjectRepository)(draw_entity_1.Draw)),
    __param(2, (0, typeorm_1.InjectRepository)(participation_entity_1.Participation)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository])
], AnalyticsService);
//# sourceMappingURL=analytics.service.js.map