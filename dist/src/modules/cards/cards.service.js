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
Object.defineProperty(exports, "__esModule", { value: true });
exports.CardsService = void 0;
const common_1 = require("@nestjs/common");
const database_module_1 = require("../../infrastructure/database/database.module");
const encryption_service_1 = require("../../common/utils/encryption.service");
const uuid_1 = require("uuid");
let CardsService = class CardsService {
    prisma;
    encryptionService;
    constructor(prisma, encryptionService) {
        this.prisma = prisma;
        this.encryptionService = encryptionService;
    }
    async addCard(userId, cardData) {
        if (!/^\d{13,19}$/.test(cardData.pan)) {
            throw new common_1.BadRequestException('Invalid card number format');
        }
        if (!this.encryptionService.validateLuhn(cardData.pan)) {
            throw new common_1.BadRequestException('Invalid card number (Luhn check failed)');
        }
        const encryptedPan = this.encryptionService.encrypt(cardData.pan);
        const maskedPan = this.encryptionService.maskCardNumber(cardData.pan);
        const card = await this.prisma.card.create({
            data: {
                userId,
                encryptedPan,
                maskedPan,
                expiryMonth: cardData.expiryMonth,
                expiryYear: cardData.expiryYear,
                cardHolderName: cardData.cardHolderName,
            },
        });
        const token = await this.tokenize(card.id);
        return {
            cardId: card.id,
            maskedPan: card.maskedPan,
            token,
        };
    }
    async tokenize(cardId) {
        const token = (0, uuid_1.v4)();
        await this.prisma.cardToken.create({
            data: {
                token,
                cardId,
            },
        });
        return token;
    }
    async getCardByToken(token) {
        const cardToken = await this.prisma.cardToken.findUnique({
            where: { token },
            include: { card: true },
        });
        if (!cardToken) {
            throw new common_1.BadRequestException('Invalid or expired token');
        }
        return cardToken.card;
    }
};
exports.CardsService = CardsService;
exports.CardsService = CardsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [database_module_1.PrismaService,
        encryption_service_1.EncryptionService])
], CardsService);
//# sourceMappingURL=cards.service.js.map