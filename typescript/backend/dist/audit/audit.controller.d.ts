import { AuditService } from './audit.service';
export declare class AuditController {
    private auditService;
    constructor(auditService: AuditService);
    getAuditLogs(eventType?: string, userId?: string, limit?: string): Promise<import("../entities/audit-log.entity").AuditLog[]>;
}
//# sourceMappingURL=audit.controller.d.ts.map