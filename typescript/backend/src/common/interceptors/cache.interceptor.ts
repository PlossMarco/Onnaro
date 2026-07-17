import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable, of } from 'rxjs';
import { tap } from 'rxjs/operators';
import { Request } from 'express';

interface CacheStore {
  data: any;
  ttl: number;
}

@Injectable()
export class CacheInterceptor implements NestInterceptor {
  private cache = new Map<string, CacheStore>();

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest<Request>();
    const { method, url } = request;

    if (method !== 'GET') {
      return next.handle();
    }

    const cacheKey = `${method}:${url}`;
    const cachedData = this.cache.get(cacheKey);

    if (cachedData && cachedData.ttl > Date.now()) {
      return of(cachedData.data);
    }

    return next.handle().pipe(
      tap((data) => {
        const ttl = Date.now() + 5 * 60 * 1000; // 5 minutes default
        this.cache.set(cacheKey, { data, ttl });
      }),
    );
  }
}
