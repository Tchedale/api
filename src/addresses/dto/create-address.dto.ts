import { IsString, IsBoolean, IsOptional } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateAddressDto {
  @ApiProperty({ example: '123 Rue de la Paix' })
  @IsString()
  address: string;

  @ApiProperty({ example: 'Paris' })
  @IsString()
  city: string;

  @ApiProperty({ example: 'France' })
  @IsString()
  country: string;

  @ApiProperty({ example: '75001' })
  @IsString()
  zipCode: string;

  @ApiPropertyOptional({ example: false, description: 'Adresse par défaut' })
  @IsBoolean()
  @IsOptional()
  isDefault?: boolean;
}
