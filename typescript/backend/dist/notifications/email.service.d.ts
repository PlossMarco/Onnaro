interface EmailOptions {
    to: string;
    subject: string;
    html: string;
    text?: string;
}
export declare class EmailService {
    private readonly logger;
    private transporter;
    constructor();
    private initializeTransporter;
    sendEmail(options: EmailOptions): Promise<boolean>;
    sendWelcomeEmail(email: string, name: string): Promise<boolean>;
    sendPasswordResetEmail(email: string, resetCode: string): Promise<boolean>;
    sendStakeConfirmation(email: string, userName: string, potName: string, stake: number): Promise<boolean>;
    sendDrawNotification(email: string, userName: string, potName: string, amount: number, isWinner: boolean): Promise<boolean>;
    sendStreakNotification(email: string, userName: string, streakDays: number): Promise<boolean>;
}
export {};
//# sourceMappingURL=email.service.d.ts.map