import { Repository } from 'typeorm';
import { Wallet } from '../entities/wallet.entity';
import { PaymentMethod, PaymentMethodType } from '../entities/payment-method.entity';
import { Withdrawal } from '../entities/withdrawal.entity';
import { Transaction, TransactionType } from '../entities/transaction.entity';
import { StripeService } from './stripe.service';
import { PayPalService } from './paypal.service';
import { AuditService } from '../audit/audit.service';
export declare class PaymentService {
    private walletsRepository;
    private paymentMethodsRepository;
    private withdrawalsRepository;
    private transactionsRepository;
    private stripeService;
    private paypalService;
    private auditService;
    private readonly logger;
    constructor(walletsRepository: Repository<Wallet>, paymentMethodsRepository: Repository<PaymentMethod>, withdrawalsRepository: Repository<Withdrawal>, transactionsRepository: Repository<Transaction>, stripeService: StripeService, paypalService: PayPalService, auditService: AuditService);
    getWallet(userId: number): Promise<Wallet>;
    addBalance(userId: number, amount: number, reason: TransactionType): Promise<void>;
    deductBalance(userId: number, amount: number): Promise<void>;
    getPaymentMethods(userId: number): Promise<PaymentMethod[]>;
    addPaymentMethod(userId: number, type: PaymentMethodType, identifier: string, displayName: string): Promise<PaymentMethod>;
    requestWithdrawal(userId: number, amount: number, paymentMethodId: number): Promise<Withdrawal>;
    requestWithdrawalAndAutoApprove(userId: number, amount: number, paymentMethodId: number): Promise<Withdrawal>;
    approveWithdrawal(withdrawalId: number, adminId?: number): Promise<Withdrawal>;
    private processWithdrawal;
    getWithdrawals(userId: number): Promise<Withdrawal[]>;
    getTransactionHistory(userId: number, limit?: number): Promise<Transaction[]>;
    connectPayPalAccount(userId: number, paypalUserInfo: any, tokenData: any): Promise<PaymentMethod>;
    connectStripeAccount(userId: number, stripeAccountInfo: any, tokenData: any): Promise<PaymentMethod>;
    disconnectPaymentMethod(userId: number, methodId: number): Promise<void>;
    getWithdrawalsByStatus(status: string): Promise<Withdrawal[]>;
    rejectWithdrawal(withdrawalId: number): Promise<void>;
    getPaymentStats(): Promise<any>;
}
//# sourceMappingURL=payment.service.d.ts.map