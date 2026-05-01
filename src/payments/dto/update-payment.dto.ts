import { IsString, IsOptional, IsDate } from 'class-validator';
import { Type } from 'class-transformer';

export class UpdatePaymentDto {
  @IsString()
  @IsOptional()
  status?: string;

  @IsString()
  @IsOptional()
  method?: string;

  @IsDate()
  @Type(() => Date)
  @IsOptional()
  paidAt?: Date;
}
