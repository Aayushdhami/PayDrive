"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var PaymentsService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.PaymentsService = void 0;
const common_1 = require("@nestjs/common");
const database_module_1 = require("../../infrastructure/database/database.module");
const cards_service_1 = require("../cards/cards.service");
const mock_bank_service_1 = require("../mock-bank/mock-bank.service");
const client_1 = require("@prisma/client");
const encryption_service_1 = require("../../common/utils/encryption.service");
const retry_service_1 = require("../retry-engine/retry.service");
const metrics_service_1 = require("../metrics/metrics.service");
let PaymentsService = PaymentsService_1 = class PaymentsService {
    prisma;
    cardsService;
    mockBankService;
    encryptionService;
    retryService;
    metricsService;
    logger = new common_1.Logger(PaymentsService_1.name);
    constructor(prisma, cardsService, mockBankService, encryptionService, retryService, metricsService) {
        this.prisma = prisma;
        this.cardsService = cardsService;
        this.mockBankService = mockBankService;
        this.encryptionService = encryptionService;
        this.retryService = retryService;
        this.metricsService = metricsService;
    }
    async processPayment(userId, data) {
        const card = await this.cardsService.getCardByToken(data.cardToken);
        const transaction = await this.prisma.transaction.create({
            data: {
                userId,
                cardId: card.id,
                amount: data.amount,
                currency: data.currency,
                status: client_1.TransactionStatus.INITIATED,
                idempotencyKey: data.idempotencyKey,
            },
        });
        await this.logStateTransition(transaction.id, null, client_1.TransactionStatus.INITIATED, 'Transaction initiated');
        return this.executePaymentFlow(transaction.id, card, data.amount, data.currency);
    }
    async executePaymentFlow(transactionId, card, amount, currency, attempt = 0) {
        const startTime = Date.now();
        try {
            await this.updateTransactionStatus(transactionId, client_1.TransactionStatus.PROCESSING, 'Processing payment attempt');
            const pan = this.encryptionService.decrypt(card.encryptedPan);
            const bankResponse = await this.mockBankService.processPayment(amount, currency, pan);
            const duration = (Date.now() - startTime) / 1000;
            if (bankResponse.status === mock_bank_service_1.BankResponseStatus.SUCCESS) {
                this.metricsService.paymentTransactionsCounter.inc({ status: 'success', currency });
                this.metricsService.paymentDurationHistogram.observe({ status: 'success' }, duration);
                return await this.updateTransactionStatus(transactionId, client_1.TransactionStatus.CAPTURED, 'Bank approved');
            }
            else {
                const isRetryable = this.shouldRetry(bankResponse.status);
                const status = isRetryable ? client_1.TransactionStatus.RETRYING : client_1.TransactionStatus.FAILED;
                this.metricsService.paymentTransactionsCounter.inc({ status: status.toLowerCase(), currency });
                this.metricsService.paymentDurationHistogram.observe({ status: status.toLowerCase() }, duration);
                const updated = await this.updateTransactionStatus(transactionId, status, bankResponse.message);
                if (isRetryable && attempt < 3) {
                    await this.retryService.scheduleRetry(transactionId, attempt + 1);
                }
                return updated;
            }
        }
        catch (error) {
            const duration = (Date.now() - startTime) / 1000;
            this.metricsService.paymentTransactionsCounter.inc({ status: 'error', currency });
            this.metricsService.paymentDurationHistogram.observe({ status: 'error' }, duration);
            this.logger.error(`Error processing payment ${transactionId}: ${error.message}`, error.stack);
            await this.updateTransactionStatus(transactionId, client_1.TransactionStatus.FAILED, error.message);
            throw new common_1.InternalServerErrorException('Payment processing failed');
        }
    }
    async updateTransactionStatus(transactionId, status, reason) {
        const transaction = await this.prisma.transaction.findUnique({ where: { id: transactionId } });
        const oldStatus = transaction?.status ?? null;
        const updated = await this.prisma.transaction.update({
            where: { id: transactionId },
            data: { status },
        });
        await this.logStateTransition(transactionId, oldStatus, status, reason);
        return updated;
    }
    async logStateTransition(transactionId, fromStatus, toStatus, reason) {
        await this.prisma.transactionStateHistory.create({
            data: {
                transactionId,
                fromStatus,
                toStatus,
                reason,
            },
        });
    }
    shouldRetry(bankStatus) {
        const retryableErrors = [
            mock_bank_service_1.BankResponseStatus.NETWORK_TIMEOUT,
            mock_bank_service_1.BankResponseStatus.RATE_LIMIT_EXCEEDED,
        ];
        return retryableErrors.includes(bankStatus);
    }
};
exports.PaymentsService = PaymentsService;
exports.PaymentsService = PaymentsService = PaymentsService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [database_module_1.PrismaService,
        cards_service_1.CardsService,
        mock_bank_service_1.MockBankService,
        encryption_service_1.EncryptionService,
        retry_service_1.RetryService,
        metrics_service_1.MetricsService])
], PaymentsService);
//# sourceMappingURL=payments.service.js.map