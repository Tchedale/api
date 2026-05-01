import { IsNumber, IsDecimal } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

export class CreateOrderItemDto {
  @ApiProperty({ example: 1, description: 'ID de la commande' })
  @IsNumber()
  @Type(() => Number)
  orderId: number;

  @ApiProperty({ example: 1, description: 'ID du produit' })
  @IsNumber()
  @Type(() => Number)
  productId: number;

  @ApiProperty({ example: 2, description: 'Quantité commandée' })
  @IsNumber()
  @Type(() => Number)
  quantity: number;

  @ApiProperty({ example: 29.99, description: 'Prix unitaire' })
  @IsDecimal({ decimal_digits: '2' })
  @Type(() => Number)
  price: number;
}
