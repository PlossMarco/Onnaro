export declare class RedisService {
    private readonly logger;
    private redis;
    constructor();
    get<T>(key: string): Promise<T | null>;
    set<T>(key: string, value: T, ttl?: number): Promise<void>;
    delete(key: string): Promise<void>;
    deletePattern(pattern: string): Promise<void>;
    clear(): Promise<void>;
    exists(key: string): Promise<boolean>;
}
//# sourceMappingURL=redis.service.d.ts.map