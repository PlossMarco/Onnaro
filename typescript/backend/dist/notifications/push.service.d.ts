import { NotificationPreferencesService } from './notification-preferences.service';
export declare class PushService {
    private notificationPrefsService;
    private readonly logger;
    private readonly EXPO_PUSH_URL;
    constructor(notificationPrefsService: NotificationPreferencesService);
    sendPushNotification(userId: number, pushToken: string, category: string, type: string, title: string, body: string, data?: Record<string, string>): Promise<boolean>;
    sendDrawStarting(userId: number, pushToken: string, potName: string): Promise<boolean>;
    sendWinnerNotification(userId: number, pushToken: string, potName: string, amount: number): Promise<boolean>;
    sendWithdrawalApproved(userId: number, pushToken: string, amount: number): Promise<boolean>;
    sendWithdrawalCompleted(userId: number, pushToken: string, amount: number): Promise<boolean>;
    sendWithdrawalFailed(userId: number, pushToken: string, amount: number, reason: string): Promise<boolean>;
    sendFriendWon(userId: number, pushToken: string, friendName: string, amount: number): Promise<boolean>;
    sendPositionChanged(userId: number, pushToken: string, newPosition: number): Promise<boolean>;
    sendPromotion(userId: number, pushToken: string, title: string, message: string): Promise<boolean>;
    sendSystemAlert(userId: number, pushToken: string, message: string): Promise<boolean>;
}
//# sourceMappingURL=push.service.d.ts.map