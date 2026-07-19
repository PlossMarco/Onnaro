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
exports.ParticipationsController = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("typeorm");
const typeorm_2 = require("@nestjs/typeorm");
const participation_entity_1 = require("../entities/participation.entity");
const user_entity_1 = require("../entities/user.entity");
const pot_entity_1 = require("../entities/pot.entity");
const jwt_guard_1 = require("../auth/jwt.guard");
const audit_service_1 = require("../audit/audit.service");
class PlaceStakeDto {
}
let ParticipationsController = class ParticipationsController {
    constructor(participationsRepository, usersRepository, potsRepository, auditService) {
        this.participationsRepository = participationsRepository;
        this.usersRepository = usersRepository;
        this.potsRepository = potsRepository;
        this.auditService = auditService;
    }
    async placeStake(req, body) {
        const userId = req.user.sub;
        const { potId, stake } = body;
        // Validation
        if (!potId || stake < 1 || stake > 5) {
            await this.auditService.logEvent('STAKE', userId, `failed - invalid stake amount: ${stake}`);
            throw new Error('Invalid stake amount (1-5 allowed)');
        }
        // Load user
        let user = await this.usersRepository.findOne({ where: { id: userId } });
        if (!user || user.tickets < stake) {
            await this.auditService.logEvent('STAKE', userId, `failed - insufficient tickets: ${user?.tickets || 0}`);
            throw new Error('Insufficient tickets');
        }
        // Load pot
        const pot = await this.potsRepository.findOne({ where: { id: potId } });
        if (!pot) {
            throw new Error('Pot not found');
        }
        // Check for existing stake
        const existingStake = await this.participationsRepository.findOne({
            where: { userId, potId },
        });
        if (existingStake) {
            await this.auditService.logEvent('STAKE', userId, `failed - already staked on this pot`);
            throw new Error('Already staked on this pot');
        }
        // RE-CHECK tickets (race condition prevention)
        user = await this.usersRepository.findOne({ where: { id: userId } });
        if (user.tickets < stake) {
            await this.auditService.logEvent('STAKE', userId, `failed - tickets changed after initial check`);
            throw new Error('Insufficient tickets (concurrent update detected)');
        }
        // Place stake
        user.tickets -= stake;
        await this.usersRepository.save(user);
        pot.prize += stake;
        await this.potsRepository.save(pot);
        const participation = this.participationsRepository.create({
            userId,
            potId,
            stake,
        });
        const saved = await this.participationsRepository.save(participation);
        // Log
        await this.auditService.logEvent('STAKE', userId, `success - pot_id: ${potId}, stake: ${stake}`);
        return saved;
    }
    async getMyStakes(req) {
        const userId = req.user.sub;
        return this.participationsRepository.find({
            where: { userId },
            relations: ['pot'],
        });
    }
};
exports.ParticipationsController = ParticipationsController;
__decorate([
    (0, common_1.Post)(),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, PlaceStakeDto]),
    __metadata("design:returntype", Promise)
], ParticipationsController.prototype, "placeStake", null);
__decorate([
    (0, common_1.Get)('me'),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ParticipationsController.prototype, "getMyStakes", null);
exports.ParticipationsController = ParticipationsController = __decorate([
    (0, common_1.Controller)('api/participations'),
    (0, common_1.UseGuards)(jwt_guard_1.JwtGuard),
    __param(0, (0, typeorm_2.InjectRepository)(participation_entity_1.Participation)),
    __param(1, (0, typeorm_2.InjectRepository)(user_entity_1.User)),
    __param(2, (0, typeorm_2.InjectRepository)(pot_entity_1.Pot)),
    __metadata("design:paramtypes", [typeorm_1.Repository,
        typeorm_1.Repository,
        typeorm_1.Repository,
        audit_service_1.AuditService])
], ParticipationsController);
//# sourceMappingURL=participations.controller.js.map