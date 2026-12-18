// dsh-service-console · Host 入口：webServer JSON 路由（逐条注册）+ tools/result 台账监听
import type { Context } from '@deepseek-ai/cordis'
import type { WebServer } from '@deepseek-ai/dsh-host-webserver'
import type { ToolRuntime } from '@deepseek-ai/dsh-tools'
import { SessionLedger } from './host/ledger'
import { createLedgerProjection, entriesOf as ledgerEntriesOf } from './host/ledger-projection'
import { buildSnapshot } from './host/service-registry'
import { redact as ledgerRedact } from './host/redaction'
import { stopService, restartService } from './host/lifecycle'
import { buildServiceTool } from './host/service-tool'
import { DEFAULT_CONFIG, CONFIG_LIMITS, validateConfigPatch, readConfigFile, normalizeConfig, saveConfigToFile } from './host/config'
import { Config as PluginConfigSchema } from './host/config-schema'
import { SnapshotCache } from './host/snapshot-cache'
import { LruSet } from './host/lru-set'
import { RateLimiter } from './host/rate-limit'
import { resolveSessionContext } from './host/session-context'
import type { SessionsLike } from './host/session-context'
import type { PluginConfig } from './host/config-schema'
import type { ActionRecord, ApiResult, Config } from './host/types'

// 0.2.2-rc.5：DSH 只发布 @deepseek-ai/cordis（4.1.0），裸 `cordis` 包已不存在。
// 平台包（dsh-host-webserver / cordis-plugin-timer）都已 merge 到该模块上，
// 这里只补本插件额外用到的两个服务面。
declare module '@deepseek-ai/cordis' {
  interface Context {
    timer: {
      timeout(callback: () => void, delay: number): () => void
      timeout(delay: number): Promise<void>
      interval(callback: () => void, delay: number): () => void
    }
    webServer: WebServer
  }
}

/** L8：请求体上限（64 KiB）；超出返回 413，不解析、不进业务 handler */
export const MAX_REQUEST_BODY_BYTES = 64 * 1024
/** L8：observedSessions 上限（LRU；不能随 body 里任意 sessionId 无限增长） */
export const MAX_OBSERVED_SESSIONS = 32
export { SESSION_ID_RE } from './host/session-context'

type BodyRead = { ok: true; value: Record<string, unknown> } | { ok: false; reason: 'too-large' | 'invalid' }

async function readJsonBody(req: unknown): Promise<BodyRead> {
  try {
    const iterable = req as { [Symbol.asyncIterator]?: () => AsyncIterator<Buffer | string> }
    if (typeof iterable[Symbol.asyncIterator] !== 'function') return { ok: true, value: {} }
    let bytes = 0
    let body = ''
    for await (const chunk of iterable as AsyncIterable<Buffer | string>) {
      const text = typeof chunk === 'string' ? chunk : Buffer.from(chunk).toString('utf8')
      bytes += Buffer.byteLength(text, 'utf8')
      if (bytes > MAX_REQUEST_BODY_BYTES) return { ok: false, reason: 'too-large' }
      body += text
    }
    if (body === '') return { ok: true, value: {} }
    const parsed = JSON.parse(body) as unknown
    if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) return { ok: false, reason: 'invalid' }
    return { ok: true, value: parsed as Record<string, unknown> }
  } catch {
    return { ok: false, reason: 'invalid' }
  }
}

function sendJson(res: unknown, status: number, payload: unknown, extraHeaders: Record<string, string> = {}): void {
  const r = res as { statusCode: number; writeHead(s: number, h?: Record<string, string>): void; end(b?: string): void }
  r.statusCode = status
  r.writeHead(status, { 'content-type': 'application/json; charset=utf-8', ...extraHeaders })
  r.end(JSON.stringify(payload))
}

