import { PrismaService } from '../../infrastructure/database/database.module';
import { CardsService } from '../cards/cards.service';
import { MockBankService } from '../mock-bank/mock-bank.service';
import { EncryptionService } from '../../common/utils/encryption.service';
import { RetryService } from '../retry-engine/retry.service';
import { MetricsService } from '../metrics/metrics.service';
export declare class PaymentsService {
    private prisma;
    private cardsService;
    private mockBankService;
    private encryptionService;
    private retryService;
    private metricsService;
    private readonly logger;
    constructor(prisma: PrismaService, cardsService: CardsService, mockBankService: MockBankService, encryptionService: EncryptionService, retryService: RetryService, metricsService: MetricsService);
    processPayment(userId: string, data: {
        cardToken: string;
        amount: number;
        currency: string;
        idempotencyKey?: string;
    }): Promise<{
        idempotencyKey: string | null;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        userId: string;
        cardId: string | null;
        status: import("@prisma/client").$Enums.TransactionStatus;
        currency: string;
        amount: import("@prisma/client-runtime-utils").Decimal;
    }>;
    executePaymentFlow(transactionId: string, card: any, amount: number, currency: string, attempt?: number): Promise<{
        idempotencyKey: string | null;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        userId: string;
        cardId: string | null;
        status: import("@prisma/client").$Enums.TransactionStatus;
        currency: string;
        amount: import("@prisma/client-runtime-utils").Decimal;
    }>;
    private updateTransactionStatus;
    private logStateTransition;
    private shouldRetry;
}
