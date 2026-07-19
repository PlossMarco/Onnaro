"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var PaymentService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.PaymentService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const wallet_entity_1 = require("../entities/wallet.entity");
const payment_method_entity_1 = require("../entities/payment-method.entity");
const withdrawal_entity_1 = require("../entities/withdrawal.entity");
const transaction_entity_1 = require("../entities/transaction.entity");
const stripe_service_1 = require("./stripe.service");
const paypal_service_1 = require("./paypal.service");
const audit_service_1 = require("../audit/audit.service");
let PaymentService = PaymentService_1 = class PaymentService {
    constructor(walletsRepository, paymentMethodsRepository, withdrawalsRepository, transactionsRepository, stripeService, paypalService, auditService) {
        this.walletsRepository = walletsRepository;
        this.paymentMethodsRepository = paymentMethodsRepository;
        this.withdrawalsRepository = withdrawalsRepository;
        this.transactionsRepository = transactionsRepository;
        this.stripeService = stripeService;
        this.paypalService = paypalService;
        this.auditService = auditService;
        this.logger = new common_1.Logger(PaymentService_1.name);
    }
    // === Wallet Management ===
    async getWallet(userId) {
        let wallet = await this.walletsRepository.findOne({ where: { userId } });
        if (!wallet) {
            wallet = this.walletsRepository.create({ userId, balance: 0, pending: 0, withdrawn: 0 });
            await this.walletsRepository.save(wallet);
        }
        return wallet;
    }
    async addBalance(userId, amount, reason) {
        const wallet = await this.getWallet(userId);
        const balanceBefore = wallet.balance;
        wallet.balance += amount;
        await this.walletsRepository.save(wallet);
        // Create transaction record
        await this.transactionsRepository.save({
            userId,
            type: reason,
            amount,
            balanceBefore,
            balanceAfter: wallet.balance,
            description: `${reason} - Added €${amount.toFixed(2)}`,
        });
        this.logger.log(`Added €${amount} to user ${userId} (${reason})`);
    }
    async deductBalance(userId, amount) {
        const wallet = await this.getWallet(userId);
        if (wallet.balance < amount) {
            throw new common_1.BadRequestException('Insufficient balance');
        }
        const balanceBefore = wallet.balance;
        wallet.balance -= amount;
        await this.walletsRepository.save(wallet);
    }
    // === Payment Methods ===
    async getPaymentMethods(userId) {
        return this.paymentMethodsRepository.find({
            where: { user: { id: userId } },
            order: { isDefault: 'DESC', createdAt: 'DESC' },
        });
    }
    async addPaymentMethod(userId, type, identifier, displayName) {
        // Verify with payment provider
        if (type === payment_method_entity_1.PaymentMethodType.PAYPAL) {
            await this.paypalService.verifyEmail(identifier);
        }
        else if (type === payment_method_entity_1.PaymentMethodType.STRIPE) {
            await this.stripeService.verifyBankAccount(identifier);
        }
        // Remove default from others if this is default
        if (true) {
            // First payment method is default
            await this.paymentMethodsRepository.update({ user: { id: userId } }, { isDefault: false });
        }
        const method = this.paymentMethodsRepository.create({
            user: { id: userId },
            type,
            identifier,
            displayName,
            isDefault: true,
            status: payment_method_entity_1.PaymentMethodStatus.ACTIVE,
            feePercentage: type === payment_method_entity_1.PaymentMethodType.PAYPAL ? 2.5 : 1.5,
            verifiedAt: new Date(),
        });
        return this.paymentMethodsRepository.save(method);
    }
    // === Withdrawals ===
    async requestWithdrawal(userId, amount, paymentMethodId) {
        // Validate user has enough balance
        const wallet = await this.getWallet(userId);
        if (wallet.balance < amount) {
            throw new common_1.BadRequestException('Insufficient balance');
        }
        // Validate payment method exists and belongs to user
        const paymentMethod = await this.paymentMethodsRepository.findOne({
            where: { id: paymentMethodId, user: { id: userId } },
        });
        if (!paymentMethod) {
            throw new common_1.BadRequestException('Payment method not found');
        }
        // Calculate fee
        const feeAmount = (amount * paymentMethod.feePercentage) / 100;
        const netAmount = amount - feeAmount;
        // Create withdrawal request
        const withdrawal = this.withdrawalsRepository.create({
            user: { id: userId },
            paymentMethod,
            amount,
            feePercentage: paymentMethod.feePercentage,
            feeAmount,
            netAmount,
            status: withdrawal_entity_1.WithdrawalStatus.PENDING,
            paymentType: paymentMethod.type,
        });
        await this.withdrawalsRepository.save(withdrawal);
        // Update wallet pending balance
        wallet.pending += amount;
        await this.walletsRepository.save(wallet);
        this.logger.log(`Withdrawal request created: User ${userId}, Amount €${amount}`);
        await this.auditService.logEvent('WITHDRAWAL_REQUESTED', userId, `Requested €${amount} withdrawal`);
        return withdrawal;
    }
    async requestWithdrawalAndAutoApprove(userId, amount, paymentMethodId) {
        // First create the withdrawal request
        const withdrawal = await this.requestWithdrawal(userId, amount, paymentMethodId);
        // Check if payment method is verified (connected via OAuth)
        const paymentMethod = await this.paymentMethodsRepository.findOne({
            where: { id: paymentMethodId },
        });
        if (paymentMethod?.verifiedAt && paymentMethod.status === payment_method_entity_1.PaymentMethodStatus.ACTIVE) {
            // Auto-approve verified payment methods
            withdrawal.status = withdrawal_entity_1.WithdrawalStatus.APPROVED;
            withdrawal.approvedAt = new Date();
            await this.withdrawalsRepository.save(withdrawal);
            // Process immediately
            await this.processWithdrawal(withdrawal.id);
        }
        return withdrawal;
    }
    async approveWithdrawal(withdrawalId, adminId) {
        const withdrawal = await this.withdrawalsRepository.findOne({
            where: { id: withdrawalId },
            relations: ['user', 'paymentMethod'],
        });
        if (!withdrawal) {
            throw new common_1.BadRequestException('Withdrawal not found');
        }
        if (withdrawal.status !== withdrawal_entity_1.WithdrawalStatus.PENDING) {
            throw new common_1.BadRequestException(`Cannot approve withdrawal with status ${withdrawal.status}`);
        }
        withdrawal.status = withdrawal_entity_1.WithdrawalStatus.APPROVED;
        withdrawal.approvedAt = new Date();
        await this.withdrawalsRepository.save(withdrawal);
        if (adminId) {
            await this.auditService.logEvent('WITHDRAWAL_APPROVED', adminId, `Approved withdrawal #${withdrawalId} for user ${withdrawal.user.id}`);
        }
        // Process withdrawal
        await this.processWithdrawal(withdrawalId);
        return withdrawal;
    }
    async processWithdrawal(withdrawalId) {
        const withdrawal = await this.withdrawalsRepository.findOne({
            where: { id: withdrawalId },
            relations: ['user', 'paymentMethod'],
        });
        withdrawal.status = withdrawal_entity_1.WithdrawalStatus.PROCESSING;
        withdrawal.processedAt = new Date();
        await this.withdrawalsRepository.save(withdrawal);
        try {
            if (withdrawal.paymentType === payment_method_entity_1.PaymentMethodType.PAYPAL) {
                withdrawal.paypalTransactionId = await this.paypalService.sendMoney(withdrawal.paymentMethod.identifier, withdrawal.netAmount);
            }
            else if (withdrawal.paymentType === payment_method_entity_1.PaymentMethodType.STRIPE) {
                withdrawal.stripeTransferId = await this.stripeService.transferToBank(withdrawal.paymentMethod.identifier, withdrawal.netAmount);
            }
            withdrawal.status = withdrawal_entity_1.WithdrawalStatus.COMPLETED;
            withdrawal.completedAt = new Date();
            // Deduct from wallet
            const wallet = await this.getWallet(withdrawal.user.id);
            wallet.balance -= withdrawal.amount;
            wallet.pending -= withdrawal.amount;
            wallet.withdrawn += withdrawal.netAmount;
            await this.walletsRepository.save(wallet);
            // Create transaction records
            await this.transactionsRepository.save({
                userId: withdrawal.user.id,
                type: transaction_entity_1.TransactionType.WITHDRAWAL,
                amount: -withdrawal.amount,
                balanceBefore: wallet.balance + withdrawal.amount,
                balanceAfter: wallet.balance,
                withdrawalId: withdrawal.id,
                description: `Withdrawal to ${withdrawal.paymentMethod.displayName}`,
            });
            if (withdrawal.feeAmount > 0) {
                await this.transactionsRepository.save({
                    userId: withdrawal.user.id,
                    type: transaction_entity_1.TransactionType.WITHDRAWAL_FEE,
                    amount: -withdrawal.feeAmount,
                    balanceBefore: wallet.balance + withdrawal.feeAmount,
                    balanceAfter: wallet.balance,
                    withdrawalId: withdrawal.id,
                    description: `Withdrawal fee (${withdrawal.feePercentage}%)`,
                });
            }
            this.logger.log(`Withdrawal #${withdrawalId} completed successfully`);
        }
        catch (error) {
            withdrawal.status = withdrawal_entity_1.WithdrawalStatus.FAILED;
            withdrawal.errorMessage = error.message;
            this.logger.error(`Withdrawal #${withdrawalId} failed:`, error);
        }
        await this.withdrawalsRepository.save(withdrawal);
    }
    async getWithdrawals(userId) {
        return this.withdrawalsRepository.find({
            where: { user: { id: userId } },
            relations: ['paymentMethod'],
            order: { requestedAt: 'DESC' },
        });
    }
    async getTransactionHistory(userId, limit = 50) {
        return this.transactionsRepository.find({
            where: { user: { id: userId } },
            order: { createdAt: 'DESC' },
            take: limit,
        });
    }
    // === OAuth Connection ===
    async connectPayPalAccount(userId, paypalUserInfo, tokenData) {
        // Remove other default payment methods
        await this.paymentMethodsRepository.update({ user: { id: userId } }, { isDefault: false });
        // Create or update payment method
        let method = await this.paymentMethodsRepository.findOne({
            where: { user: { id: userId }, type: payment_method_entity_1.PaymentMethodType.PAYPAL },
        });
        if (method) {
            method.isDefault = true;
            method.status = payment_method_entity_1.PaymentMethodStatus.ACTIVE;
            method.identifier = paypalUserInfo.email;
            method.displayName = paypalUserInfo.email;
            method.verifiedAt = new Date();
        }
        else {
            method = this.paymentMethodsRepository.create({
                user: { id: userId },
                type: payment_method_entity_1.PaymentMethodType.PAYPAL,
                identifier: paypalUserInfo.email,
                displayName: paypalUserInfo.email,
                isDefault: true,
                feePercentage: 2.5,
                status: payment_method_entity_1.PaymentMethodStatus.ACTIVE,
                verifiedAt: new Date(),
            });
        }
        return this.paymentMethodsRepository.save(method);
    }
    async connectStripeAccount(userId, stripeAccountInfo, tokenData) {
        // Remove other default payment methods
        await this.paymentMethodsRepository.update({ user: { id: userId } }, { isDefault: false });
        // Create or update payment method
        let method = await this.paymentMethodsRepository.findOne({
            where: { user: { id: userId }, type: payment_method_entity_1.PaymentMethodType.STRIPE },
        });
        if (method) {
            method.isDefault = true;
            method.status = payment_method_entity_1.PaymentMethodStatus.ACTIVE;
            method.identifier = stripeAccountInfo.id;
            method.displayName = `Stripe (${stripeAccountInfo.email})`;
            method.verifiedAt = new Date();
        }
        else {
            method = this.paymentMethodsRepository.create({
                user: { id: userId },
                type: payment_method_entity_1.PaymentMethodType.STRIPE,
                identifier: stripeAccountInfo.id,
                displayName: `Stripe (${stripeAccountInfo.email})`,
                isDefault: true,
                feePercentage: 1.5,
                status: payment_method_entity_1.PaymentMethodStatus.ACTIVE,
                verifiedAt: new Date(),
            });
        }
        return this.paymentMethodsRepository.save(method);
    }
    async disconnectPaymentMethod(userId, methodId) {
        const method = await this.paymentMethodsRepository.findOne({
            where: { id: methodId, user: { id: userId } },
        });
        if (!method) {
            throw new common_1.BadRequestException('Payment method not found');
        }
        await this.paymentMethodsRepository.remove(method);
        this.logger.log(`Disconnected payment method ${methodId} for user ${userId}`);
    }
    // === Admin Operations ===
    async getWithdrawalsByStatus(status) {
        return this.withdrawalsRepository.find({
            where: { status: status },
            relations: ['user', 'paymentMethod'],
            order: { requestedAt: 'DESC' },
        });
    }
    async rejectWithdrawal(withdrawalId) {
        const withdrawal = await this.withdrawalsRepository.findOne({
            where: { id: withdrawalId },
            relations: ['user'],
        });
        if (!withdrawal) {
            throw new common_1.BadRequestException('Withdrawal not found');
        }
        if (withdrawal.status !== withdrawal_entity_1.WithdrawalStatus.PENDING) {
            throw new common_1.BadRequestException(`Cannot reject withdrawal with status ${withdrawal.status}`);
        }
        // Refund balance
        const wallet = await this.getWallet(withdrawal.user.id);
        wallet.pending -= withdrawal.amount;
        await this.walletsRepository.save(wallet);
        withdrawal.status = withdrawal_entity_1.WithdrawalStatus.CANCELLED;
        await this.withdrawalsRepository.save(withdrawal);
        this.logger.log(`Withdrawal #${withdrawalId} rejected`);
    }
    async getPaymentStats() {
        const completed = await this.withdrawalsRepository.find({
            where: { status: withdrawal_entity_1.WithdrawalStatus.COMPLETED },
        });
        const pending = await this.withdrawalsRepository.find({
            where: { status: withdrawal_entity_1.WithdrawalStatus.PENDING },
        });
        const failed = await this.withdrawalsRepository.find({
            where: { status: withdrawal_entity_1.WithdrawalStatus.FAILED },
        });
        const totalWithdrawn = completed.reduce((sum, w) => sum + w.netAmount, 0);
        const totalPending = pending.reduce((sum, w) => sum + w.amount, 0);
        const totalFees = completed.reduce((sum, w) => sum + w.feeAmount, 0);
        const successRate = completed.length / (completed.length + failed.length) * 100 || 0;
        return {
            totalWithdrawn,
            pendingAmount: totalPending,
            totalFees,
            averageFee: completed.length > 0 ? totalFees / completed.length : 0,
            successRate: successRate.toFixed(1),
            completedCount: completed.length,
            pendingCount: pending.length,
            failedCount: failed.length,
        };
    }
};
exports.PaymentService = PaymentService;
exports.PaymentService = PaymentService = PaymentService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(wallet_entity_1.Wallet)),
    __param(1, (0, typeorm_1.InjectRepository)(payment_method_entity_1.PaymentMethod)),
    __param(2, (0, typeorm_1.InjectRepository)(withdrawal_entity_1.Withdrawal)),
    __param(3, (0, typeorm_1.InjectRepository)(transaction_entity_1.Transaction)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        stripe_service_1.StripeService,
        paypal_service_1.PayPalService,
        audit_service_1.AuditService])
], PaymentService);
//# sourceMappingURL=payment.service.js.map