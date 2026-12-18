// src/host/rate-limit.ts
var RateLimiter = class {
	buckets = /* @__PURE__ */ new Map();
	capacity;
	refillPerMs;
	now;
	constructor(options) {
		if (!Number.isFinite(options.capacity) || options.capacity < 1) throw new Error("capacity must be >= 1");
		if (!Number.isFinite(options.refillPerSecond) || options.refillPerSecond <= 0) throw new Error("refillPerSecond must be > 0");
		this.capacity = options.capacity;
		this.refillPerMs = options.refillPerSecond / 1e3;
		this.now = options.now ?? Date.now;
	}
	/**
	* 尝试消费一个令牌。
	* @param key 桶键（例如 'scan' / 'mutation' / 'config'）
	* @returns true 放行；false 命中限流
	*/
	take(key) {
		const at = this.now();
		let bucket = this.buckets.get(key);
		if (bucket === void 0) {
			bucket = {
				tokens: this.capacity,
				at
			};
			this.buckets.set(key, bucket);
		}
		const elapsed = Math.max(0, at - bucket.at);
		bucket.tokens = Math.min(this.capacity, bucket.tokens + elapsed * this.refillPerMs);
		bucket.at = at;
		if (bucket.tokens < 1) return false;
		bucket.tokens -= 1;
		return true;
	}
};
export { RateLimiter };
