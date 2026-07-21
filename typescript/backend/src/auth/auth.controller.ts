import { Controller, Post, Body, BadRequestException, Req, Get, Query } from '@nestjs/common';
import { Request } from 'express';
import { AuthService } from './auth.service';
import { RegisterDto, LoginDto, ResetCodeDto, ResetPasswordDto } from './dto/auth.dto';
import { AntiBotService } from '../common/services/anti-bot.service';
import { EmailVerificationService } from '../common/services/email-verification.service';
import { EmailService } from '../common/services/email.service';

@Controller('api/auth')
export class AuthController {
  constructor(
    private authService: AuthService,
    private antiBotService: AntiBotService,
    private emailVerificationService: EmailVerificationService,
    private emailService: EmailService,
  ) {}

  @Post('register')
  async register(@Body() body: RegisterDto, @Req() req: Request) {
    if (!body.name || !body.email || !body.password) {
      throw new BadRequestException('Missing required fields');
    }

    // Extract client IP
    const ipAddress =
      (req.headers['x-forwarded-for'] as string)?.split(',')[0] ||
      (req.socket.remoteAddress as string) ||
      'unknown';

    // Perform bot checks
    const botCheckResult = await this.antiBotService.performBotCheckBeforeRegistration({
      email: body.email,
      name: body.name,
      password: body.password,
      ipAddress,
      recaptchaToken: body.recaptchaToken,
    });

    if (!botCheckResult.passed) {
      throw new BadRequestException(botCheckResult.reason || 'Registration blocked: suspicious activity');
    }

    // Register user
    const result = await this.authService.register(body.name, body.email, body.password, body.referralCode);

    // Send verification email
    const { token: verificationToken } = this.emailVerificationService.createVerificationToken(body.email);
    await this.emailService.sendVerificationEmail(body.email, verificationToken);

    return {
      user: result.user,
      accessToken: result.accessToken,
      message: 'Registration successful. Please verify your email.',
    };
  }

  @Post('login')
  async login(@Body() body: LoginDto) {
    if (!body.nameOrEmail || !body.password) {
      throw new BadRequestException('Missing credentials');
    }
    return this.authService.login(body.nameOrEmail, body.password);
  }

  @Post('reset-code')
  async generateResetCode(@Body() body: ResetCodeDto) {
    if (!body.email) {
      throw new BadRequestException('Email is required');
    }
    const code = await this.authService.generateResetCode(body.email);

    // Send password reset email
    await this.emailService.sendPasswordResetEmail(body.email, code);

    return { message: 'Password reset link sent to your email' };
  }

  @Post('reset-password')
  async resetPassword(@Body() body: ResetPasswordDto) {
    if (!body.email || !body.code || !body.newPassword) {
      throw new BadRequestException('Missing required fields');
    }
    await this.authService.resetPassword(body.email, body.code, body.newPassword);
    return { message: 'Password reset successfully' };
  }

  @Get('verify-email')
  async verifyEmail(@Query('token') token: string) {
    if (!token) {
      throw new BadRequestException('Verification token is required');
    }

    const result = this.emailVerificationService.verifyToken(token);
    if (!result.valid) {
      throw new BadRequestException(result.reason || 'Email verification failed');
    }

    return { message: 'Email verified successfully' };
  }
}
