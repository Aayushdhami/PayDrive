import { PrismaService } from '../../infrastructure/database/database.module';
import { EncryptionService } from '../../common/utils/encryption.service';
export declare class CardsService {
    private prisma;
    private encryptionService;
    constructor(prisma: PrismaService, encryptionService: EncryptionService);
    addCard(userId: string, cardData: {
        pan: string;
        expiryMonth: number;
        expiryYear: number;
        cardHolderName: string;
    }): Promise<{
        cardId: string;
        maskedPan: string;
        token: string;
    }>;
    tokenize(cardId: string): Promise<string>;
    getCardByToken(token: string): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        encryptedPan: string;
        maskedPan: string;
        expiryMonth: number;
        expiryYear: number;
        cardHolderName: string;
        userId: string;
    }>;
}
