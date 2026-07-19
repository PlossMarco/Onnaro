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
Object.defineProperty(exports, "__esModule", { value: true });
exports.DrawsService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("typeorm");
const typeorm_2 = require("@nestjs/typeorm");
const draw_entity_1 = require("../entities/draw.entity");
const pot_entity_1 = require("../entities/pot.entity");
const participation_entity_1 = require("../entities/participation.entity");
const draw_rules_1 = require("../rules/draw.rules");
const audit_service_1 = require("../audit/audit.service");
let DrawsService = class DrawsService {
    constructor(drawsRepository, potsRepository, participationsRepository, auditService) {
        this.drawsRepository = drawsRepository;
        this.potsRepository = potsRepository;
        this.participationsRepository = participationsRepository;
        this.auditService = auditService;
    }
    /**
     * Execute draw for a pot:
     * 1. Load all participations for this pot
     * 2. Use weighted algorithm to select winner
     * 3. Create draw entry
     * 4. DELETE all participations (reset for next round)
     * 5. Reset pot prize & update payout time
     */
    async executeDraw(potId) {
        // Load pot
        const pot = await this.potsRepository.findOne({ where: { id: potId } });
        if (!pot) {
            return null;
        }
        // Load all participations for this pot
        const participations = await this.participationsRepository.find({
            where: { potId },
            relations: ['user'],
        });
        if (participations.length === 0) {
            return null; // No participants
        }
        // Execute weighted draw
        const winner = draw_rules_1.DrawRules.executeDraw(participations);
        if (!winner) {
            return null;
        }
        // Create draw record
        const draw = this.drawsRepository.create({
            potId,
            userId: winner.userId,
            payout: pot.prize, // Snapshot current pot prize
            drawing: new Date(),
        });
        // Save draw
        const savedDraw = await this.drawsRepository.save(draw);
        // DELETE all participations (cleanup for next round)
        await this.participationsRepository.delete({ potId });
        // Reset pot prize for next round
        pot.prize = 0;
        // Calculate next payout time based on frequency
        const nextPayout = this.calculateNextPayout(pot.runtime);
        pot.payout = nextPayout;
        await this.potsRepository.save(pot);
        // Log draw
        await this.auditService.logEvent('DRAW', winner.userId, `winner_id: ${winner.userId}, pot_id: ${potId}, payout: ${pot.prize}`);
        return savedDraw;
    }
    /**
     * Get last N draws
     */
    async getLastDraws(limit = 5) {
        return this.drawsRepository.find({
            relations: ['winner', 'pot'],
            order: { drawing: 'DESC' },
            take: limit,
        });
    }
    /**
     * Calculate next payout time based on frequency
     */
    calculateNextPayout(frequency) {
        const now = new Date();
        switch (frequency) {
            case 'TAG': // Daily at noon tomorrow
                const tomorrow = new Date(now);
                tomorrow.setDate(tomorrow.getDate() + 1);
                tomorrow.setHours(12, 0, 0, 0);
                return tomorrow;
            case 'WOCHE': // Friday at noon
                const daysUntilFriday = (5 - now.getDay() + 7) % 7 || 7;
                const friday = new Date(now);
                friday.setDate(friday.getDate() + daysUntilFriday);
                friday.setHours(12, 0, 0, 0);
                return friday;
            case 'MONAT': // Last day of month at noon
                const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0);
                lastDay.setHours(12, 0, 0, 0);
                if (lastDay < now) {
                    // If last day already passed, get last day of next month
                    lastDay.setMonth(lastDay.getMonth() + 1);
                }
                return lastDay;
            case 'JAHR': // December 1st at noon
                const december = new Date(now.getFullYear(), 11, 1);
                december.setHours(12, 0, 0, 0);
                if (december < now) {
                    // If Dec 1 already passed, get Dec 1 next year
                    december.setFullYear(december.getFullYear() + 1);
                }
                return december;
            default:
                return now;
        }
    }
};
exports.DrawsService = DrawsService;
exports.DrawsService = DrawsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_2.InjectRepository)(draw_entity_1.Draw)),
    __param(1, (0, typeorm_2.InjectRepository)(pot_entity_1.Pot)),
    __param(2, (0, typeorm_2.InjectRepository)(participation_entity_1.Participation)),
    __metadata("design:paramtypes", [typeorm_1.Repository,
        typeorm_1.Repository,
        typeorm_1.Repository,
        audit_service_1.AuditService])
], DrawsService);
//# sourceMappingURL=draws.service.js.map