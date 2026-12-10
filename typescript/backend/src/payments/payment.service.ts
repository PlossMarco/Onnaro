import { Injectable, Logger, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import * as crypto from 'crypto';
import { EmailService } from '../common/services/email.service';
import { User } from '../entities/user.entity';
import { Wallet } from '../entities/wallet.entity';
import { PaymentMethod, PaymentMethodType, PaymentMethodStatus } from '../entities/payment-method.entity';
import { Withdrawal, WithdrawalStatus } from '../entities/withdrawal.entity';
import { Transaction, TransactionType } from '../entities/transaction.entity';
import { StripeService } from './stripe.service';
import { PayPalService } from './paypal.service';
import { AuditService } from '../audit/audit.service';
import {
  MIN_WITHDRAWAL_EUR,
  MAX_WITHDRAWAL_PER_DAY_EUR,
  PAYOUT_METHOD_TRUST_DELAY_HOURS,
} from '../config/economy';

/** How long a payout-destination confirmation code stays usable. */
const CONFIRMATION_CODE_TTL_MINUTES = 60;

@Injectable()
export class PaymentService {
  private readonly logger = new Logger(PaymentService.name);

  constructor(
    @InjectRepository(Wallet)
    private walletsRepository: Repository<Wallet>,
    @InjectRepository(User)
    private usersRepository: Repository<User>,
    @InjectRepository(PaymentMethod)
    private paymentMethodsRepository: Repository<PaymentMethod>,
    @InjectRepository(Withdrawal)
    private withdrawalsRepository: Repository<Withdrawal>,
    @InjectRepository(Transaction)
    private transactionsRepository: Repository<Transaction>,
    private stripeService: StripeService,
    private paypalService: PayPalService,
    private auditService: AuditService,
    private emailService: EmailService,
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

  /**
   * Register a payout destination. It is not usable until confirmed.
   *
   * The provider checks below only establish that the address is well formed —
   * PayPal is a regular expression, Stripe a token lookup. Neither shows that
   * the destination belongs to the person adding it, which is exactly the
   * question that matters when an account has been taken over. So the method
   * is stored inactive and a code goes to the address on file; whoever holds
   * the mailbox decides whether the destination is real.
   */
  async addPaymentMethod(
    userId: number,
    type: PaymentMethodType,
    identifier: string,
    displayName: string,
  ): Promise<PaymentMethod> {
    if (type === PaymentMethodType.PAYPAL) {
      await this.paypalService.verifyEmail(identifier);
    } else if (type === PaymentMethodType.STRIPE) {
      await this.stripeService.verifyBankAccount(identifier);
    }

    const user = await this.usersRepository.findOne({ where: { id: userId } });
    if (!user) {
      throw new BadRequestException('User not found');
    }

    const code = this.generateConfirmationCode();
    const expiry = new Date(Date.now() + CONFIRMATION_CODE_TTL_MINUTES * 60 * 1000);

    // Not default and not active yet — an unconfirmed destination must not be
    // able to displace one the user already confirmed.
    const method = this.paymentMethodsRepository.create({
      user: { id: userId },
      type,
      identifier,
      displayName,
      isDefault: false,
      status: PaymentMethodStatus.VERIFICATION_PENDING,
      feePercentage: type === PaymentMethodType.PAYPAL ? 2.5 : 1.5,
      verifiedAt: null,
      confirmationCode: await bcrypt.hash(code, 10),
      confirmationCodeExpiry: expiry,
    });

    const saved = await this.paymentMethodsRepository.save(method);

    await this.emailService.sendPayoutMethodConfirmationEmail(user.email, displayName, code);
    await this.auditService.logEvent(
      'PAYOUT_METHOD_ADDED',
      userId,
      `Added unconfirmed payout destination ${displayName}`,
    );

    return saved;
  }

  /**
   * Confirm a payout destination with the code sent by e-mail.
   *
   * Success is what starts the trust delay, so a destination is only paid out
   * automatically a while after someone proved they can read the account's
   * mailbox — not merely after it was typed in.
   */
  async confirmPaymentMethod(
    userId: number,
    paymentMethodId: number,
    code: string,
  ): Promise<PaymentMethod> {
    const method = await this.paymentMethodsRepository.findOne({
      where: { id: paymentMethodId, user: { id: userId } },
    });

    if (!method) {
      throw new BadRequestException('Payment method not found');
    }
    if (method.status !== PaymentMethodStatus.VERIFICATION_PENDING || !method.confirmationCode) {
      throw new BadRequestException('This payout destination is not awaiting confirmation');
    }
    if (!method.confirmationCodeExpiry || new Date(method.confirmationCodeExpiry) < new Date()) {
      throw new BadRequestException('Confirmation code has expired');
    }

    const isValid = await bcrypt.compare(code, method.confirmationCode);
    if (!isValid) {
      await this.auditService.logEvent(
        'PAYOUT_METHOD_CONFIRM_FAILED',
        userId,
        `Wrong confirmation code for payout destination #${paymentMethodId}`,
      );
      throw new BadRequestException('Invalid confirmation code');
    }

    // Only now does it displace the previous default.
    await this.paymentMethodsRepository.update({ user: { id: userId } }, { isDefault: false });

    method.status = PaymentMethodStatus.ACTIVE;
    method.verifiedAt = new Date();
    method.isDefault = true;
    method.confirmationCode = null; // One-time use
    method.confirmationCodeExpiry = null;
    await this.paymentMethodsRepository.save(method);

    await this.auditService.logEvent(
      'PAYOUT_METHOD_CONFIRMED',
      userId,
      `Confirmed payout destination ${method.displayName}`,
    );

    return method;
  }

  /** Six digits — short enough to retype from a phone, one-time and expiring. */
  private generateConfirmationCode(): string {
    return crypto.randomInt(0, 1_000_000).toString().padStart(6, '0');
  }

  // === Withdrawals ===

  async requestWithdrawal(
    userId: number,
    amount: number,
    paymentMethodId: number,
  ): Promise<Withdrawal> {
    // Below this the provider's fixed transfer fee exceeds our percentage cut,
    // so every such payout would cost more than it collects. See economy.ts.
    if (!(amount >= MIN_WITHDRAWAL_EUR)) {
      throw new BadRequestException(
        `Minimum withdrawal is €${MIN_WITHDRAWAL_EUR.toFixed(2)}`,
      );
    }

    // Rolling 24-hour ceiling, see economy.ts. Failed and cancelled payouts
    // never left the house, so they must not eat into the allowance.
    const since = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const requested = await this.withdrawalsRepository
      .createQueryBuilder('withdrawal')
      .leftJoin('withdrawal.user', 'user')
      .select('COALESCE(SUM(withdrawal.amount), 0)', 'sum')
      .where('user.id = :userId', { userId })
      .andWhere('withdrawal.requestedAt >= :since', { since })
      .andWhere('withdrawal.status NOT IN (:...ignored)', {
        ignored: [WithdrawalStatus.FAILED, WithdrawalStatus.CANCELLED],
      })
      .getRawOne<{ sum: string }>();

    // SUM comes back as a string from the driver and bypasses the entity's
    // decimal transformer, so it has to be parsed here.
    const alreadyRequested = parseFloat(requested?.sum ?? '0');
    if (!(alreadyRequested + amount <= MAX_WITHDRAWAL_PER_DAY_EUR)) {
      const remaining = Math.max(0, MAX_WITHDRAWAL_PER_DAY_EUR - alreadyRequested);
      throw new BadRequestException(
        `Withdrawals are limited to €${MAX_WITHDRAWAL_PER_DAY_EUR.toFixed(2)} per 24 hours; ` +
          `€${remaining.toFixed(2)} remaining`,
      );
    }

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

    // An unconfirmed or disabled destination is refused outright rather than
    // parked as PENDING, so an admin is never in the position of approving a
    // payout to an address nobody proved they own.
    if (paymentMethod.status !== PaymentMethodStatus.ACTIVE) {
      throw new BadRequestException(
        'This payout destination has not been confirmed yet. Check your email for the confirmation code.',
      );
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

  async requestWithdrawalAndAutoApprove(
    userId: number,
    amount: number,
    paymentMethodId: number,
  ): Promise<Withdrawal> {
    // First create the withdrawal request
    const withdrawal = await this.requestWithdrawal(userId, amount, paymentMethodId);

    // Check if payment method is verified (connected via OAuth)
    const paymentMethod = await this.paymentMethodsRepository.findOne({
      where: { id: paymentMethodId },
    });

    // Only a destination that has been on the account for a while is paid out
    // without a human. Anything newer keeps the withdrawal PENDING, where it
    // waits for an admin rather than for a timer. See economy.ts.
    if (paymentMethod && this.isTrustedForAutoPayout(paymentMethod)) {
      withdrawal.status = WithdrawalStatus.APPROVED;
      withdrawal.approvedAt = new Date();
      await this.withdrawalsRepository.save(withdrawal);

      // Process immediately
      await this.processWithdrawal(withdrawal.id);
    }

    return withdrawal;
  }

  /**
   * Whether money may be sent to this destination without an admin looking.
   *
   * verifiedAt records when the destination was added, not that anyone proved
   * ownership of it, so age is the only signal available here.
   */
  private isTrustedForAutoPayout(method: PaymentMethod): boolean {
    if (method.status !== PaymentMethodStatus.ACTIVE || !method.verifiedAt) {
      return false;
    }

    // Depending on the driver this comes back as a Date or as a string, so it
    // is re-wrapped rather than trusted to be one or the other.
    const addedAt = new Date(method.verifiedAt).getTime();
    if (Number.isNaN(addedAt)) {
      return false;
    }

    return Date.now() - addedAt >= PAYOUT_METHOD_TRUST_DELAY_HOURS * 60 * 60 * 1000;
  }

  async approveWithdrawal(withdrawalId: number, adminId?: number): Promise<Withdrawal> {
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

    if (adminId) {
      await this.auditService.logEvent(
        'WITHDRAWAL_APPROVED',
        adminId,
        `Approved withdrawal #${withdrawalId} for user ${withdrawal.user.id}`,
      );
    }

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
      withdrawal.errorMessage = (error as Error).message;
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

  // === OAuth Connection ===

  async connectPayPalAccount(
    userId: number,
    paypalUserInfo: any,
    tokenData: any,
  ): Promise<PaymentMethod> {
    // Remove other default payment methods
    await this.paymentMethodsRepository.update(
      { user: { id: userId } },
      { isDefault: false },
    );

    // Create or update payment method
    let method = await this.paymentMethodsRepository.findOne({
      where: { user: { id: userId }, type: PaymentMethodType.PAYPAL },
    });

    if (method) {
      method.isDefault = true;
      method.status = PaymentMethodStatus.ACTIVE;
      method.identifier = paypalUserInfo.email;
      method.displayName = paypalUserInfo.email;
      method.verifiedAt = new Date();
    } else {
      method = this.paymentMethodsRepository.create({
        user: { id: userId },
        type: PaymentMethodType.PAYPAL,
        identifier: paypalUserInfo.email,
        displayName: paypalUserInfo.email,
        isDefault: true,
        feePercentage: 2.5,
        status: PaymentMethodStatus.ACTIVE,
        verifiedAt: new Date(),
      });
    }

    return this.paymentMethodsRepository.save(method);
  }

  async connectStripeAccount(
    userId: number,
    stripeAccountInfo: any,
    tokenData: any,
  ): Promise<PaymentMethod> {
    // Remove other default payment methods
    await this.paymentMethodsRepository.update(
      { user: { id: userId } },
      { isDefault: false },
    );

    // Create or update payment method
    let method = await this.paymentMethodsRepository.findOne({
      where: { user: { id: userId }, type: PaymentMethodType.STRIPE },
    });

    if (method) {
      method.isDefault = true;
      method.status = PaymentMethodStatus.ACTIVE;
      method.identifier = stripeAccountInfo.id;
      method.displayName = `Stripe (${stripeAccountInfo.email})`;
      method.verifiedAt = new Date();
    } else {
      method = this.paymentMethodsRepository.create({
        user: { id: userId },
        type: PaymentMethodType.STRIPE,
        identifier: stripeAccountInfo.id,
        displayName: `Stripe (${stripeAccountInfo.email})`,
        isDefault: true,
        feePercentage: 1.5,
        status: PaymentMethodStatus.ACTIVE,
        verifiedAt: new Date(),
      });
    }

    return this.paymentMethodsRepository.save(method);
  }

  async disconnectPaymentMethod(userId: number, methodId: number): Promise<void> {
    const method = await this.paymentMethodsRepository.findOne({
      where: { id: methodId, user: { id: userId } },
    });

    if (!method) {
      throw new BadRequestException('Payment method not found');
    }

    await this.paymentMethodsRepository.remove(method);
    this.logger.log(`Disconnected payment method ${methodId} for user ${userId}`);
  }

  // === Admin Operations ===

  async getWithdrawalsByStatus(status: string): Promise<Withdrawal[]> {
    return this.withdrawalsRepository.find({
      where: { status: status as WithdrawalStatus },
      relations: ['user', 'paymentMethod'],
      order: { requestedAt: 'DESC' },
    });
  }

  async rejectWithdrawal(withdrawalId: number): Promise<void> {
    const withdrawal = await this.withdrawalsRepository.findOne({
      where: { id: withdrawalId },
      relations: ['user'],
    });

    if (!withdrawal) {
      throw new BadRequestException('Withdrawal not found');
    }

    if (withdrawal.status !== WithdrawalStatus.PENDING) {
      throw new BadRequestException(`Cannot reject withdrawal with status ${withdrawal.status}`);
    }

    // Refund balance
    const wallet = await this.getWallet(withdrawal.user.id);
    wallet.pending -= withdrawal.amount;
    await this.walletsRepository.save(wallet);

    withdrawal.status = WithdrawalStatus.CANCELLED;
    await this.withdrawalsRepository.save(withdrawal);

    this.logger.log(`Withdrawal #${withdrawalId} rejected`);
  }

  async getPaymentStats(): Promise<any> {
    const completed = await this.withdrawalsRepository.find({
      where: { status: WithdrawalStatus.COMPLETED },
    });

    const pending = await this.withdrawalsRepository.find({
      where: { status: WithdrawalStatus.PENDING },
    });

    const failed = await this.withdrawalsRepository.find({
      where: { status: WithdrawalStatus.FAILED },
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
}
