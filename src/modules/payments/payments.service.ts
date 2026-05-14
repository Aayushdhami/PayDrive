import { Injectable, Logger, InternalServerErrorException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../infrastructure/database/database.module';
import { CardsService } from '../cards/cards.service';
import { MockBankService, BankResponseStatus } from '../mock-bank/mock-bank.service';
import { TransactionStatus } from '@prisma/client';
import { EncryptionService } from '../../common/utils/encryption.service';
import { RetryService } from '../retry-engine/retry.service';


import { MetricsService } from '../metrics/metrics.service';

@Injectable()
export class PaymentsService {
  private readonly logger = new Logger(PaymentsService.name);

  constructor(
    private prisma: PrismaService,
    private cardsService: CardsService,
    private mockBankService: MockBankService,
    private encryptionService: EncryptionService,
    private retryService: RetryService,
    private metricsService: MetricsService,
  ) {}


  async processPayment(userId: string, data: { cardToken: string; amount: number; currency: string; idempotencyKey?: string }) {
    // 1. Get Card by Token
    const card = await this.cardsService.getCardByToken(data.cardToken);
    
    // 2. Create Transaction in INITIATED state
    const transaction = await this.prisma.transaction.create({
      data: {
        userId,
        cardId: card.id,
        amount: data.amount,
        currency: data.currency,
        status: TransactionStatus.INITIATED,
        idempotencyKey: data.idempotencyKey,
      },
    });

    await this.logStateTransition(transaction.id, null, TransactionStatus.INITIATED, 'Transaction initiated');

    return this.executePaymentFlow(transaction.id, card, data.amount, data.currency);
  }

  async executePaymentFlow(transactionId: string, card: any, amount: number, currency: string, attempt: number = 0) {
    const startTime = Date.now();
    try {
      // 3. Transition to PROCESSING
      await this.updateTransactionStatus(transactionId, TransactionStatus.PROCESSING, 'Processing payment attempt');

      // 4. Decrypt PAN for bank call
      const pan = this.encryptionService.decrypt(card.encryptedPan);

      // 5. Call Mock Bank
      const bankResponse = await this.mockBankService.processPayment(amount, currency, pan);

      // 6. Handle Bank Response
      const duration = (Date.now() - startTime) / 1000;
      
      if (bankResponse.status === BankResponseStatus.SUCCESS) {
        this.metricsService.paymentTransactionsCounter.inc({ status: 'success', currency });
        this.metricsService.paymentDurationHistogram.observe({ status: 'success' }, duration);
        return await this.updateTransactionStatus(transactionId, TransactionStatus.CAPTURED, 'Bank approved');
      } else {
        const isRetryable = this.shouldRetry(bankResponse.status);
        const status = isRetryable ? TransactionStatus.RETRYING : TransactionStatus.FAILED;
        
        this.metricsService.paymentTransactionsCounter.inc({ status: status.toLowerCase(), currency });
        this.metricsService.paymentDurationHistogram.observe({ status: status.toLowerCase() }, duration);

        const updated = await this.updateTransactionStatus(transactionId, status, bankResponse.message);

        if (isRetryable && attempt < 3) {
          await this.retryService.scheduleRetry(transactionId, attempt + 1);
        }

        return updated;
      }
    } catch (error) {
      const duration = (Date.now() - startTime) / 1000;
      this.metricsService.paymentTransactionsCounter.inc({ status: 'error', currency });
      this.metricsService.paymentDurationHistogram.observe({ status: 'error' }, duration);

      this.logger.error(`Error processing payment ${transactionId}: ${error.message}`, error.stack);
      await this.updateTransactionStatus(transactionId, TransactionStatus.FAILED, error.message);
      throw new InternalServerErrorException('Payment processing failed');
    }
  }



  private async updateTransactionStatus(transactionId: string, status: TransactionStatus, reason?: string) {
    const transaction = await this.prisma.transaction.findUnique({ where: { id: transactionId } });
    const oldStatus = transaction?.status ?? null;

    const updated = await this.prisma.transaction.update({
      where: { id: transactionId },
      data: { status },
    });

    await this.logStateTransition(transactionId, oldStatus, status, reason);

    return updated;
  }

  private async logStateTransition(transactionId: string, fromStatus: TransactionStatus | null, toStatus: TransactionStatus, reason?: string) {
    await this.prisma.transactionStateHistory.create({
      data: {
        transactionId,
        fromStatus,
        toStatus,
        reason,
      },
    });
  }

  private shouldRetry(bankStatus: BankResponseStatus): boolean {
    const retryableErrors = [
      BankResponseStatus.NETWORK_TIMEOUT,
      BankResponseStatus.RATE_LIMIT_EXCEEDED,
    ];
    return retryableErrors.includes(bankStatus);
  }
}
