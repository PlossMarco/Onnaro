import { Controller, Get, ServiceUnavailableException } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';

/**
 * Liveness probe for Docker, the reverse proxy and the deploy pipeline.
 *
 * Deliberately outside the /api prefix and unauthenticated — a probe that
 * needs a token cannot report that authentication is broken.
 *
 * It touches the database on purpose. A process that answers while its
 * connection pool is dead is the failure mode that keeps a broken deploy
 * looking healthy, and it is exactly what the scheduler needs to work.
 */
@Controller('health')
export class HealthController {
  constructor(
    @InjectDataSource()
    private readonly dataSource: DataSource,
  ) {}

  @Get()
  async check() {
    try {
      await this.dataSource.query('SELECT 1');
    } catch (error) {
      throw new ServiceUnavailableException({
        status: 'error',
        database: 'unreachable',
      });
    }

    return {
      status: 'ok',
      database: 'ok',
      uptime: Math.round(process.uptime()),
      timestamp: new Date().toISOString(),
    };
  }
}
