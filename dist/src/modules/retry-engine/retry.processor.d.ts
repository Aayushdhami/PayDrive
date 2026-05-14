import { WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { PaymentsService } from '../payments/payments.service';
import { PrismaService } from '../../infrastructure/database/database.module';
export declare class RetryProcessor extends WorkerHost {
    private paymentsService;
    private prisma;
    private readonly logger;
    constructor(paymentsService: PaymentsService, prisma: PrismaService);
    process(job: Job<any, any, string>): Promise<any>;
}
