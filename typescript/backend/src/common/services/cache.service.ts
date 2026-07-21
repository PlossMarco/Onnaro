import { Injectable, Logger } from '@nestjs/common';
import { RedisService } from './redis.service';
import { CacheStrategy, CacheKeys, InvalidationPatterns } from './cache-strategies';

@Injectable()
export class CacheService {
  private readonly logger = new Logger(CacheService.name);

  constructor(private redis: RedisService) {}

  /**
   * Get or compute a cached value
   */
  async getOrCompute<T>(
    key: string,
    fn: () => Promise<T>,
    ttl: CacheStrategy = CacheStrategy.USER,
  ): Promise<T> {
    // Try cache first
    const cached = await this.redis.get<T>(key);
    if (cached !== null) {
      this.logger.debug(`Cache HIT: ${key}`);
      return cached;
    }

    // Compute and cache
    this.logger.debug(`Cache MISS: ${key}`);
    const result = await fn();
    await this.redis.set(key, result, ttl);
    return result;
  }

  /**
   * Cache a value
   */
  async set<T>(
    key: string,
    value: T,
    ttl: CacheStrategy = CacheStrategy.USER,
  ): Promise<void> {
    await this.redis.set(key, value, ttl);
  }

  /**
   * Get a cached value without computing
   */
  async get<T>(key: string): Promise<T | null> {
    return this.redis.get<T>(key);
  }

  /**
   * Invalidate cache by key pattern
   */
  async invalidate(key: string | string[]): Promise<void> {
    if (Array.isArray(key)) {
      for (const k of key) {
        await this.redis.delete(k);
      }
    } else {
      // Support wildcard patterns
      if (key.includes('*')) {
        await this.redis.deletePattern(key);
      } else {
        await this.redis.delete(key);
      }
    }
  }

  /**
   * Invalidate multiple cache keys (pattern-based)
   */
  async invalidatePattern(patterns: string[]): Promise<void> {
    for (const pattern of patterns) {
      await this.redis.deletePattern(pattern);
    }
  }

  /**
   * Clear entire cache (use sparingly!)
   */
  async clearAll(): Promise<void> {
    this.logger.warn('Clearing entire cache');
    await this.redis.clear();
  }

  /**
   * Warm up cache with frequently accessed data
   */
  async warmUp(
    dataProvider: () => Promise<{ key: string; value: any; ttl: CacheStrategy }[]>,
  ): Promise<void> {
    try {
      const data = await dataProvider();
      for (const { key, value, ttl } of data) {
        await this.set(key, value, ttl);
      }
      this.logger.log(`Cache warmed up with ${data.length} entries`);
    } catch (error) {
      this.logger.error('Cache warm-up failed:', error);
    }
  }

  /**
   * Get cache statistics (if Redis supports it)
   */
  async getStats(): Promise<any> {
    try {
      return await this.redis.get('_cache_stats');
    } catch {
      return null;
    }
  }
}
