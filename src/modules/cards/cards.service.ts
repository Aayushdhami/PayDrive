import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../infrastructure/database/database.module';
import { EncryptionService } from '../../common/utils/encryption.service';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class CardsService {
  constructor(
    private prisma: PrismaService,
    private encryptionService: EncryptionService,
  ) {}

  async addCard(userId: string, cardData: { pan: string; expiryMonth: number; expiryYear: number; cardHolderName: string }) {
    // 1. Validate format (basic check)
    if (!/^\d{13,19}$/.test(cardData.pan)) {
      throw new BadRequestException('Invalid card number format');
    }

    // 2. Luhn Algorithm check
    if (!this.encryptionService.validateLuhn(cardData.pan)) {
      throw new BadRequestException('Invalid card number (Luhn check failed)');
    }
    
    // 3. Encrypt and mask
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

    // 4. Tokenize automatically
    const token = await this.tokenize(card.id);

    return {
      cardId: card.id,
      maskedPan: card.maskedPan,
      token,
    };
  }

  async tokenize(cardId: string) {
    const token = uuidv4();
    await this.prisma.cardToken.create({
      data: {
        token,
        cardId,
      },
    });
    return token;
  }

  async getCardByToken(token: string) {
    const cardToken = await this.prisma.cardToken.findUnique({
      where: { token },
      include: { card: true },
    });

    if (!cardToken) {
      throw new BadRequestException('Invalid or expired token');
    }

    return cardToken.card;
  }
}

