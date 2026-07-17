import { Controller, Get, UseGuards, Param } from '@nestjs/common';
import { AnalyticsService } from './analytics.service';
import { JwtGuard } from '../auth/jwt.guard';

@Controller('api/analytics')
@UseGuards(JwtGuard)
export class AnalyticsController {
  constructor(private analyticsService: AnalyticsService) {}

  @Get('global')
  async getGlobalAnalytics() {
    return this.analyticsService.getGlobalAnalytics();
  }

  @Get('user/:userId')
  async getUserStats(@Param('userId') userId: string) {
    return this.analyticsService.getUserStats(parseInt(userId, 10));
  }

  @Get('retention')
  async getRetentionMetrics() {
    return this.analyticsService.getRetentionMetrics();
  }
}
