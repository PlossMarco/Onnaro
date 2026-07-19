"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CACHE_KEY_METADATA = exports.Cache = void 0;
const common_1 = require("@nestjs/common");
const Cache = (ttl = 300) => (0, common_1.SetMetadata)('cache_ttl', ttl);
exports.Cache = Cache;
exports.CACHE_KEY_METADATA = 'cache_key';
//# sourceMappingURL=cache.decorator.js.map