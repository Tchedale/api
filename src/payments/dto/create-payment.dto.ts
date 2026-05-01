import { IsNumber, IsString, IsOptional, IsDate } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreatePaymentDto {
  @ApiProperty({ example: 1, description: 'ID de la commande' })
  @IsNumber()
  @Type(() => Number)
  orderId: number;

  @ApiProperty({ example: 'ORANGE_MONEY', description: 'Méthode de paiement' })
  @IsString()
  method: string;

  @ApiPropertyOptional({ example: 'PENDING', enum: ['PENDING', 'PAID', 'FAILED', 'REFUNDED'] })
  @IsString()
  @IsOptional()
  status?: string;

  @ApiPropertyOptional({ example: '2026-01-15T10:30:00.000Z' })
  @IsDate()
  @Type(() => Date)
  @IsOptional()
  paidAt?: Date;
}
