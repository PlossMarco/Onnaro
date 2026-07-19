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
exports.AuditService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("typeorm");
const typeorm_2 = require("@nestjs/typeorm");
const audit_log_entity_1 = require("../entities/audit-log.entity");
let AuditService = class AuditService {
    constructor(auditRepository) {
        this.auditRepository = auditRepository;
    }
    /**
     * Log an event
     */
    async logEvent(eventType, userId, details, source = 'API') {
        const log = this.auditRepository.create({
            eventType: eventType,
            userId,
            details,
            source,
            timestamp: new Date(),
        });
        return this.auditRepository.save(log);
    }
    /**
     * Get last N events
     */
    async getLastEvents(count = 100) {
        return this.auditRepository.find({
            order: { timestamp: 'DESC' },
            take: count,
        });
    }
    /**
     * Get events for specific user
     */
    async getUserEvents(userId) {
        return this.auditRepository.find({
            where: { userId },
            order: { timestamp: 'DESC' },
        });
    }
    /**
     * Get events by type
     */
    async getEventsByType(eventType) {
        return this.auditRepository.find({
            where: { eventType },
            order: { timestamp: 'DESC' },
        });
    }
    /**
     * Filter events
     */
    async filterEvents(eventType, userId, limit = 100) {
        const query = this.auditRepository.createQueryBuilder('log');
        if (eventType) {
            query.andWhere('log.eventType = :eventType', { eventType });
        }
        if (userId) {
            query.andWhere('log.userId = :userId', { userId });
        }
        return query.orderBy('log.timestamp', 'DESC').take(limit).getMany();
    }
};
exports.AuditService = AuditService;
exports.AuditService = AuditService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_2.InjectRepository)(audit_log_entity_1.AuditLog)),
    __metadata("design:paramtypes", [typeorm_1.Repository])
], AuditService);
//# sourceMappingURL=audit.service.js.map