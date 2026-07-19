import { User } from './user.entity';
export declare enum NotificationCategory {
    LOTTERY = "LOTTERY",
    ACCOUNT = "ACCOUNT",
    SOCIAL = "SOCIAL",
    PROMOTIONS = "PROMOTIONS",
    SYSTEM = "SYSTEM"
}
export declare class NotificationPreference {
    id: number;
    userId: number;
    user: User;
    lotteryDrawStarting: boolean;
    lotteryWinner: boolean;
    accountWithdrawalApproved: boolean;
    accountWithdrawalCompleted: boolean;
    accountWithdrawalFailed: boolean;
    socialFriendWon: boolean;
    socialPositionChanged: boolean;
    promotions: boolean;
    systemAlerts: boolean;
    createdAt: Date;
    updatedAt: Date;
}
//# sourceMappingURL=notification-preference.entity.d.ts.map