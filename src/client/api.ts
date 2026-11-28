/**
 * Host API 客户端（fetch 直连 webServer JSON 路由，不经过 LLM）
 *
 * 面板 tab 与聊天卡片共用同一份调用约定：统一信封 `{ ok, data | error }`。
 */
export interface Envelope<T> {
  ok: boolean
  data?: T
  error?: { code?: string; message?: string }
}

/**
 * 调用一条 `/dsh-sc/api/*` 路由。
 * @param path 路由尾段（例如 `services/scan`）
 * @param payload JSON 请求体
 */
export async function api<T>(path: string, payload: Record<string, unknown>): Promise<T> {
  const res = await fetch('/dsh-sc/api/' + path, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(payload),
  })
  const text = await res.text().catch(() => '')
  try {
    return JSON.parse(text || '{}') as T
  } catch {
    throw new Error('bad JSON HTTP ' + res.status)
  }
}
