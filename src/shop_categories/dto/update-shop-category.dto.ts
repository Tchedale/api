import { IsString, IsOptional } from 'class-validator';

export class UpdateShopCategoryDto {
  @IsString()
  @IsOptional()
  name?: string;
}
