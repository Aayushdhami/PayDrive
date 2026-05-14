import { Module, forwardRef } from '@nestjs/common';
import { PaymentsService } from './payments.service';
import { PaymentsController } from './payments.controller';
import { CardsModule } from '../cards/cards.module';
import { MockBankModule } from '../mock-bank/mock-bank.module';
import { RetryEngineModule } from '../retry-engine/retry-engine.module';

@Module({
  imports: [
    CardsModule, 
    MockBankModule, 
    forwardRef(() => RetryEngineModule)
  ],
  providers: [PaymentsService],
  controllers: [PaymentsController],
  exports: [PaymentsService],
})
export class PaymentsModule {}