/** 错误码 → HTTP 状态（客户端只读信封，但状态码让日志/代理可读） */
export function errorStatus(code: string): number {
  switch (code) {
    case 'TARGET_GONE': return 404
    case 'FORBIDDEN_REMOTE': return 403
    case 'NOT_OWNER': return 403
    case 'BAD_REQUEST': return 400
    case 'PROTECTED_PROCESS': return 409
    case 'PROTECTED_GROUP': return 409
    case 'PROTECTION_UNKNOWN': return 409
    case 'PID_REUSED': return 409
    case 'TARGET_UNVERIFIED': return 409
    case 'RESTART_UNSAFE': return 409
    case 'RESTART_MISMATCH': return 409
    case 'UNKNOWN_OWNERSHIP': return 409
    case 'GRACEFUL_TIMEOUT': return 504
    case 'SCAN_TIMEOUT': return 504
    case 'START_FAILED': return 502
    case 'RATE_LIMITED': return 429
    case 'PERMISSION_DENIED': return 403
    case 'SCAN_FAILED': return 503
    default: return 500
  }
}

/** 一次请求的来源信息（handler 的第二个参数） */
export interface RequestInfo {
  /** 调用方是否来自本机回环；变更类操作只允许 true。 */
  loopback: boolean
  /** 请求取消信号（客户端断开时中止扫描的 shell 子进程） */
  signal: AbortSignal
  /** 平台认证后的调用方 principal（owner）；无法取得时为 null（旧测试替身） */
  principal: string | null
}

/**
 * 调用方是否来自本机回环。
 *
 * rc.5 的 `dsh-host-webserver` 允许绑非 loopback 地址（容器 / Pod 场景），
 * 此时同网段的任何客户端都能请求这些路由。停止/重启进程是**本机**操作，
 * 变更类路由必须只接受回环来源，否则暴露 Web UI 就等于开放一个远程杀进程入口。
 *
 * 只信任 peer socket 地址（不读 `x-forwarded-for` 之类可伪造的请求头）；
 * 地址缺失/空串一律按「非回环」处理（fail-closed）——同进程直调应走内部函数而不是绕过路由。
 */
export function isLoopbackCaller(remoteAddress: string | undefined | null): boolean {
  if (typeof remoteAddress !== 'string') return false
  const addr = remoteAddress.trim().toLowerCase()
  if (addr === '') return false
  // IPv4-mapped IPv6：::ffff:127.0.0.1
  const v4 = addr.startsWith('::ffff:') ? addr.slice('::ffff:'.length) : addr
  if (v4 === '::1' || v4 === 'localhost') return true
  if (v4 === '127.0.0.1') return true
  return /^127\.\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(v4)
}

