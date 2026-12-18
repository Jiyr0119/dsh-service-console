// L8 · 令牌桶限流：本机回环来源也限流（同源页面/客户端被攻破时不能无限打 lsof/ps）。
// 注入时钟便于单测；桶状态有界（固定键集合由调用方传入每类桶）。

export interface RateLimiterOptions {
  /** 桶容量（允许的突发请求数） */
  capacity: number
  /** 每秒补充的令牌数（持续速率） */
  refillPerSecond: number
  /** 注入时钟（毫秒），默认 Date.now */
  now?: () => number
}

interface Bucket {
  tokens: number
  at: number
}

export class RateLimiter {
  private readonly buckets = new Map<string, Bucket>()
  private readonly capacity: number
  private readonly refillPerMs: number
  private readonly now: () => number

  constructor(options: RateLimiterOptions) {
    if (!Number.isFinite(options.capacity) || options.capacity < 1) throw new Error('capacity must be >= 1')
    if (!Number.isFinite(options.refillPerSecond) || options.refillPerSecond <= 0) throw new Error('refillPerSecond must be > 0')
    this.capacity = options.capacity
    this.refillPerMs = options.refillPerSecond / 1000
    this.now = options.now ?? Date.now
  }

  /**
   * 尝试消费一个令牌。
   * @param key 桶键（例如 'scan' / 'mutation' / 'config'）
   * @returns true 放行；false 命中限流
   */
  take(key: string): boolean {
    const at = this.now()
    let bucket = this.buckets.get(key)
    if (bucket === undefined) {
      bucket = { tokens: this.capacity, at }
      this.buckets.set(key, bucket)
    }
    const elapsed = Math.max(0, at - bucket.at)
    bucket.tokens = Math.min(this.capacity, bucket.tokens + elapsed * this.refillPerMs)
    bucket.at = at
    if (bucket.tokens < 1) return false
    bucket.tokens -= 1
    return true
  }
}
