interface EmailPayload {
    to: string;
    subject: string;
    html: string;
}
export declare class NotificationsService {
    private readonly logger;
    sendEmail(payload: EmailPayload): Promise<boolean>;
    sendWelcomeEmail(email: string, name: string): Promise<void>;
    sendPasswordResetEmail(email: string, resetCode: string): Promise<void>;
    sendStakeConfirmation(email: string, userName: string, potName: string, stake: number): Promise<void>;
    sendDrawNotification(email: string, userName: string, potName: string, amount: number): Promise<void>;
    sendStreakNotification(email: string, userName: string, streakDays: number): Promise<void>;
}
export {};
//# sourceMappingURL=notifications.service.d.ts.map