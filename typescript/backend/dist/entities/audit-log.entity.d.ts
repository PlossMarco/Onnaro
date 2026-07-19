import { User } from './user.entity';
export declare enum AuditEventType {
    LOGIN = "LOGIN",
    REGISTER = "REGISTER",
    STAKE = "STAKE",
    DRAW = "DRAW",
    PASSWORD_CHANGE = "PASSWORD_CHANGE",
    PASSWORD_RESET = "PASSWORD_RESET",
    LOGIN_BONUS = "LOGIN_BONUS",
    TICKET_ADD = "TICKET_ADD"
}
export declare class AuditLog {
    id: number;
    eventType: AuditEventType;
    userId: number | null;
    details: string;
    source: string;
    user: User | null;
    timestamp: Date;
}
//# sourceMappingURL=audit-log.entity.d.ts.map