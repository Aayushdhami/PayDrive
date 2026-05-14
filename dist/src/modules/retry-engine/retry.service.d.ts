import { Queue } from 'bullmq';
export declare class RetryService {
    private retryQueue;
    private readonly logger;
    constructor(retryQueue: Queue);
    scheduleRetry(transactionId: string, attempt?: number): Promise<void>;
}
