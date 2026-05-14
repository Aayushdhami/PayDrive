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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var RetryProcessor_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.RetryProcessor = void 0;
const bullmq_1 = require("@nestjs/bullmq");
const common_1 = require("@nestjs/common");
const payments_service_1 = require("../payments/payments.service");
const database_module_1 = require("../../infrastructure/database/database.module");
let RetryProcessor = RetryProcessor_1 = class RetryProcessor extends bullmq_1.WorkerHost {
    paymentsService;
    prisma;
    logger = new common_1.Logger(RetryProcessor_1.name);
    constructor(paymentsService, prisma) {
        super();
        this.paymentsService = paymentsService;
        this.prisma = prisma;
    }
    async process(job) {
        const { transactionId, attempt } = job.data;
        this.logger.log(`Processing retry for transaction ${transactionId}, attempt ${attempt}`);
        const transaction = await this.prisma.transaction.findUnique({
            where: { id: transactionId },
            include: { card: true },
        });
        if (!transaction || !transaction.card) {
            this.logger.error(`Transaction ${transactionId} or associated card not found for retry`);
            return;
        }
        return this.paymentsService.executePaymentFlow(transactionId, transaction.card, Number(transaction.amount), transaction.currency, attempt);
    }
};
exports.RetryProcessor = RetryProcessor;
exports.RetryProcessor = RetryProcessor = RetryProcessor_1 = __decorate([
    (0, bullmq_1.Processor)('payment-retry'),
    __param(0, (0, common_1.Inject)((0, common_1.forwardRef)(() => payments_service_1.PaymentsService))),
    __metadata("design:paramtypes", [payments_service_1.PaymentsService,
        database_module_1.PrismaService])
], RetryProcessor);
//# sourceMappingURL=retry.processor.js.map