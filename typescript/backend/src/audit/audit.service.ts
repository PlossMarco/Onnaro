import { Injectable } from '@nestjs/common';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { AuditLog, AuditEventType } from '../entities/audit-log.entity';

@Injectable()
export class AuditService {
  constructor(
    @InjectRepository(AuditLog)
    private auditRepository: Repository<AuditLog>,
  ) {}

  /**
   * Log an event
   */
  async logEvent(
    eventType: string | AuditEventType,
    userId: number | null,
    details: string,
    source: string = 'API',
  ): Promise<AuditLog> {
    const log = this.auditRepository.create({
      eventType: eventType as AuditEventType,
      userId,
      details,
      source,
      timestamp: new Date(),
    });

    return this.auditRepository.save(log);
  }

  /**
   * Get last N events
   */
  async getLastEvents(count: number = 100): Promise<AuditLog[]> {
    return this.auditRepository.find({
      order: { timestamp: 'DESC' },
      take: count,
    });
  }

  /**
   * Get events for specific user
   */
  async getUserEvents(userId: number): Promise<AuditLog[]> {
    return this.auditRepository.find({
      where: { userId },
      order: { timestamp: 'DESC' },
    });
  }

  /**
   * Get events by type
   */
  async getEventsByType(eventType: AuditEventType): Promise<AuditLog[]> {
    return this.auditRepository.find({
      where: { eventType },
      order: { timestamp: 'DESC' },
    });
  }

  /**
   * Filter events
   */
  async filterEvents(
    eventType?: AuditEventType,
    userId?: number,
    limit: number = 100,
  ): Promise<AuditLog[]> {
    const query = this.auditRepository.createQueryBuilder('log');

    if (eventType) {
      query.andWhere('log.eventType = :eventType', { eventType });
    }

    if (userId) {
      query.andWhere('log.userId = :userId', { userId });
    }

    return query.orderBy('log.timestamp', 'DESC').take(limit).getMany();
  }
}
