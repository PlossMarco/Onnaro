"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Cacheable = void 0;
const common_1 = require("@nestjs/common");
const caching_interceptor_1 = require("../interceptors/caching.interceptor");
const Cacheable = (ttl = 300, keyPrefix = '') => (0, common_1.applyDecorators)(
// @ts-ignore
(0, common_1.UseInterceptors)(new caching_interceptor_1.CachingInterceptor(ttl, keyPrefix)));
exports.Cacheable = Cacheable;
//# sourceMappingURL=cacheable.decorator.js.map