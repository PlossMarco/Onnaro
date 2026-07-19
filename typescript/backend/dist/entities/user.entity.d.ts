import { Participation } from './participation.entity';
import { Draw } from './draw.entity';
import { AuditLog } from './audit-log.entity';
import { Wallet } from './wallet.entity';
import { PaymentMethod } from './payment-method.entity';
import { Withdrawal } from './withdrawal.entity';
import { Transaction } from './transaction.entity';
export declare class User {
    id: number;
    name: string;
    email: string;
    password: string;
    tickets: number;
    active: boolean;
    consecutiveLoginDays: number;
    lastLoginDate: Date | null;
    videoStreakCount: number;
    lastVideoWatchDate: Date | null;
    resetCode: string | null;
    resetCodeExpiry: Date | null;
    participations: Participation[];
    winsAsWinner: Draw[];
    auditLogs: AuditLog[];
    wallet: Wallet;
    paymentMethods: PaymentMethod[];
    withdrawals: Withdrawal[];
    transactions: Transaction[];
    createdAt: Date;
    updatedAt: Date;
}
//# sourceMappingURL=user.entity.d.ts.map