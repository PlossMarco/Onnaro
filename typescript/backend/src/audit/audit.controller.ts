import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { AuditService } from './audit.service';
import { AuditEventType } from '../entities/audit-log.entity';
import { AdminGuard } from '../auth/admin.guard';

/**
 * The audit log carries every user's activity, so reading it is an
 * administrator's right, not an authenticated user's.
 */
@Controller('api/audit')
@UseGuards(AdminGuard)
export class AuditController {
  constructor(private auditService: AuditService) {}

  @Get()
  async getAuditLogs(
    @Query('eventType') eventType?: string,
    @Query('userId') userId?: string,
    @Query('limit') limit: string = '100',
  ) {
    const parsedUserId = userId ? parseInt(userId) : undefined;
    const parsedLimit = parseInt(limit) || 100;

    return this.auditService.filterEvents(
      eventType as AuditEventType,
      parsedUserId,
      parsedLimit,
    );
  }
}
