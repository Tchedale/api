import { IsNumber, IsDecimal, IsOptional } from 'class-validator';
import { Type } from 'class-transformer';

export class UpdateOrderItemDto {
  @IsNumber()
  @Type(() => Number)
  @IsOptional()
  quantity?: number;

  @IsDecimal({ decimal_digits: '2' })
  @Type(() => Number)
  @IsOptional()
  price?: number;
}
