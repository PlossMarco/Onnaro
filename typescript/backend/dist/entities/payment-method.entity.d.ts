import { User } from './user.entity';
export declare enum PaymentMethodType {
    PAYPAL = "PAYPAL",
    STRIPE = "STRIPE"
}
export declare enum PaymentMethodStatus {
    ACTIVE = "ACTIVE",
    INACTIVE = "INACTIVE",
    VERIFICATION_PENDING = "VERIFICATION_PENDING",
    VERIFICATION_FAILED = "VERIFICATION_FAILED"
}
export declare class PaymentMethod {
    id: number;
    user: User;
    type: PaymentMethodType;
    status: PaymentMethodStatus;
    identifier: string;
    displayName: string;
    isDefault: boolean;
    feePercentage: number;
    metadata: string;
    createdAt: Date;
    verifiedAt: Date;
    lastUsedAt: Date;
}
//# sourceMappingURL=payment-method.entity.d.ts.map