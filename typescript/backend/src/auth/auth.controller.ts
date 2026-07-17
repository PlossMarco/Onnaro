import { Controller, Post, Body, BadRequestException } from '@nestjs/common';
import { AuthService } from './auth.service';

class RegisterDto {
  name: string;
  email: string;
  password: string;
}

class LoginDto {
  nameOrEmail: string;
  password: string;
}

class ResetCodeDto {
  email: string;
}

class ResetPasswordDto {
  email: string;
  code: string;
  newPassword: string;
}

@Controller('api/auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Post('register')
  async register(@Body() body: RegisterDto) {
    if (!body.name || !body.email || !body.password) {
      throw new BadRequestException('Missing required fields');
    }
    return this.authService.register(body.name, body.email, body.password);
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
    return { code }; // In production: send via email
  }

  @Post('reset-password')
  async resetPassword(@Body() body: ResetPasswordDto) {
    if (!body.email || !body.code || !body.newPassword) {
      throw new BadRequestException('Missing required fields');
    }
    await this.authService.resetPassword(body.email, body.code, body.newPassword);
    return { message: 'Password reset successfully' };
  }
}
