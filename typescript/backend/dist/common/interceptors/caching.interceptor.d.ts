import { NestInterceptor, ExecutionContext, CallHandler } from '@nestjs/common';
import { Observable } from 'rxjs';
import { RedisService } from '../services/redis.service';
export declare class CachingInterceptor implements NestInterceptor {
    private ttl;
    private keyPrefix;
    private redisService;
    constructor(ttl: number, keyPrefix: string, redisService: RedisService);
    intercept(context: ExecutionContext, next: CallHandler): Promise<Observable<any>>;
    private generateCacheKey;
}
//# sourceMappingURL=caching.interceptor.d.ts.map