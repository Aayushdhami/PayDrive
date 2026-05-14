import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { Inject, forwardRef, Logger } from '@nestjs/common';
import { PaymentsService } from '../payments/payments.service';
import { PrismaService } from '../../infrastructure/database/database.module';

@Processor('payment-retry')
export class RetryProcessor extends WorkerHost {
  private readonly logger = new Logger(RetryProcessor.name);

  constructor(
    @Inject(forwardRef(() => PaymentsService))
    private paymentsService: PaymentsService,
    private prisma: PrismaService,
  ) {
    super();
  }

  async process(job: Job<any, any, string>): Promise<any> {
    const { transactionId, attempt } = job.data;
    this.logger.log(`Processing retry for transaction ${transactionId}, attempt ${attempt}`);

    const transaction = await this.prisma.transaction.findUnique({
      where: { id: transactionId },
      include: { card: true },
    });

    if (!transaction || !transaction.card) {
      this.logger.error(`Transaction ${transactionId} or associated card not found for retry`);
      return;
    }

    // Call executePaymentFlow directly with the current attempt count
    return this.paymentsService.executePaymentFlow(
      transactionId,
      transaction.card,
      Number(transaction.amount),
      transaction.currency,
      attempt,
    );
  }
}
