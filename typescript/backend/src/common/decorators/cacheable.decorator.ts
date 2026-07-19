import { applyDecorators, UseInterceptors } from '@nestjs/common';
import { CachingInterceptor } from '../interceptors/caching.interceptor';

export const Cacheable = (ttl: number = 300, keyPrefix: string = '') =>
  applyDecorators(
    // @ts-ignore
    UseInterceptors(new CachingInterceptor(ttl, keyPrefix)),
  );
