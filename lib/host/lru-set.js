// src/host/lru-set.ts
var LruSet = class {
	max;
	items = /* @__PURE__ */ new Map();
	constructor(max) {
		this.max = max;
		if (!Number.isFinite(max) || max < 1) throw new Error("LruSet max must be >= 1");
	}
	get size() {
		return this.items.size;
	}
	has(value) {
		return this.items.has(value);
	}
	/** 加入并刷新为最近使用；返回自身（链式） */
	touch(value) {
		if (this.items.has(value)) this.items.delete(value);
		this.items.set(value, true);
		while (this.items.size > this.max) {
			const oldest = this.items.keys().next();
			if (oldest.done === true) break;
			this.items.delete(oldest.value);
		}
		return this;
	}
	delete(value) {
		return this.items.delete(value);
	}
	clear() {
		this.items.clear();
	}
	values() {
		return [...this.items.keys()];
	}
	[Symbol.iterator]() {
		return this.items.keys();
	}
};
export { LruSet };
