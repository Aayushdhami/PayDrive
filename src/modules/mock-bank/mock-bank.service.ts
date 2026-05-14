import { Injectable, Logger } from '@nestjs/common';

export enum BankResponseStatus {
  SUCCESS = 'SUCCESS',
  INSUFFICIENT_FUNDS = 'INSUFFICIENT_FUNDS',
  INVALID_CARD = 'INVALID_CARD',
  EXPIRED_CARD = 'EXPIRED_CARD',
  NETWORK_TIMEOUT = 'NETWORK_TIMEOUT',
  RATE_LIMIT_EXCEEDED = 'RATE_LIMIT_EXCEEDED',
}

export interface BankResponse {
  status: BankResponseStatus;
  transactionId: string;
  message: string;
}

@Injectable()
export class MockBankService {
  private readonly logger = new Logger(MockBankService.name);

  async processPayment(amount: number, currency: string, pan: string): Promise<BankResponse> {
    const transactionId = Math.random().toString(36).substring(7).toUpperCase();
    
    // Simulate random latency between 100ms and 3000ms
    const latency = Math.floor(Math.random() * 2900) + 100;
    await new Promise(resolve => setTimeout(resolve, latency));

    const random = Math.random() * 100;

    if (random < 85) {
      return { status: BankResponseStatus.SUCCESS, transactionId, message: 'Transaction successful' };
    } else if (random < 93) {
      return { status: BankResponseStatus.INSUFFICIENT_FUNDS, transactionId, message: 'Insufficient funds' };
    } else if (random < 95) {
      return { status: BankResponseStatus.INVALID_CARD, transactionId, message: 'Invalid card number' };
    } else if (random < 97) {
      return { status: BankResponseStatus.EXPIRED_CARD, transactionId, message: 'Card expired' };
    } else if (random < 99) {
      return { status: BankResponseStatus.NETWORK_TIMEOUT, transactionId, message: 'Bank network timeout' };
    } else {
      return { status: BankResponseStatus.RATE_LIMIT_EXCEEDED, transactionId, message: 'Bank rate limit exceeded' };
    }
  }
}
