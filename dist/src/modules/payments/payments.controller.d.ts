import { PaymentsService } from './payments.service';
import { ProcessPaymentDto } from './dto/process-payment.dto';
export declare class PaymentsController {
    private readonly paymentsService;
    constructor(paymentsService: PaymentsService);
    processPayment(req: any, dto: ProcessPaymentDto): Promise<{
        idempotencyKey: string | null;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        userId: string;
        cardId: string | null;
        status: import("@prisma/client").$Enums.TransactionStatus;
        currency: string;
        amount: import("@prisma/client-runtime-utils").Decimal;
    }>;
}
