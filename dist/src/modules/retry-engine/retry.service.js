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
var RetryService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.RetryService = void 0;
const common_1 = require("@nestjs/common");
const bullmq_1 = require("@nestjs/bullmq");
const bullmq_2 = require("bullmq");
let RetryService = RetryService_1 = class RetryService {
    retryQueue;
    logger = new common_1.Logger(RetryService_1.name);
    constructor(retryQueue) {
        this.retryQueue = retryQueue;
    }
    async scheduleRetry(transactionId, attempt = 1) {
        const delay = Math.pow(2, attempt) * 1000 + Math.random() * 1000;
        this.logger.log(`Scheduling retry for transaction ${transactionId}, attempt ${attempt}, delay ${delay}ms`);
        await this.retryQueue.add('retry-payment', { transactionId, attempt }, { delay, jobId: `${transactionId}-${attempt}` });
    }
};
exports.RetryService = RetryService;
exports.RetryService = RetryService = RetryService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, bullmq_1.InjectQueue)('payment-retry')),
    __metadata("design:paramtypes", [bullmq_2.Queue])
], RetryService);
//# sourceMappingURL=retry.service.js.map