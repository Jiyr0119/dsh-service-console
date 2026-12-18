export interface RateLimiterOptions {
    /** 桶容量（允许的突发请求数） */
    capacity: number;
    /** 每秒补充的令牌数（持续速率） */
    refillPerSecond: number;
    /** 注入时钟（毫秒），默认 Date.now */
    now?: () => number;
}
export declare class RateLimiter {
    private readonly buckets;
    private readonly capacity;
    private readonly refillPerMs;
    private readonly now;
    constructor(options: RateLimiterOptions);
    /**
     * 尝试消费一个令牌。
     * @param key 桶键（例如 'scan' / 'mutation' / 'config'）
     * @returns true 放行；false 命中限流
     */
    take(key: string): boolean;
}
