import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../infrastructure/database/database.module';

@Injectable()
export class TransactionsService {
  constructor(private prisma: PrismaService) {}

  async getUserTransactions(userId: string) {
    return this.prisma.transaction.findMany({
      where: { userId },
      include: {
        stateHistory: true,
        card: {
          select: {
            maskedPan: true,
            cardHolderName: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getTransactionById(id: string, userId: string) {
    return this.prisma.transaction.findFirst({
      where: { id, userId },
      include: {
        stateHistory: true,
        retryLogs: true,
      },
    });
  }
}
