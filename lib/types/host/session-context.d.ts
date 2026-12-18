/** 会话 id 形状（防止超长/控制字符/伪造缓存键进入日志与缓存） */
export declare const SESSION_ID_RE: RegExp;
/** 平台 `sessions` 服务的最小面 */
export interface SessionsLike {
    get(id: string): unknown;
}
export interface ResolvedSession {
    /** 服务端确认过的规范会话 id；未确认时为 null */
    sessionId: string | null;
    /** 扫描缓存键：只由服务端会话或固定 machine 组成，body 不能制造无限键 */
    cacheKey: string;
    /** 是否由服务端会话注册表确认 */
    verified: boolean;
}
/**
 * 把 wire 上的 `sessionId` 解析为服务端已知会话。
 * @param sessions `ctx.get('sessions')`（可缺省：无会话服务的组合）
 * @param raw wire 里的 sessionId（不可信）
 */
export declare function resolveSessionContext(sessions: SessionsLike | undefined | null, raw: unknown): ResolvedSession;
