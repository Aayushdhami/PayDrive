import { CardsService } from './cards.service';
import { AddCardDto } from './dto/add-card.dto';
export declare class CardsController {
    private readonly cardsService;
    constructor(cardsService: CardsService);
    addCard(req: any, dto: AddCardDto): Promise<{
        cardId: string;
        maskedPan: string;
        token: string;
    }>;
}
