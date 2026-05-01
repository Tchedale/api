import {
  Injectable,
  UnauthorizedException,
  BadRequestException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { randomBytes } from 'node:crypto';
import * as bcrypt from 'bcrypt';

import { User, UserRole } from '../users/entities/user.entity';
import { Client } from '../clients/entities/client.entity';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(Client)
    private readonly clientRepository: Repository<Client>,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  /* ================= REGISTER ================= */

  async register(email: string, password: string, role: UserRole) {
    const existingUser = await this.userRepository.findOne({
      where: { email },
    });

    if (existingUser) {
      throw new BadRequestException('Email already exists');
    }

    if (!Object.values(UserRole).includes(role)) {
      throw new BadRequestException('Invalid role');
    }

    const passwordHash = await bcrypt.hash(password, 10);

    // Générer un token de vérification email
    const emailVerificationToken = randomBytes(32).toString('hex');
    const emailVerificationTokenExpires = new Date();
    emailVerificationTokenExpires.setHours(emailVerificationTokenExpires.getHours() + 24);

    const user = this.userRepository.create({
      email,
      passwordHash,
      role,
      isActive: true,
      emailVerified: false,
      emailVerificationToken,
      emailVerificationTokenExpires,
    });

    await this.userRepository.save(user);

    // Auto-créer le profil client si role CLIENT
    if (role === UserRole.CLIENT) {
      const client = this.clientRepository.create({ user });
      await this.clientRepository.save(client);
    }

    const tokens = await this.generateTokens(user);

    return {
      ...tokens,
      emailVerificationToken, // En prod, envoyé uniquement par email
    };
  }

  /* ================= LOGIN ================= */

  async login(email: string, password: string) {
    const user = await this.userRepository.findOne({
      where: { email },
    });

    if (!user?.passwordHash) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);

    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    if (!user.isActive) {
      throw new UnauthorizedException('Account disabled');
    }

    return this.generateTokens(user);
  }
  /* ================= REFRESH ================= */

  async refreshToken(refreshToken: string) {
    try {
      const payload = this.jwtService.verify(refreshToken, {
        secret: this.configService.getOrThrow('JWT_REFRESH_SECRET'),
      });

      const user = await this.userRepository.findOne({
        where: { id: payload.sub },
      });

      if (!user?.refreshTokenHash) {
        throw new UnauthorizedException();
      }

      const isValid = await bcrypt.compare(refreshToken, user.refreshTokenHash);

      if (!isValid) {
        throw new UnauthorizedException();
      }

      return this.generateTokens(user);
    } catch {
      throw new UnauthorizedException('Invalid refresh token');
    }
  }

  /* ================= LOGOUT ================= */

  async logout(userId: number) {
    await this.userRepository.update(userId, {
      refreshTokenHash: null,
    });

    return { message: 'Logged out successfully' };
  }

  /* ================= TOKENS ================= */

  private async generateTokens(user: User) {
    const payload = {
      sub: user.id,
      email: user.email,
      role: user.role,
    };

    const accessToken = this.jwtService.sign(payload);

    const refreshToken = this.jwtService.sign(payload, {
      secret: this.configService.getOrThrow('JWT_REFRESH_SECRET'),
      expiresIn: this.configService.getOrThrow('JWT_REFRESH_EXPIRES_IN'),
    });

    const refreshTokenHash = await bcrypt.hash(refreshToken, 10);

    await this.userRepository.update(user.id, {
      refreshTokenHash,
    });

    return {
      access_token: accessToken,
      refresh_token: refreshToken,
    };
  }

  /* ================= PASSWORD RESET ================= */

  async forgotPassword(email: string) {
    const user = await this.userRepository.findOne({
      where: { email },
    });

    if (!user) {
      throw new BadRequestException('User not found');
    }

    // Generate reset token
    const resetToken =
      Math.random().toString(36).substring(2, 15) +
      Math.random().toString(36).substring(2, 15);
    const tokenExpires = new Date();
    tokenExpires.setHours(tokenExpires.getHours() + 1);

    user.passwordResetToken = resetToken;
    user.passwordResetTokenExpires = tokenExpires;
    await this.userRepository.save(user);

    return {
      message: 'Password reset email sent',
      resetToken, // In production, this should be sent via email only
    };
  }

  async resetPassword(token: string, newPassword: string) {
    const user = await this.userRepository.findOne({
      where: { passwordResetToken: token },
    });

    if (
      !user ||
      !user.passwordResetTokenExpires ||
      new Date() > user.passwordResetTokenExpires
    ) {
      throw new BadRequestException('Invalid or expired reset token');
    }

    user.passwordHash = await bcrypt.hash(newPassword, 10);
    user.passwordResetToken = null;
    user.passwordResetTokenExpires = null;
    await this.userRepository.save(user);

    return { message: 'Password reset successful' };
  }

  /* ================= EMAIL VERIFICATION ================= */

  async verifyEmail(token: string) {
    const user = await this.userRepository.findOne({
      where: { emailVerificationToken: token },
    });

    if (
      !user ||
      !user.emailVerificationTokenExpires ||
      new Date() > user.emailVerificationTokenExpires
    ) {
      throw new BadRequestException('Invalid or expired verification token');
    }

    user.emailVerified = true;
    user.emailVerificationToken = null;
    user.emailVerificationTokenExpires = null;
    await this.userRepository.save(user);

    return { message: 'Email verified successfully' };
  }

  /* ================= VALIDATION ================= */

  async validateUser(userId: number): Promise<User> {
    const user = await this.userRepository.findOne({
      where: { id: userId },
    });

    if (!user?.isActive) {
      throw new UnauthorizedException();
    }

    return user;
  }
}
