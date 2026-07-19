"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CacheInterceptor = void 0;
const common_1 = require("@nestjs/common");
const rxjs_1 = require("rxjs");
const operators_1 = require("rxjs/operators");
let CacheInterceptor = class CacheInterceptor {
    constructor() {
        this.cache = new Map();
    }
    intercept(context, next) {
        const request = context.switchToHttp().getRequest();
        const { method, url } = request;
        if (method !== 'GET') {
            return next.handle();
        }
        const cacheKey = `${method}:${url}`;
        const cachedData = this.cache.get(cacheKey);
        if (cachedData && cachedData.ttl > Date.now()) {
            return (0, rxjs_1.of)(cachedData.data);
        }
        return next.handle().pipe((0, operators_1.tap)((data) => {
            const ttl = Date.now() + 5 * 60 * 1000; // 5 minutes default
            this.cache.set(cacheKey, { data, ttl });
        }));
    }
};
exports.CacheInterceptor = CacheInterceptor;
exports.CacheInterceptor = CacheInterceptor = __decorate([
    (0, common_1.Injectable)()
], CacheInterceptor);
//# sourceMappingURL=cache.interceptor.js.map