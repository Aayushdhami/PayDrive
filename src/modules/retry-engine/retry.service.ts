import { Injectable, Logger } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';

@Injectable()
export class RetryService {
  private readonly logger = new Logger(RetryService.name);

  constructor(@InjectQueue('payment-retry') private retryQueue: Queue) {}

  async scheduleRetry(transactionId: string, attempt: number = 1) {
    const delay = Math.pow(2, attempt) * 1000 + Math.random() * 1000; // Exponential backoff with jitter
    
    this.logger.log(`Scheduling retry for transaction ${transactionId}, attempt ${attempt}, delay ${delay}ms`);
    
    await this.retryQueue.add(
      'retry-payment',
      { transactionId, attempt },
      { delay, jobId: `${transactionId}-${attempt}` },
    );
  }
}
