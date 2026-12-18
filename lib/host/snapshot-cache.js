// src/host/snapshot-cache.ts
var SnapshotCache = class {
	entries = /* @__PURE__ */ new Map();
	inflight = /* @__PURE__ */ new Map();
	ttlMs;
	staleWhileErrorMs;
	maxEntries;
	now;
	constructor(options = {}) {
		this.ttlMs = options.ttlMs ?? 1e3;
		this.staleWhileErrorMs = options.staleWhileErrorMs ?? 5e3;
		this.maxEntries = Math.max(1, options.maxEntries ?? 32);
		this.now = options.now ?? Date.now;
	}
	/**
	* 取缓存或加载一次。
	* @param key 缓存键（含 sessionId：归属按调用方会话收窄）
	* @param load 真实加载函数
	*/
	async get(key, load) {
		const hit = this.entries.get(key);
		if (hit !== void 0 && this.now() - hit.at < this.ttlMs) return {
			value: hit.value,
			stale: false
		};
		let pending = this.inflight.get(key);
		if (pending === void 0) {
			pending = load().then((value) => {
				this.entries.set(key, {
					at: this.now(),
					value
				});
				while (this.entries.size > this.maxEntries) {
					const oldest = this.entries.keys().next();
					if (oldest.done === true) break;
					this.entries.delete(oldest.value);
				}
				return value;
			});
			this.inflight.set(key, pending);
			const clear = () => {
				this.inflight.delete(key);
			};
			pending.then(clear, clear);
		}
		try {
			return {
				value: await pending,
				stale: false
			};
		} catch (error) {
			const prev = this.entries.get(key);
			if (prev !== void 0 && this.now() - prev.at < this.staleWhileErrorMs) return {
				value: prev.value,
				stale: true
			};
			throw error;
		}
	}
	/** 失效一个键（stop/restart 后调用）；不传则清空。 */
	invalidate(key) {
		if (key === void 0) this.entries.clear();
		else this.entries.delete(key);
	}
};
export { SnapshotCache };
