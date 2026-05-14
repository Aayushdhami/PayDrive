"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var MockBankService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.MockBankService = exports.BankResponseStatus = void 0;
const common_1 = require("@nestjs/common");
var BankResponseStatus;
(function (BankResponseStatus) {
    BankResponseStatus["SUCCESS"] = "SUCCESS";
    BankResponseStatus["INSUFFICIENT_FUNDS"] = "INSUFFICIENT_FUNDS";
    BankResponseStatus["INVALID_CARD"] = "INVALID_CARD";
    BankResponseStatus["EXPIRED_CARD"] = "EXPIRED_CARD";
    BankResponseStatus["NETWORK_TIMEOUT"] = "NETWORK_TIMEOUT";
    BankResponseStatus["RATE_LIMIT_EXCEEDED"] = "RATE_LIMIT_EXCEEDED";
})(BankResponseStatus || (exports.BankResponseStatus = BankResponseStatus = {}));
let MockBankService = MockBankService_1 = class MockBankService {
    logger = new common_1.Logger(MockBankService_1.name);
    async processPayment(amount, currency, pan) {
        const transactionId = Math.random().toString(36).substring(7).toUpperCase();
        const latency = Math.floor(Math.random() * 2900) + 100;
        await new Promise(resolve => setTimeout(resolve, latency));
        const random = Math.random() * 100;
        if (random < 85) {
            return { status: BankResponseStatus.SUCCESS, transactionId, message: 'Transaction successful' };
        }
        else if (random < 93) {
            return { status: BankResponseStatus.INSUFFICIENT_FUNDS, transactionId, message: 'Insufficient funds' };
        }
        else if (random < 95) {
            return { status: BankResponseStatus.INVALID_CARD, transactionId, message: 'Invalid card number' };
        }
        else if (random < 97) {
            return { status: BankResponseStatus.EXPIRED_CARD, transactionId, message: 'Card expired' };
        }
        else if (random < 99) {
            return { status: BankResponseStatus.NETWORK_TIMEOUT, transactionId, message: 'Bank network timeout' };
        }
        else {
            return { status: BankResponseStatus.RATE_LIMIT_EXCEEDED, transactionId, message: 'Bank rate limit exceeded' };
        }
    }
};
exports.MockBankService = MockBankService;
exports.MockBankService = MockBankService = MockBankService_1 = __decorate([
    (0, common_1.Injectable)()
], MockBankService);
//# sourceMappingURL=mock-bank.service.js.map