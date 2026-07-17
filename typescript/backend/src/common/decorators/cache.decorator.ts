import { SetMetadata } from '@nestjs/common';

export const Cache = (ttl: number = 300) => SetMetadata('cache_ttl', ttl);
export const CACHE_KEY_METADATA = 'cache_key';
