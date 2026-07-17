import { Controller, Get, Patch, Post, Body, UseGuards, Request } from '@nestjs/common';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from '../entities/user.entity';
import { JwtGuard } from '../auth/jwt.guard';
import { TicketRules } from '../rules/ticket.rules';
import { PasswordRules } from '../rules/password.rules';
import { AuditService } from '../audit/audit.service';
import * as bcrypt from 'bcrypt';

class UpdateProfileDto {
  email?: string;
  name?: string;
}

class ChangePasswordDto {
  oldPassword: string;
  newPassword: string;
}

@Controller('api/users')
@UseGuards(JwtGuard)
export class UsersController {
  constructor(
    @InjectRepository(User)
    private usersRepository: Repository<User>,
    private auditService: AuditService,
  ) {}

  @Get('me')
  async getMe(@Request() req: any) {
    return this.usersRepository.findOne({ where: { id: req.user.sub } });
  }

  @Patch('me')
  async updateProfile(@Request() req: any, @Body() body: UpdateProfileDto) {
    const userId = req.user.sub;
    const user = await this.usersRepository.findOne({ where: { id: userId } });

    if (!user) {
      throw new Error('User not found');
    }

    if (body.email) {
      user.email = body.email;
    }
    if (body.name) {
      user.name = body.name;
    }

    return this.usersRepository.save(user);
  }

  @Post('change-password')
  async changePassword(@Request() req: any, @Body() body: ChangePasswordDto) {
    const userId = req.user.sub;
    const user = await this.usersRepository.findOne({ where: { id: userId } });

    if (!user) {
      throw new Error('User not found');
    }

    // Verify old password
    const isValid = await bcrypt.compare(body.oldPassword, user.password);
    if (!isValid) {
      await this.auditService.logEvent(
        'PASSWORD_CHANGE',
        userId,
        'failed - wrong password',
      );
      throw new Error('Wrong password');
    }

    // Validate new password
    const error = PasswordRules.validate(body.newPassword);
    if (error) {
      throw new Error(error);
    }

    // Hash and save
    user.password = await bcrypt.hash(body.newPassword, 10);
    await this.usersRepository.save(user);

    // Log
    await this.auditService.logEvent(
      'PASSWORD_CHANGE',
      userId,
      'success',
    );

    return { message: 'Password changed successfully' };
  }

  @Post('ticket')
  async addTicket(@Request() req: any) {
    const userId = req.user.sub;
    let user = await this.usersRepository.findOne({ where: { id: userId } });

    if (!user) {
      throw new Error('User not found');
    }

    // Award video tickets
    const ticketsToAdd = TicketRules.awardVideoTickets(user);
    user.tickets += ticketsToAdd;

    await this.usersRepository.save(user);

    // Log
    await this.auditService.logEvent(
      'TICKET_ADD',
      userId,
      `success - amount: ${ticketsToAdd}`,
    );

    return user;
  }
}
