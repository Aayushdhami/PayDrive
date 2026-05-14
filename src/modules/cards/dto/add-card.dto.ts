import { IsString, IsNotEmpty, IsInt, Min, Max, Length, Matches } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class AddCardDto {
  @ApiProperty({ example: '4111222233334444', description: 'Credit card number (PAN)' })
  @IsString()
  @IsNotEmpty()
  @Matches(/^\d{13,19}$/, { message: 'Card number must be 13-19 digits' })
  pan: string;

  @ApiProperty({ example: 12, description: 'Expiry month (1-12)' })
  @IsInt()
  @Min(1)
  @Max(12)
  expiryMonth: number;

  @ApiProperty({ example: 2030, description: 'Expiry year (YYYY)' })
  @IsInt()
  @Min(new Date().getFullYear())
  expiryYear: number;

  @ApiProperty({ example: 'John Doe', description: 'Name of the card holder' })
  @IsString()
  @IsNotEmpty()
  @Length(2, 100)
  cardHolderName: string;

  @ApiProperty({ example: '123', description: 'CVV (stored only temporarily for validation, not persisted)' })
  @IsString()
  @IsNotEmpty()
  @Matches(/^\d{3,4}$/, { message: 'CVV must be 3 or 4 digits' })
  cvv: string;
}
