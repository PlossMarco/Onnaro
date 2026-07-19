import { PaymentService } from '../payments/payment.service';
import { Withdrawal } from '../entities/withdrawal.entity';
export declare class AdminController {
    private paymentService;
    constructor(paymentService: PaymentService);
    getPendingWithdrawals(status?: string): Promise<Withdrawal[]>;
    approveWithdrawal(id: number): Promise<any>;
    rejectWithdrawal(id: number): Promise<any>;
    getPaymentStats(): Promise<any>;
}
//# sourceMappingURL=admin.controller.d.ts.map