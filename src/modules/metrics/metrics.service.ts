import { Injectable, OnModuleInit } from '@nestjs/common';
import { Counter, Histogram, register } from 'prom-client';

@Injectable()
export class MetricsService implements OnModuleInit {
  public paymentTransactionsCounter: Counter;
  public paymentDurationHistogram: Histogram;

  onModuleInit() {
    this.paymentTransactionsCounter = new Counter({
      name: 'payment_transactions_total',
      help: 'Total number of payment transactions',
      labelNames: ['status', 'currency'],
    });

    this.paymentDurationHistogram = new Histogram({
      name: 'payment_processing_duration_seconds',
      help: 'Duration of payment processing in seconds',
      labelNames: ['status'],
    });
  }

  async getMetrics() {
    return register.metrics();
  }
}
