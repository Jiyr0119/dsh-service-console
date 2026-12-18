// L8 · 有界 LRU 集合：observedSessions 等只增不减的集合的通用容器。
// 用 Map 的插入顺序：命中时删除再插入（touch），超限时淘汰最旧键。

export class LruSet<T> {
  private readonly items = new Map<T, true>()

  constructor(private readonly max: number) {
    if (!Number.isFinite(max) || max < 1) throw new Error('LruSet max must be >= 1')
  }

  get size(): number {
    return this.items.size
  }

  has(value: T): boolean {
    return this.items.has(value)
  }

  /** 加入并刷新为最近使用；返回自身（链式） */
  touch(value: T): this {
    if (this.items.has(value)) this.items.delete(value)
    this.items.set(value, true)
    while (this.items.size > this.max) {
      const oldest = this.items.keys().next()
      if (oldest.done === true) break
      this.items.delete(oldest.value)
    }
    return this
  }

  delete(value: T): boolean {
    return this.items.delete(value)
  }

  clear(): void {
    this.items.clear()
  }

  values(): T[] {
    return [...this.items.keys()]
  }

  [Symbol.iterator](): IterableIterator<T> {
    return this.items.keys()
  }
}
