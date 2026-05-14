import { IsString, IsNumber, IsNotEmpty, IsUUID, Min, Length } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class ProcessPaymentDto {
  @ApiProperty({ example: '550e8400-e29b-41d4-a716-446655440000', description: 'The secure card token' })
  @IsUUID()
  @IsNotEmpty()
  cardToken: string;

  @ApiProperty({ example: 99.99, description: 'Amount to charge' })
  @IsNumber()
  @Min(0.01)
  amount: number;

  @ApiProperty({ example: 'USD', description: 'Currency code' })
  @IsString()
  @Length(3, 3)
  currency: string;
}
