import { Controller, Get, Param, UseGuards, Request } from '@nestjs/common';
import { TransactionsService } from './transactions.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';

@ApiTags('Transactions')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('transactions')
export class TransactionsController {
  constructor(private readonly transactionsService: TransactionsService) {}

  @Get()
  @ApiOperation({ summary: 'Get all transactions for the authenticated user' })
  async getMyTransactions(@Request() req: any) {
    return this.transactionsService.getUserTransactions(req.user.id);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get details for a specific transaction' })
  async getTransaction(@Request() req: any, @Param('id') id: string) {
    return this.transactionsService.getTransactionById(id, req.user.id);
  }
}

