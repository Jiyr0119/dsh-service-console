// L8/M12 · 请求方会话解析：body 里的 sessionId 只是提示，必须对应服务端已知会话。
//
// 平台 exact 路由只给 `PeerScope`（owner principal + 连接 id），不暴露请求方会话；
// 因此这里能做的是：确认会话**存在**、取服务端规范 id、用它做归属收窄与缓存键；
// 未知/非法 id 一律退化为无会话（固定 `machine` 缓存桶）。无法证明调用方拥有该会话
// 是平台能力残余（见 README「信任模型」）。

/** 会话 id 形状（防止超长/控制字符/伪造缓存键进入日志与缓存） */
export const SESSION_ID_RE = /^[A-Za-z0-9_.:-]{1,128}$/

/** 平台 `sessions` 服务的最小面 */
export interface SessionsLike {
  get(id: string): unknown
}

export interface ResolvedSession {
  /** 服务端确认过的规范会话 id；未确认时为 null */
  sessionId: string | null
  /** 扫描缓存键：只由服务端会话或固定 machine 组成，body 不能制造无限键 */
  cacheKey: string
  /** 是否由服务端会话注册表确认 */
  verified: boolean
}

/**
 * 把 wire 上的 `sessionId` 解析为服务端已知会话。
 * @param sessions `ctx.get('sessions')`（可缺省：无会话服务的组合）
 * @param raw wire 里的 sessionId（不可信）
 */
export function resolveSessionContext(sessions: SessionsLike | undefined | null, raw: unknown): ResolvedSession {
  if (typeof raw !== 'string' || !SESSION_ID_RE.test(raw)) return { sessionId: null, cacheKey: 'machine', verified: false }
  if (sessions === undefined || sessions === null || typeof sessions.get !== 'function') {
    return { sessionId: null, cacheKey: 'machine', verified: false }
  }
  let session: unknown
  try {
    session = sessions.get(raw)
  } catch {
    session = undefined
  }
  if (session === undefined || session === null) return { sessionId: null, cacheKey: 'machine', verified: false }
  const rec = session as { id?: unknown }
  const canonical = typeof rec.id === 'string' && rec.id !== '' ? rec.id : raw
  if (!SESSION_ID_RE.test(canonical)) return { sessionId: null, cacheKey: 'machine', verified: false }
  return { sessionId: canonical, cacheKey: 'sess:' + canonical, verified: true }
}
