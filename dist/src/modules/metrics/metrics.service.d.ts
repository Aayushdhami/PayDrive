import { OnModuleInit } from '@nestjs/common';
import { Counter, Histogram } from 'prom-client';
export declare class MetricsService implements OnModuleInit {
    paymentTransactionsCounter: Counter;
    paymentDurationHistogram: Histogram;
    onModuleInit(): void;
    getMetrics(): Promise<string>;
}
