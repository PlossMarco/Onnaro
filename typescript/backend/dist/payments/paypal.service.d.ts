export declare class PayPalService {
    private readonly logger;
    private client;
    private accessToken;
    private tokenExpiresAt;
    constructor();
    private getAccessToken;
    verifyEmail(email: string): Promise<boolean>;
    sendMoney(email: string, amount: number): Promise<string>;
    getPayoutStatus(batchId: string): Promise<string>;
    handleWebhook(data: Record<string, string>): Promise<void>;
}
//# sourceMappingURL=paypal.service.d.ts.map