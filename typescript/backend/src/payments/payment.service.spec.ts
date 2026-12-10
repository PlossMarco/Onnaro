import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { BadRequestException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { PaymentService } from './payment.service';
import { StripeService } from './stripe.service';
import { PayPalService } from './paypal.service';
import { AuditService } from '../audit/audit.service';
import { EmailService } from '../common/services/email.service';
import { User } from '../entities/user.entity';
import { Wallet } from '../entities/wallet.entity';
import { Transaction } from '../entities/transaction.entity';
import { Withdrawal, WithdrawalStatus } from '../entities/withdrawal.entity';
import {
  PaymentMethod,
  PaymentMethodType,
  PaymentMethodStatus,
} from '../entities/payment-method.entity';
import {
  MIN_WITHDRAWAL_EUR,
  MAX_WITHDRAWAL_PER_DAY_EUR,
  PAYOUT_METHOD_TRUST_DELAY_HOURS,
} from '../config/economy';

const HOUR = 60 * 60 * 1000;

describe('PaymentService withdrawals', () => {
  let service: PaymentService;
  let mockWalletsRepository: any;
  let mockPaymentMethodsRepository: any;
  let mockWithdrawalsRepository: any;
  let mockTransactionsRepository: any;
  let mockPayPalService: any;
  let mockEmailService: any;
  let mockUsersRepository: any;
  let queryBuilder: any;

  /** Sum of withdrawals the rolling-window query should report. */
  const givenAlreadyWithdrawn = (sum: string | null) => {
    queryBuilder.getRawOne.mockResolvedValue(sum === null ? undefined : { sum });
  };

  /** A payout destination added `ageHours` ago. */
  const paymentMethod = (ageHours: number, overrides: Partial<PaymentMethod> = {}) =>
    ({
      id: 7,
      type: PaymentMethodType.PAYPAL,
      identifier: 'winner@example.com',
      feePercentage: 2.5,
      status: PaymentMethodStatus.ACTIVE,
      verifiedAt: new Date(Date.now() - ageHours * HOUR),
      ...overrides,
    }) as PaymentMethod;

  beforeEach(async () => {
    queryBuilder = {
      leftJoin: jest.fn().mockReturnThis(),
      select: jest.fn().mockReturnThis(),
      where: jest.fn().mockReturnThis(),
      andWhere: jest.fn().mockReturnThis(),
      getRawOne: jest.fn().mockResolvedValue({ sum: '0' }),
    };

    mockWalletsRepository = {
      findOne: jest.fn().mockResolvedValue({ userId: 1, balance: 1000, pending: 0, withdrawn: 0 }),
      create: jest.fn(),
      save: jest.fn(),
    };

    mockPaymentMethodsRepository = {
      findOne: jest.fn().mockResolvedValue(paymentMethod(72)),
      update: jest.fn(),
      create: jest.fn().mockImplementation((data) => ({ ...data })),
      save: jest.fn(),
    };

    mockWithdrawalsRepository = {
      createQueryBuilder: jest.fn().mockReturnValue(queryBuilder),
      create: jest.fn().mockImplementation((data) => ({ id: 99, ...data })),
      save: jest.fn().mockImplementation((w) => w),
      findOne: jest.fn(),
      find: jest.fn(),
    };

    mockTransactionsRepository = { save: jest.fn() };
    mockPayPalService = { sendMoney: jest.fn().mockResolvedValue('paypal-tx-1'), verifyEmail: jest.fn() };
    mockEmailService = { sendPayoutMethodConfirmationEmail: jest.fn().mockResolvedValue(true) };
    mockUsersRepository = {
      findOne: jest.fn().mockResolvedValue({ id: 1, email: 'player@example.com' }),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PaymentService,
        { provide: getRepositoryToken(Wallet), useValue: mockWalletsRepository },
        { provide: getRepositoryToken(User), useValue: mockUsersRepository },
        { provide: getRepositoryToken(PaymentMethod), useValue: mockPaymentMethodsRepository },
        { provide: getRepositoryToken(Withdrawal), useValue: mockWithdrawalsRepository },
        { provide: getRepositoryToken(Transaction), useValue: mockTransactionsRepository },
        { provide: StripeService, useValue: { verifyBankAccount: jest.fn(), sendPayout: jest.fn() } },
        { provide: PayPalService, useValue: mockPayPalService },
        { provide: AuditService, useValue: { logEvent: jest.fn() } },
        { provide: EmailService, useValue: mockEmailService },
      ],
    }).compile();

    service = module.get<PaymentService>(PaymentService);
  });

  describe('minimum payout', () => {
    it('rejects an amount below the minimum', async () => {
      await expect(service.requestWithdrawal(1, MIN_WITHDRAWAL_EUR - 0.01, 7)).rejects.toThrow(
        BadRequestException,
      );
    });

    it('accepts exactly the minimum', async () => {
      await expect(service.requestWithdrawal(1, MIN_WITHDRAWAL_EUR, 7)).resolves.toBeDefined();
    });

    it('rejects zero and negative amounts', async () => {
      await expect(service.requestWithdrawal(1, 0, 7)).rejects.toThrow(BadRequestException);
      await expect(service.requestWithdrawal(1, -50, 7)).rejects.toThrow(BadRequestException);
    });
  });

  describe('rolling 24-hour ceiling', () => {
    it('allows a payout that exactly reaches the ceiling', async () => {
      givenAlreadyWithdrawn('0');

      await expect(
        service.requestWithdrawal(1, MAX_WITHDRAWAL_PER_DAY_EUR, 7),
      ).resolves.toBeDefined();
    });

    it('rejects the euro that would cross the ceiling', async () => {
      givenAlreadyWithdrawn(String(MAX_WITHDRAWAL_PER_DAY_EUR - 10));

      await expect(service.requestWithdrawal(1, 10.01, 7)).rejects.toThrow(
        /limited to .* per 24 hours/,
      );
    });

    it('names the amount still available in the error', async () => {
      givenAlreadyWithdrawn('70');

      await expect(service.requestWithdrawal(1, 50, 7)).rejects.toThrow(
        new RegExp(`€${(MAX_WITHDRAWAL_PER_DAY_EUR - 70).toFixed(2)} remaining`),
      );
    });

    it('treats a missing row as nothing withdrawn yet', async () => {
      givenAlreadyWithdrawn(null);

      await expect(
        service.requestWithdrawal(1, MAX_WITHDRAWAL_PER_DAY_EUR, 7),
      ).resolves.toBeDefined();
    });

    it('parses the string SUM the driver returns rather than concatenating it', async () => {
      // '60' + 50 would be '6050' under string concatenation and would pass
      // the ceiling check by accident.
      givenAlreadyWithdrawn('60');

      await expect(service.requestWithdrawal(1, 50, 7)).rejects.toThrow(BadRequestException);
    });

    it('excludes failed and cancelled payouts from the window', async () => {
      await service.requestWithdrawal(1, 10, 7);

      expect(queryBuilder.andWhere).toHaveBeenCalledWith(
        expect.stringContaining('status NOT IN'),
        { ignored: [WithdrawalStatus.FAILED, WithdrawalStatus.CANCELLED] },
      );
    });

    it('counts only the last 24 hours', async () => {
      const before = Date.now();
      await service.requestWithdrawal(1, 10, 7);

      const sinceCall = queryBuilder.andWhere.mock.calls.find(([sql]: [string]) =>
        sql.includes('requestedAt'),
      );
      expect(sinceCall).toBeDefined();

      const since: Date = sinceCall[1].since;
      expect(since.getTime()).toBeGreaterThanOrEqual(before - 24 * HOUR - 1000);
      expect(since.getTime()).toBeLessThanOrEqual(Date.now() - 24 * HOUR + 1000);
    });
  });

  describe('trust delay on a payout destination', () => {
    it('does not send money to a destination added moments ago', async () => {
      mockPaymentMethodsRepository.findOne.mockResolvedValue(paymentMethod(0));

      const withdrawal = await service.requestWithdrawalAndAutoApprove(1, 50, 7);

      expect(withdrawal.status).toBe(WithdrawalStatus.PENDING);
      expect(mockPayPalService.sendMoney).not.toHaveBeenCalled();
    });

    it('still holds a destination just short of the delay', async () => {
      mockPaymentMethodsRepository.findOne.mockResolvedValue(
        paymentMethod(PAYOUT_METHOD_TRUST_DELAY_HOURS - 0.5),
      );

      const withdrawal = await service.requestWithdrawalAndAutoApprove(1, 50, 7);

      expect(withdrawal.status).toBe(WithdrawalStatus.PENDING);
      expect(mockPayPalService.sendMoney).not.toHaveBeenCalled();
    });

    it('pays out automatically once the destination is old enough', async () => {
      mockPaymentMethodsRepository.findOne.mockResolvedValue(
        paymentMethod(PAYOUT_METHOD_TRUST_DELAY_HOURS + 1),
      );
      mockWithdrawalsRepository.findOne.mockResolvedValue({
        id: 99,
        netAmount: 48.75,
        paymentType: PaymentMethodType.PAYPAL,
        paymentMethod: paymentMethod(PAYOUT_METHOD_TRUST_DELAY_HOURS + 1),
        user: { id: 1 },
      });

      const withdrawal = await service.requestWithdrawalAndAutoApprove(1, 50, 7);

      expect(withdrawal.status).toBe(WithdrawalStatus.APPROVED);
      expect(mockPayPalService.sendMoney).toHaveBeenCalled();
    });

    it('refuses a destination that is no longer active, however old', async () => {
      mockPaymentMethodsRepository.findOne.mockResolvedValue(
        paymentMethod(PAYOUT_METHOD_TRUST_DELAY_HOURS + 100, {
          status: PaymentMethodStatus.INACTIVE,
        }),
      );

      await expect(service.requestWithdrawalAndAutoApprove(1, 50, 7)).rejects.toThrow(
        BadRequestException,
      );
      expect(mockPayPalService.sendMoney).not.toHaveBeenCalled();
    });

    it('refuses a destination that was never confirmed', async () => {
      mockPaymentMethodsRepository.findOne.mockResolvedValue(
        paymentMethod(PAYOUT_METHOD_TRUST_DELAY_HOURS + 100, {
          status: PaymentMethodStatus.VERIFICATION_PENDING,
          verifiedAt: null as any,
        }),
      );

      await expect(service.requestWithdrawalAndAutoApprove(1, 50, 7)).rejects.toThrow(
        /not been confirmed/,
      );
      expect(mockPayPalService.sendMoney).not.toHaveBeenCalled();
    });

    it('holds a destination with no recorded date at all', async () => {
      mockPaymentMethodsRepository.findOne.mockResolvedValue(
        paymentMethod(0, { verifiedAt: null as any }),
      );

      const withdrawal = await service.requestWithdrawalAndAutoApprove(1, 50, 7);

      expect(withdrawal.status).toBe(WithdrawalStatus.PENDING);
      expect(mockPayPalService.sendMoney).not.toHaveBeenCalled();
    });
  });

  describe('confirming a payout destination', () => {
    /** A destination awaiting confirmation, with `code` as the valid code. */
    const awaitingConfirmation = async (code: string, overrides: Partial<PaymentMethod> = {}) =>
      ({
        id: 7,
        displayName: 'winner@example.com',
        status: PaymentMethodStatus.VERIFICATION_PENDING,
        verifiedAt: null,
        confirmationCode: await bcrypt.hash(code, 10),
        confirmationCodeExpiry: new Date(Date.now() + 30 * 60 * 1000),
        ...overrides,
      }) as PaymentMethod;

    it('stores a new destination inactive and mails a code', async () => {
      mockPaymentMethodsRepository.save.mockImplementation((m: any) => m);

      const created = await service.addPaymentMethod(
        1,
        PaymentMethodType.PAYPAL,
        'winner@example.com',
        'winner@example.com',
      );

      expect(created.status).toBe(PaymentMethodStatus.VERIFICATION_PENDING);
      expect(created.verifiedAt).toBeNull();
      expect(created.isDefault).toBe(false);
      expect(mockEmailService.sendPayoutMethodConfirmationEmail).toHaveBeenCalledWith(
        'player@example.com',
        'winner@example.com',
        expect.stringMatching(/^\d{6}$/),
      );
    });

    it('never stores the code in the clear', async () => {
      mockPaymentMethodsRepository.save.mockImplementation((m: any) => m);

      const created = await service.addPaymentMethod(
        1,
        PaymentMethodType.PAYPAL,
        'winner@example.com',
        'winner@example.com',
      );

      const mailed = mockEmailService.sendPayoutMethodConfirmationEmail.mock.calls[0][2];
      expect(created.confirmationCode).not.toBe(mailed);
      expect(await bcrypt.compare(mailed, created.confirmationCode!)).toBe(true);
    });

    it('activates the destination on the right code', async () => {
      mockPaymentMethodsRepository.findOne.mockResolvedValue(await awaitingConfirmation('123456'));

      const confirmed = await service.confirmPaymentMethod(1, 7, '123456');

      expect(confirmed.status).toBe(PaymentMethodStatus.ACTIVE);
      expect(confirmed.verifiedAt).toBeInstanceOf(Date);
      expect(confirmed.isDefault).toBe(true);
    });

    it('burns the code so it cannot be replayed', async () => {
      mockPaymentMethodsRepository.findOne.mockResolvedValue(await awaitingConfirmation('123456'));

      const confirmed = await service.confirmPaymentMethod(1, 7, '123456');

      expect(confirmed.confirmationCode).toBeNull();
      expect(confirmed.confirmationCodeExpiry).toBeNull();
    });

    it('rejects the wrong code', async () => {
      mockPaymentMethodsRepository.findOne.mockResolvedValue(await awaitingConfirmation('123456'));

      await expect(service.confirmPaymentMethod(1, 7, '000000')).rejects.toThrow(
        /Invalid confirmation code/,
      );
    });

    it('rejects an expired code even when it is correct', async () => {
      mockPaymentMethodsRepository.findOne.mockResolvedValue(
        await awaitingConfirmation('123456', {
          confirmationCodeExpiry: new Date(Date.now() - 60 * 1000),
        }),
      );

      await expect(service.confirmPaymentMethod(1, 7, '123456')).rejects.toThrow(/expired/);
    });

    it('refuses to confirm a destination that is already active', async () => {
      mockPaymentMethodsRepository.findOne.mockResolvedValue(
        await awaitingConfirmation('123456', { status: PaymentMethodStatus.ACTIVE }),
      );

      await expect(service.confirmPaymentMethod(1, 7, '123456')).rejects.toThrow(
        /not awaiting confirmation/,
      );
    });

    it('does not confirm a destination belonging to someone else', async () => {
      // The lookup is scoped by user, so a foreign id simply finds nothing.
      mockPaymentMethodsRepository.findOne.mockResolvedValue(null);

      await expect(service.confirmPaymentMethod(2, 7, '123456')).rejects.toThrow(
        /Payment method not found/,
      );
      expect(mockPaymentMethodsRepository.findOne).toHaveBeenCalledWith({
        where: { id: 7, user: { id: 2 } },
      });
    });
  });
});
