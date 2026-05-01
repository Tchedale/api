import { IsString, IsNumber, IsOptional } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateCategoryDto {
  @ApiProperty({ example: 'Électronique' })
  @IsString()
  name: string;

  @ApiPropertyOptional({ example: 1, description: 'ID de la catégorie parente' })
  @IsNumber()
  @Type(() => Number)
  @IsOptional()
  parentId?: number;
}
