import { Controller, Post, Body, UseGuards, Request, UseInterceptors } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { PaymentsService } from './payments.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { IdempotencyGuard } from '../../common/guards/idempotency.guard';
import { IdempotencyInterceptor } from '../../common/interceptors/idempotency.interceptor';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiHeader } from '@nestjs/swagger';
import { ProcessPaymentDto } from './dto/process-payment.dto';

@ApiTags('Payments')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('payments')
export class PaymentsController {
  constructor(private readonly paymentsService: PaymentsService) {}

  @Throttle({ default: { limit: 10, ttl: 60000 } })
  @Post('process')

  @ApiOperation({ summary: 'Process a payment using a card token' })
  @ApiHeader({ name: 'idempotency-key', required: false, description: 'Unique key to prevent duplicate charges' })
  @UseGuards(IdempotencyGuard)
  @UseInterceptors(IdempotencyInterceptor)
  async processPayment(@Request() req: any, @Body() dto: ProcessPaymentDto) {
    const idempotencyKey = req.header('idempotency-key');

    return this.paymentsService.processPayment(req.user.id, {
      ...dto,
      idempotencyKey,
    });
  }
}