export default {
  inject: ['timer', 'webServer'],
  /** rc.5 契约：组合行里的 `config:` 由 Loader 用这份 schema 校验 */
  Config: PluginConfigSchema,
  apply(ctx: Context, rowConfig: Partial<PluginConfig> = {}) {
    const workspaceRegistry = ctx.get('workspaceRegistry')
    const timer = ctx.timer

    const ledger = new SessionLedger()

    // ---------- M10：台账的 durable projection（可选服务，缺失时退回内存台账） ----------
    interface ProjectionHandle { stateOf(session: unknown): unknown; dispose(): Promise<void> }
    interface ProjectionService { register(definition: unknown): Promise<ProjectionHandle> }
    interface SessionsService { get(id: string): unknown }
    let ledgerHandle: ProjectionHandle | null = null
    // 服务可能晚于本插件挂载：用 ctx.inject 等它，而不是 apply 时一次性 get。
    ctx.inject(['sessionProjections'], (sub) => {
      const projections = sub.get('sessionProjections') as ProjectionService | undefined
      if (projections === undefined) return
      sub.effect(() => {
        let disposed = false
        let pending: ProjectionHandle | null = null
        void projections
          .register(createLedgerProjection((command) => ledgerRedact(command)))
          .then((handle) => {
            if (disposed) { void handle.dispose(); return }
            pending = handle
            ledgerHandle = handle
            if (process.env.DSH_SC_DEBUG === '1') {
              console.log('[dsh-sc] ledger projection registered: serviceConsoleLedger')
            }
          })
          .catch((error: unknown) => {
            console.warn('[dsh-service-console] ledger projection unavailable:', String(error))
          })
        return () => {
          disposed = true
          ledgerHandle = null
          if (pending !== null) void pending.dispose()
        }
      }, 'service-console: ledger projection')
    })
    /** 已观察到的会话（只在服务端确认存在后记录；L8 LRU 有界），供合并视图使用 */
    const observedSessions = new LruSet<string>(MAX_OBSERVED_SESSIONS)
    /** 合并视图：所有已观察会话的投影条目 + 内存台账（有界） */
    function allLedgerEntries(): Parameters<typeof buildSnapshot>[0] {
      const merged = [...ledger.list]
      if (ledgerHandle !== null) {
        const sessions = ctx.get('sessions') as SessionsService | undefined
        for (const id of observedSessions.values()) {
          try {
            const session = sessions?.get(id)
            if (session === undefined) continue
            const entries = ledgerEntriesOf(ledgerHandle.stateOf(session))
            for (const entry of entries) if (!merged.includes(entry)) merged.push(entry)
          } catch {
            /* 单个会话读失败不影响其余 */
          }
        }
      }
      return merged.slice(-400)
    }
    /** 某会话的台账条目：优先投影（重启/fork 正确），否则退回内存台账 */
    function ledgerEntriesFor(sessionId: string | null): Parameters<typeof buildSnapshot>[0] {
      const sessions = ctx.get('sessions') as SessionsService | undefined
      if (sessionId === null || ledgerHandle === null || sessions === undefined) return ledger.list
      try {
        const session = sessions.get(sessionId)
        if (session === undefined) return ledger.list
        // 投影可用时以投影为准（空就是真空：不回退，避免把内存里被拒绝/取消的调用重新算进来）
        return ledgerEntriesOf(ledgerHandle.stateOf(session))
      } catch {
        return ledger.list
      }
    }
    // tools/result 为 emit 观察事件（按 exec.agent 作用域分发）；cordis 类型未声明该事件，显式转换
    const on = ctx.on as unknown as (name: string, listener: (exec: unknown, result: unknown) => void) => void
    on('tools/result', (exec, result) => {
      // M3：失败/被拒绝的 bash 调用不落台账（isError 由平台结算结果给出）
      ledger.observe(
        exec as Parameters<SessionLedger['observe']>[0],
        result as Parameters<SessionLedger['observe']>[1],
      )
    })

    // 用户覆盖（只保存 UI 真正改过的字段，绝不把合并结果写回文件）
    let overrides: Partial<Config> = readConfigFile()
    let config: Config = normalizeConfig(overrides, rowConfig as Partial<Config>)
    const actionLog: ActionRecord[] = []
    const logAction = (serviceId: string | null, action: string, result: string, code: string | null = null): void => {
      actionLog.push({ at: Date.now(), serviceId, action, result, code })
      if (actionLog.length > 200) actionLog.shift()
    }

    // 用 getter：设置页更新 config 后，后续 stop/restart 必须看到新值（deps 不能冻结旧对象）
    const deps = {
      timer,
      get config(): Config { return config },
      buildSnapshot: (sessionId?: string | null) => snapshot(sessionId ?? null),
      ledgerList: (sessionId?: string | null) => (sessionId == null ? allLedgerEntries() : ledgerEntriesFor(sessionId)),
      logAction,
      get guard() { return protectionGuard() },
    }

    let workspacesCache: ReturnType<typeof loadWorkspaces> = []
    function loadWorkspaces() {
      try {
        if (workspaceRegistry && typeof workspaceRegistry.list === 'function') return workspaceRegistry.list() as { id?: string; path?: string; title?: string }[]
      } catch {
        /* ignore */
      }
      return []
    }
    function workspaces() {
      try {
        workspacesCache = loadWorkspaces()
      } catch {
        /* ignore */
      }
      return workspacesCache
    }

    // P0-1 受保护目标：DSH Web 控制台端口（停止它会断开当前界面）+ 插件所在宿主进程 + 当前用户
    function protectionGuard(): { protectedPorts?: number[]; protectedPids?: number[]; hostUid?: number | null } {
      const guard: { protectedPorts?: number[]; protectedPids?: number[]; hostUid?: number | null } = {
        protectedPids: [process.pid],
        hostUid: typeof process.getuid === 'function' ? process.getuid() : null,
      }
      try {
        const port = Number(ctx.webServer?.port)
        if (Number.isFinite(port) && port > 0) guard.protectedPorts = [port]
      } catch {
        /* webServer 不可用时仅保护宿主进程 */
      }
      return guard
    }
    /**
     * 快照（可带调用方会话 id → 「本次对话」归属按 sessionKey 收窄）。
     * @param sessionId 调用方会话
     * @param signal 取消信号（路由 deadline / 工具 exec.signal）
     */
    function snapshot(sessionId?: string | null, signal?: AbortSignal) {
      return buildSnapshot(
        ledgerEntriesFor(sessionId ?? null),
        workspaces(),
        undefined,
        protectionGuard(),
        { sessionId: sessionId ?? null },
        signal,
        config.commandTimeoutMs,
      )
    }
    /** 扫描结果缓存（两个客户端共用一次扫描；1s TTL + single-flight + 有界键） */
    const scanCache = new SnapshotCache<Awaited<ReturnType<typeof snapshot>>>({ ttlMs: 1000, maxEntries: 32 })
    /** 一次 HTTP 请求的扫描 deadline（宿主命令已改为可取消，超时会真正中止子进程） */
    // deadline 由配置驱动（schema 默认 8000ms）
    const scanDeadlineMs = (): number => config.scanTimeoutMs
    async function snapshotWithDeadline(sessionId: string | null, cacheKey: string, signal?: AbortSignal) {
      const controller = new AbortController()
      const timer = setTimeout(() => controller.abort(), scanDeadlineMs())
      const onAbort = (): void => controller.abort()
      signal?.addEventListener('abort', onAbort, { once: true })
      try {
        const hit = await scanCache.get(cacheKey, async () => {
          const data = await snapshot(sessionId, controller.signal)
          if (data.scanError) {
            const error = new Error(data.scanError.message) as Error & { code?: string }
            error.code = data.scanError.code
            throw error
          }
          return data
        })
        return hit.value
      } finally {
        clearTimeout(timer)
        signal?.removeEventListener('abort', onAbort)
      }
    }
    /**
     * L8/M12 · 解析请求体里的 sessionId 为「服务端已知会话」。
     *
     * 出参的 `sessionId` 只可能是 `ctx.get('sessions').get(raw)` 返回的**服务端会话对象**
     * 的规范 id；未知/非法/没有 sessions 服务时一律 null（按无会话归属，缓存键固定
     * `machine`）。因此 body 里的任意字符串无法再制造无限缓存键。
     *
     * 残余风险（M12）：平台 exact 路由只提供 `PeerScope`（owner principal + 连接 id），
     * 不含请求方会话；本函数能确认「会话存在」，但不能证明调用方就是该会话的拥有者。
     * 详见 README「信任模型」与收尾报告。
     */
    function sessionContextOf(args: Record<string, unknown> | null | undefined): { sessionId: string | null; cacheKey: string } {
      const raw = args?.sessionId
      let sessions: SessionsLike | undefined
      try {
        sessions = ctx.get('sessions') as SessionsLike | undefined
      } catch {
        sessions = undefined
      }
      const resolved = resolveSessionContext(sessions, raw)
      if (resolved.sessionId !== null) observedSessions.touch(resolved.sessionId)
      return { sessionId: resolved.sessionId, cacheKey: resolved.cacheKey }
    }

    /** 路由 / 请求体的 serviceId 基本校验（不信任 wire） */
    function serviceIdOf(args: Record<string, unknown>): string | null {
      const v = args.serviceId
      if (typeof v !== 'string' || v === '' || v.length > 128 || !/^[A-Za-z0-9_-]+$/.test(v)) return null
      return v
    }

    // L8 限流（每类路由独立令牌桶；本机回环来源共享桶）
    const rateLimiters = {
      scan: new RateLimiter({ capacity: 20, refillPerSecond: 5 }),
      mutation: new RateLimiter({ capacity: 5, refillPerSecond: 1 }),
      config: new RateLimiter({ capacity: 10, refillPerSecond: 2 }),
      read: new RateLimiter({ capacity: 30, refillPerSecond: 10 }),
    } as const
    type RateBucket = keyof typeof rateLimiters
    function rateBucketOf(path: string): RateBucket {
      if (path.endsWith('/services/scan') || path.endsWith('/services/detail')) return 'scan'
      if (path.endsWith('/services/stop') || path.endsWith('/services/restart')) return 'mutation'
      if (path.endsWith('/config')) return 'config'
      return 'read'
    }

    // 路由处理（统一信封 { ok, data | error }）
    // mutating：会改变本机进程/配置的路由——只接受本机回环来源（见 isLoopbackCaller）。
    const routes: { path: string; mutating?: boolean; handler: (args: Record<string, unknown>, info: RequestInfo) => Promise<ApiResult> }[] = [
      {
        path: '/dsh-sc/api/services/scan',
        handler: async (args, info) => {
          try {
            const sc = sessionContextOf(args)
            const data = await snapshotWithDeadline(sc.sessionId, sc.cacheKey, info.signal)
            return { ok: true, data }
          } catch (error) {
            const code = (error as { code?: string }).code
            return {
              ok: false,
              error: { code: code ?? 'SCAN_FAILED', message: String((error as Error)?.message ?? error) },
            }
          }
        },
      },
      {
        path: '/dsh-sc/api/services/detail',
        handler: async (args, info) => {
          const id = serviceIdOf(args)
          if (id === null) return { ok: false, error: { code: 'BAD_REQUEST', message: 'invalid serviceId' } }
          const sc = sessionContextOf(args)
          const s = await snapshotWithDeadline(sc.sessionId, sc.cacheKey, info.signal)
          const svc = s.services.find((x) => x.id === id)
          if (!svc) return { ok: false, error: { code: 'TARGET_GONE', message: '服务不存在' } }
          return { ok: true, data: { ...svc, recentActions: actionLog.filter((a) => a.serviceId === svc.id).slice(-10) } }
        },
      },
      {
        path: '/dsh-sc/api/services/stop',
        mutating: true,
        handler: async (args) => {
          const id = serviceIdOf(args)
          if (id === null) return { ok: false, error: { code: 'BAD_REQUEST', message: 'invalid serviceId' } }
          const mode = typeof args.mode === 'string' ? args.mode : 'graceful'
          const result = await stopService(deps, id, mode)
          scanCache.invalidate()
          return result
        },
      },
      {
        path: '/dsh-sc/api/services/restart',
        mutating: true,
        handler: async (args) => {
          const id = serviceIdOf(args)
          if (id === null) return { ok: false, error: { code: 'BAD_REQUEST', message: 'invalid serviceId' } }
          // M12：sessionId 只在服务端确认会话存在后采用；平台无法证明调用方绑定该会话（残余见 README）
          const sc = sessionContextOf(args)
          const result = await restartService(deps, id, sc.sessionId)
          scanCache.invalidate()
          return result
        },
      },
      {
        path: '/dsh-sc/api/config',
        // 读配置对远程只读放行；只有写（action: 'update'）在 handler 内按来源拒绝。
        handler: async (args, info) => {
          const a = args || {}
          if (a.action === 'update' && !info.loopback) {
            return { ok: false, error: { code: 'FORBIDDEN_REMOTE', message: 'non-loopback caller' } }
          }
          if (a.action === 'update' && a.patch && typeof a.patch === 'object') {
            const v = validateConfigPatch(a.patch as Record<string, unknown>)
            if (!v.ok) return { ok: false, error: { code: 'BAD_REQUEST', message: v.message } }
            overrides = { ...overrides, ...v.next }
            config = normalizeConfig(overrides, rowConfig as Partial<Config>)
            saveConfigToFile(overrides)
            return { ok: true, data: { config } }
          }
          return { ok: true, data: { config } }
        },
      },
      {
        path: '/dsh-sc/api/actions',
        handler: async () => ({ ok: true, data: { actions: actionLog.slice(-50) } }),
      },
    ]

    // 逐条注册（绝不一次传入数组 —— 数组会让路由静默失效）
    // 每条包 ctx.effect（卸载即注销）+ try/catch：桌面 dshmarket 热更新会双装载插件，
    // 第二次注册抛 "duplicate exact route"——跳过而非炸掉整个激活（0.7.1 幂等）。
    for (const route of routes) {
      ctx.effect(() => {
        try {
          return ctx.webServer.register({
            kind: 'exact',
            path: route.path,
            // L11：显式声明需要平台认证（不依赖 webserver 默认策略；将来默认值变化也不会裸奔）
            auth: 'required',
            handler: async (req, res, peer) => {
              // P0-5：变更类路由拒绝非回环来源（Web UI 绑非 loopback 地址时，
              // 同网段客户端不得停/重启本机进程）。读接口保持可用。
              const abort = new AbortController()
              ;(res as { once?: (event: string, listener: () => void) => void }).once?.('close', () => abort.abort())
              const principal = (peer as { principal?: { kind?: unknown } } | undefined)?.principal?.kind
              const info: RequestInfo = {
                loopback: isLoopbackCaller((req as { socket?: { remoteAddress?: string } })?.socket?.remoteAddress),
                signal: abort.signal,
                principal: typeof principal === 'string' ? principal : null,
              }
              // 平台认证已保证 peer 存在；若未来开放非 owner principal，这里直接拒绝（不依赖业务层）
              if (principal !== undefined && principal !== 'owner') {
                sendJson(res, 403, { ok: false, error: { code: 'FORBIDDEN_REMOTE', message: 'unsupported caller principal' } })
                return
              }
              if (route.mutating === true && !info.loopback) {
                sendJson(res, 403, { ok: false, error: { code: 'FORBIDDEN_REMOTE', message: 'non-loopback caller' } })
                return
              }
              // L8：先限流再读 body/扫描（避免 cache-key 轮换/超大 body 触发无限 lsof/ps）
              if (!rateLimiters[rateBucketOf(route.path)].take('loopback')) {
                sendJson(res, 429, { ok: false, error: { code: 'RATE_LIMITED', message: 'too many requests' } })
                return
              }
              const body = await readJsonBody(req)
              if (!body.ok) {
                if (body.reason === 'too-large') {
                  sendJson(res, 413, { ok: false, error: { code: 'BAD_REQUEST', message: 'request body exceeds 65536 bytes' } }, { connection: 'close' })
                  return
                }
                sendJson(res, 400, { ok: false, error: { code: 'BAD_REQUEST', message: 'invalid JSON body' } })
                return
              }
              try {
                const result = await route.handler(body.value, info)
                sendJson(res, result.ok ? 200 : errorStatus(result.error?.code ?? ''), result)
              } catch (e) {
                if (process.env.DSH_SC_DEBUG === '1') console.warn('[dsh-sc] route error:', String(e))
                sendJson(res, 500, { ok: false, error: { code: 'INTERNAL', message: 'internal error' } })
              }
            },
          })
        } catch (e) {
          if (process.env.DSH_SC_DEBUG === '1') {
            console.warn(`[dsh-sc] webServer route skip ${route.path}:`, String(e))
          }
          return () => {}
        }
      })
    }

    // P0-2 模型工具（只读 service_list）：tools 服务可选——没有 dsh-tools 的
    // 组合下跳过注册，插件其余功能（API/面板）不受影响。
    // 注册同样幂等（热挂载双装载时 register 抛重复，跳过）。
    const tools = ctx.get('tools') as ToolRuntime | undefined
    if (tools) {
      ctx.effect(() => {
        try {
          const off = tools.register(buildServiceTool({ snapshot: (sessionId, signal) => snapshot(sessionId, signal) }))
          if (process.env.DSH_SC_DEBUG === '1') {
            console.log(`[dsh-sc] service_list registered: ${String(Boolean(tools.get('service_list')))}`)
          }
          return off
        } catch (e) {
          if (process.env.DSH_SC_DEBUG === '1') {
            console.warn('[dsh-sc] tools.register skip:', String(e))
          }
          return () => {}
        }
      })
    } else if (process.env.DSH_SC_DEBUG === '1') {
      console.log('[dsh-sc] tools service absent — service_list not registered')
    }
  },
}
