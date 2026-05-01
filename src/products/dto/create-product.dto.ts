import {
  IsNumber,
  IsString,
  IsOptional,
  IsBoolean,
  IsArray,
  IsUrl,
  Min,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateProductDto {
  @ApiProperty({ example: 1, description: 'ID de la boutique' })
  @IsNumber()
  @Type(() => Number)
  shopId: number;

  @ApiProperty({ example: 'Smartphone Samsung Galaxy' })
  @IsString()
  name: string;

  @ApiPropertyOptional({ example: 'Excellent smartphone avec écran AMOLED' })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({ example: 299.99, description: 'Prix unitaire' })
  @IsNumber()
  @Type(() => Number)
  price: number;

  @ApiProperty({ example: 50, description: 'Quantité en stock' })
  @IsNumber()
  @Min(0)
  @Type(() => Number)
  stock: number;

  @ApiPropertyOptional({ example: 1, description: 'ID de la catégorie' })
  @IsNumber()
  @IsOptional()
  @Type(() => Number)
  categoryId?: number;

  @ApiPropertyOptional({ example: 2, description: 'ID de la catégorie boutique' })
  @IsNumber()
  @IsOptional()
  @Type(() => Number)
  shopCategoryId?: number;

  @ApiPropertyOptional({ example: true, description: 'Produit visible' })
  @IsBoolean()
  @IsOptional()
  @Type(() => Boolean)
  isActive?: boolean;

  @ApiPropertyOptional({ example: ['https://example.com/img.jpg'], type: [String] })
  @IsArray()
  @IsUrl({}, { each: true })
  @IsOptional()
  images?: string[];
}
