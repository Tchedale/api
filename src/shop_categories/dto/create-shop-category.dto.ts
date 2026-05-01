import { IsNumber, IsString } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

export class CreateShopCategoryDto {
  @ApiProperty({ example: 1, description: 'ID de la boutique' })
  @IsNumber()
  @Type(() => Number)
  shopId: number;

  @ApiProperty({ example: 'Vêtements' })
  @IsString()
  name: string;
}
