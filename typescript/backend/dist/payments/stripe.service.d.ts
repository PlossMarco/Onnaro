import Stripe from 'stripe';
export declare class StripeService {
    private readonly logger;
    private stripe;
    constructor();
    verifyBankAccount(bankAccountToken: string): Promise<boolean>;
    transferToBank(bankAccountToken: string, amountInCents: number): Promise<string>;
    createConnectedAccount(email: string, country: string): Promise<string>;
    getAccountBalance(accountId: string): Promise<number>;
    handleWebhook(event: Stripe.Event): Promise<void>;
}
//# sourceMappingURL=stripe.service.d.ts.map