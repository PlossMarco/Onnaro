import { Injectable, Logger } from '@nestjs/common';
import * as nodemailer from 'nodemailer';

export interface EmailOptions {
  to: string;
  subject: string;
  html: string;
  from?: string;
}

@Injectable()
export class EmailService {
  private readonly logger = new Logger(EmailService.name);
  private transporter: nodemailer.Transporter | null = null;
  private readonly isConfigured: boolean;

  constructor() {
    this.isConfigured = this.initializeTransporter();
  }

  /**
   * Initialize email transporter (SMTP or test mode)
   */
  private initializeTransporter(): boolean {
    // Check if SMTP is configured
    if (
      !process.env.SMTP_HOST ||
      !process.env.SMTP_PORT ||
      !process.env.SMTP_USER ||
      !process.env.SMTP_PASS
    ) {
      this.logger.warn('Email service not configured. Emails will be logged only.');
      return false;
    }

    try {
      this.transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: parseInt(process.env.SMTP_PORT || '587'),
        secure: process.env.SMTP_SECURE === 'true', // true for 465, false for other ports
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASS,
        },
      });

      this.logger.log(`Email service initialized with SMTP: ${process.env.SMTP_HOST}`);
      return true;
    } catch (error) {
      this.logger.error('Failed to initialize email transporter:', error);
      return false;
    }
  }

  /**
   * Send email
   */
  async sendEmail(options: EmailOptions): Promise<boolean> {
    try {
      if (!this.isConfigured) {
        this.logger.log(`[TEST MODE] Would send email to ${options.to}: ${options.subject}`);
        return true;
      }

      if (!this.transporter) {
        return false;
      }

      const info = await this.transporter.sendMail({
        from: options.from || process.env.SMTP_FROM || 'noreply@appglueckspot.de',
        to: options.to,
        subject: options.subject,
        html: options.html,
      });

      this.logger.log(`Email sent to ${options.to}: ${info.messageId}`);
      return true;
    } catch (error) {
      this.logger.error(`Failed to send email to ${options.to}:`, error);
      return false;
    }
  }

  /**
   * Send password reset email
   */
  async sendPasswordResetEmail(email: string, resetToken: string): Promise<boolean> {
    const resetUrl = `${process.env.FRONTEND_URL || 'http://localhost:5173'}/reset-password?token=${resetToken}`;

    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px;">
        <h2>Password Reset Request</h2>
        <p>We received a request to reset your password. Click the button below to proceed:</p>
        <div style="margin: 20px 0;">
          <a href="${resetUrl}" style="background-color: #6366f1; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; display: inline-block;">
            Reset Password
          </a>
        </div>
        <p style="color: #666; font-size: 12px;">Or copy this link: ${resetUrl}</p>
        <p style="color: #999; font-size: 12px;">This link expires in 24 hours.</p>
        <p style="color: #999; font-size: 12px;">If you didn't request this, ignore this email.</p>
      </div>
    `;

    return this.sendEmail({
      to: email,
      subject: 'Password Reset Request - AppGlückspot',
      html,
    });
  }

  /**
   * Send email verification email
   */
  async sendVerificationEmail(email: string, verificationToken: string): Promise<boolean> {
    const verifyUrl = `${process.env.FRONTEND_URL || 'http://localhost:5173'}/verify-email?token=${verificationToken}`;

    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px;">
        <h2>Verify Your Email Address</h2>
        <p>Welcome to AppGlückspot! Please verify your email to complete registration:</p>
        <div style="margin: 20px 0;">
          <a href="${verifyUrl}" style="background-color: #10b981; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; display: inline-block;">
            Verify Email
          </a>
        </div>
        <p style="color: #666; font-size: 12px;">Or copy this link: ${verifyUrl}</p>
        <p style="color: #999; font-size: 12px;">This link expires in 24 hours.</p>
        <p style="color: #999; font-size: 12px;">If you didn't create this account, ignore this email.</p>
      </div>
    `;

    return this.sendEmail({
      to: email,
      subject: 'Verify Your Email - AppGlückspot',
      html,
    });
  }

  /**
   * Send withdrawal confirmation email
   */
  async sendWithdrawalConfirmationEmail(
    email: string,
    amount: number,
    paymentMethod: string,
  ): Promise<boolean> {
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px;">
        <h2>Withdrawal Confirmed</h2>
        <p>Your withdrawal request has been approved and is being processed:</p>
        <div style="background-color: #f3f4f6; padding: 15px; border-radius: 5px; margin: 20px 0;">
          <p><strong>Amount:</strong> €${amount.toFixed(2)}</p>
          <p><strong>Payment Method:</strong> ${paymentMethod}</p>
          <p><strong>Status:</strong> Processing</p>
        </div>
        <p style="color: #666; font-size: 12px;">You will receive the funds in 1-3 business days.</p>
        <p style="color: #999; font-size: 12px;">Questions? Contact support.</p>
      </div>
    `;

    return this.sendEmail({
      to: email,
      subject: 'Withdrawal Confirmed - AppGlückspot',
      html,
    });
  }

  /**
   * Send referral reward email
   */
  async sendReferralRewardEmail(
    email: string,
    referrerName: string,
    ticketsEarned: number,
  ): Promise<boolean> {
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px;">
        <h2>🎉 Referral Reward Earned!</h2>
        <p>Great news! <strong>${referrerName}</strong> has completed the referral conditions and you both earned a reward:</p>
        <div style="background-color: #dbeafe; padding: 15px; border-radius: 5px; margin: 20px 0; border-left: 4px solid #3b82f6;">
          <p style="margin: 0;"><strong>+${ticketsEarned} Free Tickets</strong> added to your account!</p>
        </div>
        <p>Use your tickets to play the lottery and win big! 🍀</p>
        <p style="color: #999; font-size: 12px;">Questions? Check your profile for details.</p>
      </div>
    `;

    return this.sendEmail({
      to: email,
      subject: 'Referral Reward - AppGlückspot',
      html,
    });
  }
}
