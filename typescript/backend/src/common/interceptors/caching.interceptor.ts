import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable, of } from 'rxjs';
import { tap } from 'rxjs/operators';
import { Request } from 'express';
import { RedisService } from '../services/redis.service';

@Injectable()
export class CachingInterceptor implements NestInterceptor {
  constructor(
    private ttl: number = 300,
    private keyPrefix: string = '',
    private redisService: RedisService,
  ) {}

  async intercept(
    context: ExecutionContext,
    next: CallHandler,
  ): Promise<Observable<any>> {
    const request = context.switchToHttp().getRequest<Request>();

    // Only cache GET requests
    if (request.method !== 'GET') {
      return next.handle();
    }

    // Generate cache key
    const cacheKey = this.generateCacheKey(request);

    // Check cache
    const cachedData = await this.redisService.get(cacheKey);
    if (cachedData) {
      return of(cachedData);
    }

    // If not cached, execute handler and cache result
    return next.handle().pipe(
      tap(async (data) => {
        await this.redisService.set(cacheKey, data, this.ttl);
      }),
    );
  }

  private generateCacheKey(request: Request): string {
    // @ts-ignore
    const { method, url, user } = request;
    const userId = (user as any)?.id || 'anonymous';
    return `${this.keyPrefix}:${method}:${url}:${userId}`;
  }
}
