import { IsEmail, IsNotEmpty, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class ForgotPasswordDto {
  @ApiProperty({ example: 'user@example.com', description: 'User email' })
  @IsEmail({}, { message: 'Email must be valid' })
  @IsNotEmpty()
  email: string;
}

export class ResetPasswordDto {
  @ApiProperty({ example: 'token_abc123', description: 'Reset token' })
  @IsNotEmpty()
  token: string;

  @ApiProperty({ example: 'NewPassword123!', description: 'New password' })
  @MinLength(8, { message: 'Password must be at least 8 characters' })
  @IsNotEmpty()
  newPassword: string;
}

export class VerifyEmailDto {
  @ApiProperty({ example: 'token_abc123', description: 'Verification token' })
  @IsNotEmpty()
  token: string;
}

export class ChangePasswordDto {
  @ApiProperty({
    example: 'CurrentPassword123!',
    description: 'Current password',
  })
  @IsNotEmpty()
  currentPassword: string;

  @ApiProperty({ example: 'NewPassword456!', description: 'New password' })
  @MinLength(8, { message: 'Password must be at least 8 characters' })
  @IsNotEmpty()
  newPassword: string;

  @ApiProperty({
    example: 'NewPassword456!',
    description: 'Confirm new password',
  })
  @IsNotEmpty()
  confirmPassword: string;
}

export class AuthResponseDto {
  @ApiProperty()
  access_token: string;

  @ApiProperty()
  refresh_token?: string;

  @ApiProperty()
  user: {
    id: number;
    email: string;
    role: string;
  };
}
