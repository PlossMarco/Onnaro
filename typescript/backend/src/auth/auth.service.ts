import { Injectable, BadRequestException, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcrypt';
import * as crypto from 'crypto';
import { User } from '../entities/user.entity';
import { PasswordRules } from '../rules/password.rules';
import { TicketRules } from '../rules/ticket.rules';
import { AuditService } from '../audit/audit.service';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private usersRepository: Repository<User>,
    private jwtService: JwtService,
    private auditService: AuditService,
  ) {}

  /**
   * Register new user
   */
  async register(
    name: string,
    email: string,
    password: string,
    referralCode?: string,
  ): Promise<{ user: User; accessToken: string }> {
    // Validate password
    const passwordError = PasswordRules.validate(password);
    if (passwordError) {
      await this.auditService.logEvent(
        'REGISTER',
        null,
        `failed - ${passwordError}`,
      );
      throw new BadRequestException(passwordError);
    }

    // Check for duplicates
    const existingUser = await this.usersRepository.findOne({
      where: [{ name }, { email }],
    });
    if (existingUser) {
      await this.auditService.logEvent(
        'REGISTER',
        null,
        `failed - duplicate username or email: ${email}`,
      );
      throw new BadRequestException('Username or email already exists');
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user
    const user = this.usersRepository.create({
      name,
      email,
      password: hashedPassword,
      tickets: 0, // No bonus on registration, must login first
      active: true,
    });

    const savedUser = await this.usersRepository.save(user);

    // Handle referral signup if code provided
    // TODO: Call ReferralsService.handleReferralSignup(referralCode, savedUser.id)
    // (avoid circular dependency by doing this in controller or separate flow)

    // Log success
    await this.auditService.logEvent('REGISTER', savedUser.id, `success - email: ${email}`);

    // Generate JWT
    const accessToken = this.jwtService.sign({ sub: savedUser.id, email: savedUser.email });

    return { user: savedUser, accessToken };
  }

  /**
   * Login by username or email
   */
  async login(
    nameOrEmail: string,
    password: string,
  ): Promise<{ user: User; accessToken: string }> {
    // Find user
    const user = await this.usersRepository.findOne({
      where: [{ name: nameOrEmail }, { email: nameOrEmail }],
    });

    if (!user) {
      await this.auditService.logEvent(
        'LOGIN',
        null,
        `failed - user not found: ${nameOrEmail}`,
      );
      throw new UnauthorizedException('Invalid credentials');
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      await this.auditService.logEvent('LOGIN', user.id, 'failed - wrong password');
      throw new UnauthorizedException('Invalid credentials');
    }

    // Award login bonus
    const bonusTickets = TicketRules.awardLoginBonus(user);
    user.tickets += bonusTickets;

    // Save updated user
    await this.usersRepository.save(user);

    // Log login
    await this.auditService.logEvent('LOGIN', user.id, 'success');

    if (bonusTickets > 0) {
      await this.auditService.logEvent(
        'LOGIN_BONUS',
        user.id,
        bonusTickets === 2
          ? `7-day streak! awarded 2 bonus tickets`
          : `daily login bonus: 1 ticket (streak: ${user.consecutiveLoginDays}/7)`,
      );
    }

    // Generate JWT
    const accessToken = this.jwtService.sign({ sub: user.id, email: user.email });

    return { user, accessToken };
  }

  /**
   * Generate password reset code
   */
  async generateResetCode(email: string): Promise<string> {
    const user = await this.usersRepository.findOne({ where: { email } });

    if (!user) {
      throw new BadRequestException('Email not found');
    }

    // Generate 32-character cryptographically secure token
    const code = crypto.randomBytes(24).toString('base64').replace(/[/+=]/g, '').substring(0, 32);

    // Hash code with bcrypt (store hash, not plaintext)
    const hashedCode = await bcrypt.hash(code, 10);

    // Set expiry to 1 hour from now
    const expiry = new Date();
    expiry.setHours(expiry.getHours() + 1);

    // Save to user
    user.resetCode = hashedCode;
    user.resetCodeExpiry = expiry;
    await this.usersRepository.save(user);

    // Return plain code (for email)
    return code;
  }

  /**
   * Validate reset code
   */
  async validateResetCode(email: string, code: string): Promise<boolean> {
    const user = await this.usersRepository.findOne({ where: { email } });

    if (!user || !user.resetCode) {
      return false;
    }

    // Check expiry
    if (user.resetCodeExpiry && user.resetCodeExpiry < new Date()) {
      return false;
    }

    // Verify code against hash
    const isValid = await bcrypt.compare(code, user.resetCode);
    return isValid;
  }

  /**
   * Reset password with valid code
   */
  async resetPassword(email: string, code: string, newPassword: string): Promise<void> {
    const isValid = await this.validateResetCode(email, code);
    if (!isValid) {
      await this.auditService.logEvent('PASSWORD_RESET', null, `failed - invalid reset code: ${email}`);
      throw new BadRequestException('Invalid or expired reset code');
    }

    // Validate new password
    const passwordError = PasswordRules.validate(newPassword);
    if (passwordError) {
      throw new BadRequestException(passwordError);
    }

    // Hash new password
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // Update user
    const user = await this.usersRepository.findOne({ where: { email } });
    if (!user) {
      throw new BadRequestException('User not found');
    }

    user.password = hashedPassword;
    user.resetCode = null; // One-time use!
    user.resetCodeExpiry = null;
    await this.usersRepository.save(user);

    // Log success
    await this.auditService.logEvent('PASSWORD_RESET', user.id, 'success');
  }
}
