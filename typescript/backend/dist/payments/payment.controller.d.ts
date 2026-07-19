import { PaymentService } from './payment.service';
import { PayPalOAuthService } from './paypal-oauth.service';
import { StripeOAuthService } from './stripe-oauth.service';
import { Wallet } from '../entities/wallet.entity';
import { PaymentMethod, PaymentMethodType } from '../entities/payment-method.entity';
import { Withdrawal } from '../entities/withdrawal.entity';
import { Transaction } from '../entities/transaction.entity';
export declare class PaymentController {
    private paymentService;
    private paypalOAuthService;
    private stripeOAuthService;
    constructor(paymentService: PaymentService, paypalOAuthService: PayPalOAuthService, stripeOAuthService: StripeOAuthService);
    getWallet(req: any): Promise<Wallet>;
    getPaymentMethods(req: any): Promise<PaymentMethod[]>;
    addPaymentMethod(req: any, body: {
        type: PaymentMethodType;
        identifier: string;
        displayName: string;
    }): Promise<PaymentMethod>;
    requestWithdrawal(req: any, body: {
        amount: number;
        paymentMethodId: number;
    }): Promise<Withdrawal>;
    getWithdrawals(req: any): Promise<Withdrawal[]>;
    getWithdrawal(req: any, id: number): Promise<Withdrawal>;
    getTransactionHistory(req: any, body?: {
        limit?: number;
    }): Promise<Transaction[]>;
    getPayPalAuthUrl(req: any): Promise<any>;
    paypalCallback(code: string, req: any): Promise<any>;
    getStripeAuthUrl(req: any): Promise<any>;
    stripeCallback(code: string, state: string, req: any): Promise<any>;
    disconnectPaymentMethod(methodId: number, req: any): Promise<any>;
}
//# sourceMappingURL=payment.controller.d.ts.map