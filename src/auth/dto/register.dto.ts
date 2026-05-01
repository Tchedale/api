import { IsEmail, IsString, MinLength } from 'class-validator';
import { UserRole } from '../../users/entities/user.entity';

export class AuthRegisterDto {
  @IsEmail()
  email: string;

  @IsString()
  @MinLength(6)
  password: string;

  @IsString()
  role: UserRole;
}
