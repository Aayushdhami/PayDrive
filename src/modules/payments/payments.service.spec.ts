import { Test, TestingModule } from '@nestjs/testing';
import { PaymentsService } from './payments.service';
import { PrismaService } from '../../infrastructure/database/database.module';
import { CardsService } from '../cards/cards.service';
import { MockBankService, BankResponseStatus } from '../mock-bank/mock-bank.service';
import { EncryptionService } from '../../common/utils/encryption.service';
import { RetryService } from '../retry-engine/retry.service';
import { MetricsService } from '../metrics/metrics.service';
import { TransactionStatus } from '@prisma/client';

describe('PaymentsService', () => {
  let service: PaymentsService;
  let prisma: PrismaService;
  let mockBank: MockBankService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PaymentsService,
        {
          provide: PrismaService,
          useValue: {
            transaction: {
              create: jest.fn().mockResolvedValue({ id: 'tx-1' }),
              findUnique: jest.fn().mockResolvedValue({ id: 'tx-1', status: TransactionStatus.INITIATED }),
              update: jest.fn().mockResolvedValue({ id: 'tx-1', status: TransactionStatus.CAPTURED }),
            },
            transactionStateHistory: {
              create: jest.fn().mockResolvedValue({}),
            },
          },
        },
        {
          provide: CardsService,
          useValue: {
            getCardByToken: jest.fn().mockResolvedValue({ 
              id: 'card-1', 
              encryptedPan: 'iv:tag:encrypted' 
            }),
          },
        },
        {
          provide: MockBankService,
          useValue: {
            processPayment: jest.fn().mockResolvedValue({ 
              status: BankResponseStatus.SUCCESS, 
              transactionId: 'bank-tx-1' 
            }),
          },
        },
        {
          provide: EncryptionService,
          useValue: {
            decrypt: jest.fn().mockReturnValue('4111222233334444'),
          },
        },
        {
          provide: RetryService,
          useValue: {
            scheduleRetry: jest.fn().mockResolvedValue({}),
          },
        },
        {
          provide: MetricsService,
          useValue: {
            paymentTransactionsCounter: { inc: jest.fn() },
            paymentDurationHistogram: { observe: jest.fn() },
          },
        },
      ],
    }).compile();

    service = module.get<PaymentsService>(PaymentsService);
    prisma = module.get<PrismaService>(PrismaService);
    mockBank = module.get<MockBankService>(MockBankService);
  });

  it('should process payment successfully', async () => {
    const result = await service.processPayment('user-1', {
      cardToken: 'token-1',
      amount: 100,
      currency: 'USD',
    });

    expect(result.status).toBe(TransactionStatus.CAPTURED);
    expect(mockBank.processPayment).toHaveBeenCalled();
    expect(prisma.transaction.create).toHaveBeenCalled();
  });

  it('should handle bank failure and mark as retryable if applicable', async () => {
    (mockBank.processPayment as jest.Mock).mockResolvedValue({
      status: BankResponseStatus.NETWORK_TIMEOUT,
      message: 'Timeout',
    });

    (prisma.transaction.update as jest.Mock).mockResolvedValue({
      status: TransactionStatus.RETRYING,
    });

    const result = await service.executePaymentFlow('tx-1', { encryptedPan: '...' }, 100, 'USD');

    expect(result.status).toBe(TransactionStatus.RETRYING);
  });
});
