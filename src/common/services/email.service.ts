import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { ConfigService } from '@nestjs/config';
import { createHash, randomBytes } from 'node:crypto';
import * as nodemailer from 'nodemailer';

export interface EmailVerificationToken {
  token: string;
  expiresAt: Date;
  verified: boolean;
}

export interface PasswordResetToken {
  token: string;
  expiresAt: Date;
  used: boolean;
}

@Injectable()
export class EmailService {
  private readonly logger = new Logger('EmailService');
  private readonly transporter: nodemailer.Transporter;

  constructor(
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,
    private readonly configService: ConfigService,
  ) {
    // Configure nodemailer
    this.transporter = nodemailer.createTransport({
      host: this.configService.get('SMTP_HOST') || 'localhost',
      port: this.configService.get('SMTP_PORT') || 1025,
      secure: this.configService.get('SMTP_SECURE') === 'true',
      auth: this.configService.get('SMTP_USER')
        ? {
            user: this.configService.get('SMTP_USER'),
            pass: this.configService.get('SMTP_PASS'),
          }
        : undefined,
    });
  }

  /**
   * Send verification email
   */
  async sendVerificationEmail(email: string, token: string) {
    const verificationUrl = `${this.configService.get('APP_URL')}/auth/verify-email?token=${token}`;

    const mailOptions = {
      from: this.configService.get('MAIL_FROM') || 'noreply@tchedale.com',
      to: email,
      subject: "Vérification d'email - Tchedale",
      html: `
        <h2>Bienvenue sur Tchedale!</h2>
        <p>Cliquez sur le lien ci-dessous pour vérifier votre adresse email:</p>
        <a href="${verificationUrl}">Vérifier mon email</a>
        <p>Le lien expire dans 24 heures.</p>
        <hr>
        <p>Si vous n'avez pas créé ce compte, ignorez cet email.</p>
      `,
    };

    try {
      await this.transporter.sendMail(mailOptions);
      this.logger.log(`Verification email sent to ${email}`);
    } catch (error) {
      this.logger.error(`Failed to send verification email to ${email}`, error);
      throw error;
    }
  }

  /**
   * Send password reset email
   */
  async sendPasswordResetEmail(email: string, token: string) {
    const resetUrl = `${this.configService.get('APP_URL')}/auth/reset-password?token=${token}`;

    const mailOptions = {
      from: this.configService.get('MAIL_FROM') || 'noreply@tchedale.com',
      to: email,
      subject: 'Réinitialisation du mot de passe - Tchedale',
      html: `
        <h2>Demande de réinitialisation du mot de passe</h2>
        <p>Cliquez sur le lien ci-dessous pour réinitialiser votre mot de passe:</p>
        <a href="${resetUrl}">Réinitialiser mon mot de passe</a>
        <p>Le lien expire dans 1 heure.</p>
        <hr>
        <p>Si vous n'avez pas demandé cette réinitialisation, ignorez cet email.</p>
      `,
    };

    try {
      await this.transporter.sendMail(mailOptions);
      this.logger.log(`Password reset email sent to ${email}`);
    } catch (error) {
      this.logger.error(
        `Failed to send password reset email to ${email}`,
        error,
      );
      throw error;
    }
  }

  /**
   * Generate verification token
   */
  generateVerificationToken(): string {
    return randomBytes(32).toString('hex');
  }

  /**
   * Generate password reset token
   */
  generateResetToken(): string {
    return randomBytes(32).toString('hex');
  }

  /**
   * Hash token for safe storage
   */
  hashToken(token: string): string {
    return createHash('sha256').update(token).digest('hex');
  }
}
