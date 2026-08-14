import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { BadRequestException } from '@nestjs/common';
import { PaymentService } from './payment.service';
import { StripeService } from './stripe.service';
import { PayPalService } from './paypal.service';
import { AuditService } from '../audit/audit.service';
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
      create: jest.fn(),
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

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PaymentService,
        { provide: getRepositoryToken(Wallet), useValue: mockWalletsRepository },
        { provide: getRepositoryToken(PaymentMethod), useValue: mockPaymentMethodsRepository },
        { provide: getRepositoryToken(Withdrawal), useValue: mockWithdrawalsRepository },
        { provide: getRepositoryToken(Transaction), useValue: mockTransactionsRepository },
        { provide: StripeService, useValue: { verifyBankAccount: jest.fn(), sendPayout: jest.fn() } },
        { provide: PayPalService, useValue: mockPayPalService },
        { provide: AuditService, useValue: { logEvent: jest.fn() } },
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

    it('holds an old destination that is no longer active', async () => {
      mockPaymentMethodsRepository.findOne.mockResolvedValue(
        paymentMethod(PAYOUT_METHOD_TRUST_DELAY_HOURS + 100, {
          status: PaymentMethodStatus.INACTIVE,
        }),
      );

      const withdrawal = await service.requestWithdrawalAndAutoApprove(1, 50, 7);

      expect(withdrawal.status).toBe(WithdrawalStatus.PENDING);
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
});
