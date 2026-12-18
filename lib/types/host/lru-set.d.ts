export declare class LruSet<T> {
    private readonly max;
    private readonly items;
    constructor(max: number);
    get size(): number;
    has(value: T): boolean;
    /** 加入并刷新为最近使用；返回自身（链式） */
    touch(value: T): this;
    delete(value: T): boolean;
    clear(): void;
    values(): T[];
    [Symbol.iterator](): IterableIterator<T>;
}
