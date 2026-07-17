import { Injectable, Logger, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../entities/user.entity';
import { Wallet } from '../entities/wallet.entity';
import { PaymentMethod, PaymentMethodType, PaymentMethodStatus } from '../entities/payment-method.entity';
import { Withdrawal, WithdrawalStatus } from '../entities/withdrawal.entity';
import { Transaction, TransactionType } from '../entities/transaction.entity';
import { StripeService } from './stripe.service';
import { PayPalService } from './paypal.service';
import { AuditService } from '../audit/audit.service';

@Injectable()
export class PaymentService {
  private readonly logger = new Logger(PaymentService.name);

  constructor(
    @InjectRepository(Wallet)
    private walletsRepository: Repository<Wallet>,
    @InjectRepository(PaymentMethod)
    private paymentMethodsRepository: Repository<PaymentMethod>,
    @InjectRepository(Withdrawal)
    private withdrawalsRepository: Repository<Withdrawal>,
    @InjectRepository(Transaction)
    private transactionsRepository: Repository<Transaction>,
    private stripeService: StripeService,
    private paypalService: PayPalService,
    private auditService: AuditService,
  ) {}

  // === Wallet Management ===

  async getWallet(userId: number): Promise<Wallet> {
    let wallet = await this.walletsRepository.findOne({ where: { userId } });
    if (!wallet) {
      wallet = this.walletsRepository.create({ userId, balance: 0, pending: 0, withdrawn: 0 });
      await this.walletsRepository.save(wallet);
    }
    return wallet;
  }

  async addBalance(userId: number, amount: number, reason: TransactionType): Promise<void> {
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

  async deductBalance(userId: number, amount: number): Promise<void> {
    const wallet = await this.getWallet(userId);
    if (wallet.balance < amount) {
      throw new BadRequestException('Insufficient balance');
    }

    const balanceBefore = wallet.balance;
    wallet.balance -= amount;
    await this.walletsRepository.save(wallet);
  }

  // === Payment Methods ===

  async getPaymentMethods(userId: number): Promise<PaymentMethod[]> {
    return this.paymentMethodsRepository.find({
      where: { user: { id: userId } },
      order: { isDefault: 'DESC', createdAt: 'DESC' },
    });
  }

  async addPaymentMethod(
    userId: number,
    type: PaymentMethodType,
    identifier: string,
    displayName: string,
  ): Promise<PaymentMethod> {
    // Verify with payment provider
    if (type === PaymentMethodType.PAYPAL) {
      await this.paypalService.verifyEmail(identifier);
    } else if (type === PaymentMethodType.STRIPE) {
      await this.stripeService.verifyBankAccount(identifier);
    }

    // Remove default from others if this is default
    if (true) {
      // First payment method is default
      await this.paymentMethodsRepository.update(
        { user: { id: userId } },
        { isDefault: false },
      );
    }

    const method = this.paymentMethodsRepository.create({
      user: { id: userId },
      type,
      identifier,
      displayName,
      isDefault: true,
      status: PaymentMethodStatus.ACTIVE,
      feePercentage: type === PaymentMethodType.PAYPAL ? 2.5 : 1.5,
      verifiedAt: new Date(),
    });

    return this.paymentMethodsRepository.save(method);
  }

  // === Withdrawals ===

  async requestWithdrawal(
    userId: number,
    amount: number,
    paymentMethodId: number,
  ): Promise<Withdrawal> {
    // Validate user has enough balance
    const wallet = await this.getWallet(userId);
    if (wallet.balance < amount) {
      throw new BadRequestException('Insufficient balance');
    }

    // Validate payment method exists and belongs to user
    const paymentMethod = await this.paymentMethodsRepository.findOne({
      where: { id: paymentMethodId, user: { id: userId } },
    });
    if (!paymentMethod) {
      throw new BadRequestException('Payment method not found');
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
      status: WithdrawalStatus.PENDING,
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

  async approveWithdrawal(withdrawalId: number, adminId: number): Promise<Withdrawal> {
    const withdrawal = await this.withdrawalsRepository.findOne({
      where: { id: withdrawalId },
      relations: ['user', 'paymentMethod'],
    });

    if (!withdrawal) {
      throw new BadRequestException('Withdrawal not found');
    }

    if (withdrawal.status !== WithdrawalStatus.PENDING) {
      throw new BadRequestException(`Cannot approve withdrawal with status ${withdrawal.status}`);
    }

    withdrawal.status = WithdrawalStatus.APPROVED;
    withdrawal.approvedAt = new Date();
    await this.withdrawalsRepository.save(withdrawal);

    await this.auditService.logEvent(
      'WITHDRAWAL_APPROVED',
      adminId,
      `Approved withdrawal #${withdrawalId} for user ${withdrawal.user.id}`,
    );

    // Process withdrawal
    await this.processWithdrawal(withdrawalId);

    return withdrawal;
  }

  private async processWithdrawal(withdrawalId: number): Promise<void> {
    const withdrawal = await this.withdrawalsRepository.findOne({
      where: { id: withdrawalId },
      relations: ['user', 'paymentMethod'],
    });

    withdrawal.status = WithdrawalStatus.PROCESSING;
    withdrawal.processedAt = new Date();
    await this.withdrawalsRepository.save(withdrawal);

    try {
      if (withdrawal.paymentType === PaymentMethodType.PAYPAL) {
        withdrawal.paypalTransactionId = await this.paypalService.sendMoney(
          withdrawal.paymentMethod.identifier,
          withdrawal.netAmount,
        );
      } else if (withdrawal.paymentType === PaymentMethodType.STRIPE) {
        withdrawal.stripeTransferId = await this.stripeService.transferToBank(
          withdrawal.paymentMethod.identifier,
          withdrawal.netAmount,
        );
      }

      withdrawal.status = WithdrawalStatus.COMPLETED;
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
        type: TransactionType.WITHDRAWAL,
        amount: -withdrawal.amount,
        balanceBefore: wallet.balance + withdrawal.amount,
        balanceAfter: wallet.balance,
        withdrawalId: withdrawal.id,
        description: `Withdrawal to ${withdrawal.paymentMethod.displayName}`,
      });

      if (withdrawal.feeAmount > 0) {
        await this.transactionsRepository.save({
          userId: withdrawal.user.id,
          type: TransactionType.WITHDRAWAL_FEE,
          amount: -withdrawal.feeAmount,
          balanceBefore: wallet.balance + withdrawal.feeAmount,
          balanceAfter: wallet.balance,
          withdrawalId: withdrawal.id,
          description: `Withdrawal fee (${withdrawal.feePercentage}%)`,
        });
      }

      this.logger.log(`Withdrawal #${withdrawalId} completed successfully`);
    } catch (error) {
      withdrawal.status = WithdrawalStatus.FAILED;
      withdrawal.errorMessage = error.message;
      this.logger.error(`Withdrawal #${withdrawalId} failed:`, error);
    }

    await this.withdrawalsRepository.save(withdrawal);
  }

  async getWithdrawals(userId: number): Promise<Withdrawal[]> {
    return this.withdrawalsRepository.find({
      where: { user: { id: userId } },
      relations: ['paymentMethod'],
      order: { requestedAt: 'DESC' },
    });
  }

  async getTransactionHistory(userId: number, limit: number = 50): Promise<Transaction[]> {
    return this.transactionsRepository.find({
      where: { user: { id: userId } },
      order: { createdAt: 'DESC' },
      take: limit,
    });
  }
}
