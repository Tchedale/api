import { IsEmail, IsOptional } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateProfileDto {
  @ApiPropertyOptional({ example: 'nouveau@example.com' })
  @IsEmail()
  @IsOptional()
  email?: string;
}
