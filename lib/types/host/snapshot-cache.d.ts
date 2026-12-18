/**
 * M7 · 扫描结果缓存（TTL + single-flight + 出错时保留上次结果）
 *
 * 两个客户端共用同一个扫描：控制台 tab（2–30 s）与 composer pill（30 s）。
 * 一次扫描是 3 条同步/异步 shell 调用，所以在极短窗口内合并重复请求：
 * - TTL 1 s：快于最快的轮询档（2 s），交互式刷新仍即时；
 * - single-flight：同一 key 的并发请求只跑一次；
 * - stale-while-error：扫描瞬时失败时返回上次结果并标记 stale（面板可提示）；
 * - `invalidate`：stop/restart 之后立刻失效，避免展示已死服务。
 */
export interface CacheHit<T> {
    value: T;
    /** 命中过期但可用的旧值（仅出错时） */
    stale: boolean;
}
export interface SnapshotCacheOptions {
    /** 新鲜期（毫秒） */
    ttlMs?: number;
    /** 出错时允许回退到多久以内的旧值（毫秒） */
    staleWhileErrorMs?: number;
    /** 注入时钟（单测用） */
    now?: () => number;
    /** 缓存键上限（L8：键来自服务端会话/固定 machine；仍加 LRU 防未来键增长） */
    maxEntries?: number;
}
export declare class SnapshotCache<T> {
    private readonly entries;
    private readonly inflight;
    private readonly ttlMs;
    private readonly staleWhileErrorMs;
    private readonly maxEntries;
    private readonly now;
    constructor(options?: SnapshotCacheOptions);
    /**
     * 取缓存或加载一次。
     * @param key 缓存键（含 sessionId：归属按调用方会话收窄）
     * @param load 真实加载函数
     */
    get(key: string, load: () => Promise<T>): Promise<CacheHit<T>>;
    /** 失效一个键（stop/restart 后调用）；不传则清空。 */
    invalidate(key?: string): void;
}
