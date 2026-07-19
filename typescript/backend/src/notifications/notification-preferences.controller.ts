import { Controller, Get, Patch, Body, UseGuards, Req } from '@nestjs/common';
import { NotificationPreferencesService } from './notification-preferences.service';
import { JwtGuard } from '../auth/jwt.guard';
import { NotificationPreference } from '../entities/notification-preference.entity';

@Controller('api/notifications/preferences')
@UseGuards(JwtGuard)
export class NotificationPreferencesController {
  constructor(private prefsService: NotificationPreferencesService) {}

  @Get()
  async getPreferences(@Req() req: any): Promise<NotificationPreference> {
    return this.prefsService.getPreferences(req.user.id);
  }

  @Patch()
  async updatePreferences(
    @Req() req: any,
    @Body() updates: Partial<NotificationPreference>,
  ): Promise<NotificationPreference> {
    return this.prefsService.updatePreferences(req.user.id, updates);
  }
}
