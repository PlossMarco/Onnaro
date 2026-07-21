import { Injectable, Logger } from '@nestjs/common';
import * as crypto from 'crypto';

export interface EmailVerificationToken {
  token: string; // Hash of the actual token
  expiresAt: Date;
  verified: boolean;
  attempts: number;
}

@Injectable()
export class EmailVerificationService {
  private readonly logger = new Logger(EmailVerificationService.name);

  // In-memory store (replace with DB for production)
  private verificationTokens = new Map<string, EmailVerificationToken>();
  private readonly TOKEN_EXPIRY_MINUTES = 24 * 60; // 24 hours
  private readonly MAX_VERIFY_ATTEMPTS = 5;

  /**
   * Generate email verification token
   */
  generateVerificationToken(): string {
    return crypto.randomBytes(32).toString('hex');
  }

  /**
   * Hash token (never store raw tokens)
   */
  private hashToken(token: string): string {
    return crypto.createHash('sha256').update(token).digest('hex');
  }

  /**
   * Create verification token for email
   */
  createVerificationToken(email: string): { token: string; expiryDate: Date } {
    const token = this.generateVerificationToken();
    const hashedToken = this.hashToken(token);
    const expiryDate = new Date(Date.now() + this.TOKEN_EXPIRY_MINUTES * 60 * 1000);

    this.verificationTokens.set(hashedToken, {
      token: hashedToken,
      expiresAt: expiryDate,
      verified: false,
      attempts: 0,
    });

    this.logger.debug(`Created verification token for ${email}, expires at ${expiryDate}`);

    return { token, expiryDate };
  }

  /**
   * Verify email token
   */
  verifyToken(token: string): { valid: boolean; reason?: string } {
    const hashedToken = this.hashToken(token);
    const record = this.verificationTokens.get(hashedToken);

    if (!record) {
      return { valid: false, reason: 'Invalid or expired verification token' };
    }

    if (record.verified) {
      return { valid: false, reason: 'Token already used' };
    }

    if (new Date() > record.expiresAt) {
      this.verificationTokens.delete(hashedToken);
      return { valid: false, reason: 'Verification token expired' };
    }

    record.attempts++;
    if (record.attempts > this.MAX_VERIFY_ATTEMPTS) {
      this.verificationTokens.delete(hashedToken);
      return { valid: false, reason: 'Too many verification attempts' };
    }

    // Mark as verified
    record.verified = true;
    this.logger.debug(`Token verified successfully after ${record.attempts} attempt(s)`);

    return { valid: true };
  }

  /**
   * Check if email is verified
   */
  isEmailVerified(email: string): boolean {
    // TODO: Check against user database when DB verification is added
    // For now, assume all are verified (placeholder)
    return true;
  }

  /**
   * Clean up expired tokens (run periodically)
   */
  cleanupExpiredTokens(): void {
    const now = new Date();
    let cleaned = 0;

    for (const [key, record] of this.verificationTokens.entries()) {
      if (now > record.expiresAt) {
        this.verificationTokens.delete(key);
        cleaned++;
      }
    }

    if (cleaned > 0) {
      this.logger.debug(`Cleaned up ${cleaned} expired verification tokens`);
    }
  }
}
