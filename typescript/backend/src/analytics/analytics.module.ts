import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from '../entities/user.entity';
import { Draw } from '../entities/draw.entity';
import { Participation } from '../entities/participation.entity';
import { AnalyticsService } from './analytics.service';
import { AnalyticsController } from './analytics.controller';
import { CacheService } from '../common/services/cache.service';
import { RedisService } from '../common/services/redis.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([User, Draw, Participation]),
  ],
  controllers: [AnalyticsController],
  providers: [AnalyticsService, CacheService, RedisService],
  exports: [AnalyticsService],
})
export class AnalyticsModule {}
