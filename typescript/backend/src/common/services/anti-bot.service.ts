import { Injectable, Logger, BadRequestException } from '@nestjs/common';
import axios from 'axios';

@Injectable()
export class AntiBotService {
  private readonly logger = new Logger(AntiBotService.name);
  private readonly recaptchaSecret = process.env.RECAPTCHA_SECRET_KEY;
  private readonly recaptchaMinScore = parseFloat(process.env.RECAPTCHA_MIN_SCORE || '0.5');

  // Disposable email domains (common throwaway services)
  private readonly disposableDomains = new Set([
    'tempmail.com',
    '10minutemail.com',
    'guerrillamail.com',
    'mailinator.com',
    'temp-mail.org',
    'throwaway.email',
    'trashmail.com',
    'yopmail.com',
    'fakeinbox.com',
    'tempmail.net',
    'maildrop.cc',
    'sharklasers.com',
  ]);

  // Rate limiting: track registrations per IP
  private registrationsByIp = new Map<string, { count: number; resetTime: number }>();
  private readonly MAX_REGISTRATIONS_PER_IP_PER_DAY = 5;

  constructor() {}

  /**
   * Verify reCAPTCHA v3 token
   */
  async verifyRecaptcha(token: string, action: string): Promise<boolean> {
    if (!this.recaptchaSecret) {
      this.logger.warn('reCAPTCHA secret not configured, skipping verification');
      return true; // Allow if not configured
    }

    try {
      const response = await axios.post(
        'https://www.google.com/recaptcha/api/siteverify',
        null,
        {
          params: {
            secret: this.recaptchaSecret,
            response: token,
          },
        },
      );

      const { success, score, action: responseAction } = response.data;

      if (!success) {
        this.logger.warn(`reCAPTCHA verification failed for action ${action}`);
        return false;
      }

      if (responseAction !== action) {
        this.logger.warn(`reCAPTCHA action mismatch: expected ${action}, got ${responseAction}`);
        return false;
      }

      if (score < this.recaptchaMinScore) {
        this.logger.warn(
          `reCAPTCHA score ${score} below threshold ${this.recaptchaMinScore}`,
        );
        return false;
      }

      return true;
    } catch (error) {
      this.logger.error('reCAPTCHA verification error:', error);
      return false;
    }
  }

  /**
   * Check if email is from disposable email service
   */
  isDisposableEmail(email: string): boolean {
    const domain = email.split('@')[1]?.toLowerCase();
    return this.disposableDomains.has(domain);
  }

  /**
   * Check rate limit for registration (max 5 per IP per day)
   */
  checkRegistrationRateLimit(ipAddress: string): boolean {
    const now = Date.now();
    const record = this.registrationsByIp.get(ipAddress);

    if (!record || now > record.resetTime) {
      // Reset or create new record
      this.registrationsByIp.set(ipAddress, {
        count: 1,
        resetTime: now + 24 * 60 * 60 * 1000, // 24 hours
      });
      return true;
    }

    if (record.count >= this.MAX_REGISTRATIONS_PER_IP_PER_DAY) {
      this.logger.warn(
        `Rate limit exceeded for IP ${ipAddress}: ${record.count} registrations in 24h`,
      );
      return false;
    }

    record.count++;
    return true;
  }

  /**
   * Detect suspicious patterns
   */
  detectSuspiciousPattern(input: {
    email: string;
    name: string;
    password: string;
  }): string | null {
    // Name contains email (common bot pattern)
    if (input.name.toLowerCase().includes(input.email.split('@')[0])) {
      return 'Suspicious pattern detected';
    }

    // Name is too generic (common bot names)
    const genericNames = /^(user|test|admin|root|bot|system)/i;
    if (genericNames.test(input.name)) {
      return 'Please choose a more unique name';
    }

    // Name has suspicious characters
    if (!/^[a-zA-Z0-9_-]{2,50}$/.test(input.name)) {
      return 'Name contains invalid characters';
    }

    return null;
  }

  /**
   * Perform comprehensive bot check before registration
   */
  async performBotCheckBeforeRegistration(input: {
    email: string;
    name: string;
    password: string;
    ipAddress: string;
    recaptchaToken?: string;
  }): Promise<{ passed: boolean; reason?: string }> {
    // 1. Check disposable email
    if (this.isDisposableEmail(input.email)) {
      return { passed: false, reason: 'Disposable email addresses are not allowed' };
    }

    // 2. Check rate limit
    if (!this.checkRegistrationRateLimit(input.ipAddress)) {
      return {
        passed: false,
        reason: 'Too many registrations from this IP. Please try again tomorrow.',
      };
    }

    // 3. Check suspicious patterns
    const suspiciousPattern = this.detectSuspiciousPattern({
      email: input.email,
      name: input.name,
      password: input.password,
    });
    if (suspiciousPattern) {
      return { passed: false, reason: suspiciousPattern };
    }

    // 4. Verify reCAPTCHA
    if (input.recaptchaToken) {
      const recaptchaValid = await this.verifyRecaptcha(input.recaptchaToken, 'register');
      if (!recaptchaValid) {
        return { passed: false, reason: 'reCAPTCHA verification failed' };
      }
    }

    return { passed: true };
  }

  /**
   * Clean up old rate limit records (run periodically)
   */
  cleanupRateLimits(): void {
    const now = Date.now();
    for (const [ip, record] of this.registrationsByIp.entries()) {
      if (now > record.resetTime) {
        this.registrationsByIp.delete(ip);
      }
    }
    this.logger.debug(`Cleaned up rate limit records: ${this.registrationsByIp.size} active IPs`);
  }
}
