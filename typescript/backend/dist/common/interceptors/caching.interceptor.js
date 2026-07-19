"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CachingInterceptor = void 0;
const common_1 = require("@nestjs/common");
const rxjs_1 = require("rxjs");
const operators_1 = require("rxjs/operators");
const redis_service_1 = require("../services/redis.service");
let CachingInterceptor = class CachingInterceptor {
    constructor(ttl = 300, keyPrefix = '', redisService) {
        this.ttl = ttl;
        this.keyPrefix = keyPrefix;
        this.redisService = redisService;
    }
    async intercept(context, next) {
        const request = context.switchToHttp().getRequest();
        // Only cache GET requests
        if (request.method !== 'GET') {
            return next.handle();
        }
        // Generate cache key
        const cacheKey = this.generateCacheKey(request);
        // Check cache
        const cachedData = await this.redisService.get(cacheKey);
        if (cachedData) {
            return (0, rxjs_1.of)(cachedData);
        }
        // If not cached, execute handler and cache result
        return next.handle().pipe((0, operators_1.tap)(async (data) => {
            await this.redisService.set(cacheKey, data, this.ttl);
        }));
    }
    generateCacheKey(request) {
        // @ts-ignore
        const { method, url, user } = request;
        const userId = user?.id || 'anonymous';
        return `${this.keyPrefix}:${method}:${url}:${userId}`;
    }
};
exports.CachingInterceptor = CachingInterceptor;
exports.CachingInterceptor = CachingInterceptor = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [Number, String, redis_service_1.RedisService])
], CachingInterceptor);
//# sourceMappingURL=caching.interceptor.js.map