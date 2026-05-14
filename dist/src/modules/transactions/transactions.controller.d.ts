import { TransactionsService } from './transactions.service';
export declare class TransactionsController {
    private readonly transactionsService;
    constructor(transactionsService: TransactionsService);
    getMyTransactions(req: any): Promise<({
        card: {
            maskedPan: string;
            cardHolderName: string;
        } | null;
        stateHistory: {
            id: string;
            createdAt: Date;
            transactionId: string;
            fromStatus: import("@prisma/client").$Enums.TransactionStatus | null;
            toStatus: import("@prisma/client").$Enums.TransactionStatus;
            reason: string | null;
        }[];
    } & {
        idempotencyKey: string | null;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        userId: string;
        cardId: string | null;
        status: import("@prisma/client").$Enums.TransactionStatus;
        currency: string;
        amount: import("@prisma/client-runtime-utils").Decimal;
    })[]>;
    getTransaction(req: any, id: string): Promise<({
        stateHistory: {
            id: string;
            createdAt: Date;
            transactionId: string;
            fromStatus: import("@prisma/client").$Enums.TransactionStatus | null;
            toStatus: import("@prisma/client").$Enums.TransactionStatus;
            reason: string | null;
        }[];
        retryLogs: {
            id: string;
            createdAt: Date;
            transactionId: string;
            reason: string | null;
            attemptNo: number;
            nextRetryAt: Date | null;
        }[];
    } & {
        idempotencyKey: string | null;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        userId: string;
        cardId: string | null;
        status: import("@prisma/client").$Enums.TransactionStatus;
        currency: string;
        amount: import("@prisma/client-runtime-utils").Decimal;
    }) | null>;
}
