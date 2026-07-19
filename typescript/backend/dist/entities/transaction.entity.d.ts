import { User } from './user.entity';
export declare enum TransactionType {
    DRAW_WIN = "DRAW_WIN",// Won lottery
    LOGIN_BONUS = "LOGIN_BONUS",// Daily login reward
    STREAK_BONUS = "STREAK_BONUS",// 7-day streak bonus
    WITHDRAWAL = "WITHDRAWAL",// Money withdrawn (negative)
    WITHDRAWAL_FEE = "WITHDRAWAL_FEE",// Fee charged (negative)
    REFUND = "REFUND",// Admin refund
    ADJUSTMENT = "ADJUSTMENT"
}
export declare class Transaction {
    id: number;
    user: User;
    type: TransactionType;
    amount: number;
    balanceBefore: number;
    balanceAfter: number;
    description: string;
    drawId: number;
    withdrawalId: number;
    metadata: string;
    createdAt: Date;
}
//# sourceMappingURL=transaction.entity.d.ts.map