import { Repository } from 'typeorm';
import { AuditLog, AuditEventType } from '../entities/audit-log.entity';
export declare class AuditService {
    private auditRepository;
    constructor(auditRepository: Repository<AuditLog>);
    /**
     * Log an event
     */
    logEvent(eventType: string | AuditEventType, userId: number | null, details: string, source?: string): Promise<AuditLog>;
    /**
     * Get last N events
     */
    getLastEvents(count?: number): Promise<AuditLog[]>;
    /**
     * Get events for specific user
     */
    getUserEvents(userId: number): Promise<AuditLog[]>;
    /**
     * Get events by type
     */
    getEventsByType(eventType: AuditEventType): Promise<AuditLog[]>;
    /**
     * Filter events
     */
    filterEvents(eventType?: AuditEventType, userId?: number, limit?: number): Promise<AuditLog[]>;
}
//# sourceMappingURL=audit.service.d.ts.map