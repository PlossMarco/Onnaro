import { User } from './user.entity';
import { PaymentMethod, PaymentMethodType } from './payment-method.entity';
export declare enum WithdrawalStatus {
    PENDING = "PENDING",// Waiting for admin approval
    APPROVED = "APPROVED",// Admin approved, processing
    PROCESSING = "PROCESSING",// Sending to payment provider
    COMPLETED = "COMPLETED",// Successfully transferred
    FAILED = "FAILED",// Payment failed
    CANCELLED = "CANCELLED"
}
export declare class Withdrawal {
    id: number;
    user: User;
    paymentMethod: PaymentMethod;
    amount: number;
    feePercentage: number;
    feeAmount: number;
    netAmount: number;
    status: WithdrawalStatus;
    paymentType: PaymentMethodType;
    stripeTransferId: string;
    paypalTransactionId: string;
    errorMessage: string;
    requestedAt: Date;
    approvedAt: Date;
    processedAt: Date;
    completedAt: Date;
    updatedAt: Date;
    adminNotes: string;
}
//# sourceMappingURL=withdrawal.entity.d.ts.map