import { Module, forwardRef } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import { RetryProcessor } from './retry.processor';
import { RetryService } from './retry.service';
import { ConfigService } from '@nestjs/config';
import { PaymentsModule } from '../payments/payments.module';

@Module({
  imports: [
    BullModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        connection: {
          host: configService.get('REDIS_HOST', 'localhost'),
          port: configService.get('REDIS_PORT', 6379),
        },
      }),
    }),
    BullModule.registerQueue({
      name: 'payment-retry',
    }),
    forwardRef(() => PaymentsModule),
  ],
  providers: [RetryService, RetryProcessor],
  exports: [RetryService],
})
export class RetryEngineModule {}

