/**
 * 服务面板的纯数据层：类型、范围过滤、归属分组、路径压缩。
 *
 * 全部是无副作用函数，供组件与单测共用；组件只负责渲染。
 * 归属级别判定复用 `service-list-view` 的 `ownershipLevel`（未知值降级 unknown），
 * 避免面板与聊天卡片对同一份扫描结果给出不同结论。
 */
import type { Ownership } from '../host/types'
import { ownershipLevel } from './service-list-view'
import type { ConsoleKey } from './dictionaries'

export interface Listener {
  host: string
  port: number
  protocol: string
  url?: string | null
}

export interface Service {
  id: string
  name: string
  pid: number
  ownership: string
  restartable: boolean
  protected: boolean
  /** 保护状态无法判定（宿主扫描不完整，fail-closed：UI 必须禁止操作） */
  protectionUnknown?: boolean
  commandSummary?: string | null
  cwd?: string | null
  listeners: Listener[]
  processGroupId?: number | null
  parentPid?: number | null
  startedAt?: number | null
  ownershipEvidence: string[]
}

export interface ScanData {
  scannedAt: number
  count: number
  services: Service[]
  partialWarnings: string[]
  ledgerCount: number
}

export type ServiceScope = 'conversation' | 'workspace' | 'machine'

export const SCOPE_VALUES = ['conversation', 'workspace', 'machine'] as const satisfies readonly ServiceScope[]

/** 分组展示顺序：用户自己的服务在前，系统/受保护进程在后 */
export const GROUP_ORDER = [
  'conversation-confirmed',
  'workspace-inferred',
  'other-local',
  'unknown',
  'protected',
] as const satisfies readonly Ownership[]

export interface ServiceGroup {
  level: Ownership
  rows: Service[]
}

export interface GroupOptions {
  scope: ServiceScope
  showUnknown: boolean
  /** 搜索词（已 trim；空串表示不过滤） */
  query: string
}

/**
 * 范围过滤：本对话 / 工作区 / 本机。
 * 受保护进程不属于任何归属范围，但也不该消失在界面里——它在每个范围下都保留，
 * 由列表把它收进默认折叠的「受保护」分组。
 */
export function scopeIncludes(level: Ownership, scope: ServiceScope): boolean {
  if (level === 'protected') return true
  if (scope === 'machine') return true
  if (scope === 'workspace') return level === 'conversation-confirmed' || level === 'workspace-inferred'
  return level === 'conversation-confirmed'
}

/** 搜索：服务名、pid、命令、cwd、端口（大小写不敏感） */
export function matchesQuery(svc: Service, query: string): boolean {
  const q = query.trim().toLowerCase()
  if (q === '') return true
  if (svc.name.toLowerCase().includes(q)) return true
  if (String(svc.pid).includes(q)) return true
  if ((svc.commandSummary ?? '').toLowerCase().includes(q)) return true
  if ((svc.cwd ?? '').toLowerCase().includes(q)) return true
  return svc.listeners.some((l) => String(l.port).includes(q))
}

/** 组内排序：展示名优先（数字感知），同名按 pid */
export function compareWithinGroup(a: Service, b: Service): number {
  const byName = a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: 'base' })
  return byName !== 0 ? byName : a.pid - b.pid
}

/**
 * 一次投影：范围 → 未知开关 → 搜索 → 按归属分组 → 组内排序。
 * 返回的组只包含有行的档位，调用方按顺序渲染即可画出分组计数。
 */
export function groupServices(services: readonly Service[], options: GroupOptions): ServiceGroup[] {
  const buckets = new Map<Ownership, Service[]>()
  for (const svc of services) {
    const level = ownershipLevel(svc.ownership)
    if (!scopeIncludes(level, options.scope)) continue
    if (!options.showUnknown && level === 'unknown') continue
    if (!matchesQuery(svc, options.query)) continue
    const bucket = buckets.get(level)
    if (bucket === undefined) buckets.set(level, [svc])
    else bucket.push(svc)
  }
  const groups: ServiceGroup[] = []
  for (const level of GROUP_ORDER) {
    const rows = buckets.get(level)
    if (rows === undefined || rows.length === 0) continue
    rows.sort(compareWithinGroup)
    groups.push({ level, rows })
  }
  return groups
}

/** 分组内行数合计（搜索/范围过滤后） */
export function countRows(groups: readonly ServiceGroup[]): number {
  return groups.reduce((total, group) => total + group.rows.length, 0)
}

/** 去重后的端口（保持监听顺序；同一端口 v4/v6 双监听只留一次） */
export function uniquePorts(svc: Service): number[] {
  const ports: number[] = []
  for (const listener of svc.listeners ?? []) {
    if (Number.isFinite(listener.port) && !ports.includes(listener.port)) ports.push(listener.port)
  }
  return ports
}

/** 可打开的本机地址（宿主只会给回环监听生成 url） */
export function primaryUrl(svc: Service): string | null {
  for (const listener of svc.listeners ?? []) {
    if (typeof listener.url === 'string' && listener.url !== '') return listener.url
  }
  return null
}

/**
 * 路径压缩：把用户主目录写成 `~`，让长 cwd 在窄栏里保留有信息量的尾部。
 * 兼容 macOS/Linux（/Users/x、/home/x）与 Windows（C:\Users\x）。
 */
export function shortPath(value: string | null | undefined): string {
  const path = String(value ?? '')
  if (path === '') return ''
  return path.replace(/^(\/Users\/[^/]+|\/home\/[^/]+|[A-Za-z]:\\Users\\[^\\]+)(?=$|[\\/])/, '~')
}

/** 行副标题：优先工作目录；根目录/缺失时退回命令（比 ` / ` 更有信息量） */
export function serviceSubtitle(svc: Service): string {
  const cwd = String(svc.cwd ?? '')
  if (cwd !== '' && cwd !== '/') return shortPath(cwd)
  const command = String(svc.commandSummary ?? '')
  return command !== '' ? command : '—'
}

// =====================================================================
//  大列表分批渲染（M7 残余项）
//
//  一台繁忙机器可能监听数百个端口；一次性把整份快照渲染成 DOM 会让面板
//  打开变慢、滚动发卡。这里不引入虚拟列表依赖，而是按分组分页：首屏每组
//  最多 GROUP_PAGE_SIZE 行，组头计数保持真实总数，用户按需「加载更多」。
//  行高可变（展开检查器、错误块、确认条）与键盘焦点稳定性都由分页天然满足。
// =====================================================================

/** 每组首屏渲染行数，也是每次「加载更多」的增量 */
export const GROUP_PAGE_SIZE = 40

/** 每个归属分组的渲染上限（level → 当前允许渲染的行数） */
export type GroupLimits = Partial<Record<Ownership, number>>

export interface PagedServiceGroup {
  level: Ownership
  /** 当前渲染的行（可能少于 total） */
  rows: Service[]
  /** 该组过滤后的真实总数（组头计数使用它） */
  total: number
  /** 尚未渲染、可通过「加载更多」取出的行数 */
  hidden: number
}

/**
 * 分组 → 有界渲染计划。
 * @param groups `groupServices` 的结果（每组已排序）
 * @param limits 各分组当前上限；缺省为 `GROUP_PAGE_SIZE`
 */
export function pageGroups(groups: readonly ServiceGroup[], limits: GroupLimits = {}): PagedServiceGroup[] {
  return groups.map((group) => {
    const requested = limits[group.level]
    const limit = Math.min(
      group.rows.length,
      Math.max(GROUP_PAGE_SIZE, Number.isFinite(requested) ? Math.trunc(requested as number) : GROUP_PAGE_SIZE),
    )
    return {
      level: group.level,
      rows: group.rows.slice(0, limit),
      total: group.rows.length,
      hidden: group.rows.length - limit,
    }
  })
}

/** 下一次「加载更多」应使用的上限（非法值回退到首屏值 + 一页） */
export function nextGroupLimit(current: number | undefined): number {
  const base = Number.isFinite(current) && (current as number) > 0 ? Math.trunc(current as number) : GROUP_PAGE_SIZE
  return base + GROUP_PAGE_SIZE
}

// =====================================================================
//  扫描失败的可操作提示
// =====================================================================

/** 错误码 → 词典里的下一步提示键（仅收录有确定处理建议的码） */
const SCAN_ERROR_HINT_KEYS: Readonly<Record<string, ConsoleKey>> = {
  SCAN_TIMEOUT: 'err.help.SCAN_TIMEOUT',
  SCAN_FAILED: 'err.help.SCAN_FAILED',
  PERMISSION_DENIED: 'err.help.PERMISSION_DENIED',
}

/** 扫描错误码 → 提示键；未知/缺失返回 null（不发散猜测） */
export function scanErrorHintKey(code: string | null | undefined): ConsoleKey | null {
  if (code === null || code === undefined || code === '') return null
  return Object.hasOwn(SCAN_ERROR_HINT_KEYS, code) ? SCAN_ERROR_HINT_KEYS[code] : null
}

// =====================================================================
//  检查器：完整监听端点
// =====================================================================

export interface ServiceEndpoint {
  port: number
  /** lsof 报告的监听地址（`127.0.0.1` / `*` / `::1`）；空串表示未知 */
  host: string
  protocol: string
  /** 宿主给出的可打开地址（仅回环监听） */
  url: string | null
}

/**
 * 一行里最多展示 3 枚端口胶囊，其余收进 `+N`；检查器需要能看全。
 * 按端口去重（同一端口的 v4/v6 双监听只留一条），优先保留带 URL 的监听。
 */
export function listeningEndpoints(svc: Pick<Service, 'listeners'>): ServiceEndpoint[] {
  const byPort = new Map<number, ServiceEndpoint>()
  for (const listener of svc.listeners ?? []) {
    if (!Number.isFinite(listener.port)) continue
    const url = typeof listener.url === 'string' && listener.url !== '' ? listener.url : null
    const existing = byPort.get(listener.port)
    if (existing === undefined) {
      byPort.set(listener.port, {
        port: listener.port,
        host: typeof listener.host === 'string' ? listener.host : '',
        protocol: typeof listener.protocol === 'string' && listener.protocol !== '' ? listener.protocol : 'tcp',
        url,
      })
      continue
    }
    if (existing.url === null && url !== null) byPort.set(listener.port, { ...existing, url })
  }
  return [...byPort.values()].sort((a, b) => a.port - b.port)
}

// =====================================================================
//  自动刷新调度
// =====================================================================

export interface AutoScanInput {
  /** 侧栏 tab 是否可见（折叠 / 后台会话为 false） */
  tabVisible: boolean
  /** 浏览器页面是否隐藏（最小化 / 切到别的窗口） */
  pageHidden: boolean
  /** 设置里的自动刷新间隔（0 表示关闭） */
  refreshInterval: number
  /** 当前扫描阶段（扫描进行中不叠定时器） */
  phase: string
}

/** 是否应该武装下一次自动扫描：只在用户看得见、且没有扫描在途时轮询 */
export function shouldScheduleAutoScan(input: AutoScanInput): boolean {
  return input.tabVisible && !input.pageHidden && input.refreshInterval > 0 && input.phase !== 'scanning'
}

/** 失败后第一次自动重试的等待时间（确定性错误不重试） */
export const SCAN_BACKOFF_BASE_MS = 30_000
/** 自动重试等待时间上限 */
export const SCAN_BACKOFF_MAX_MS = 300_000

/**
 * 确定性扫描错误：重试不会自愈，继续轮询只会反复播报同一错误。
 * 权限被拒、非本机来源、请求非法都属于这一类。
 */
const DETERMINISTIC_SCAN_ERRORS: ReadonlySet<string> = new Set([
  'PERMISSION_DENIED',
  'FORBIDDEN_REMOTE',
  'BAD_REQUEST',
])

/** 该错误是否值得自动重试（确定性错误一律不自动重试） */
export function isDeterministicScanError(code: string | null | undefined): boolean {
  return typeof code === 'string' && code !== '' && DETERMINISTIC_SCAN_ERRORS.has(code)
}

export interface AutoScanDelayInput extends AutoScanInput {
  /** 当前展示的错误码（scan 失败时由宿主/客户端预算填入） */
  errCode?: string | null
  /** 连续失败次数（成功扫描后归零），用于指数退避 */
  failureStreak?: number
}

/**
 * 下一次自动扫描的延迟（毫秒）；返回 null 表示不再武装定时器。
 *
 * 失败态不再沿用普通刷新间隔：确定性错误（如权限被拒）直接停试；
 * 其余错误按 30s 起、逐次翻倍、上限 5 分钟退避——避免每 5 秒重挂一次
 * `role="alert"` 的错误块。空白期由用户点「重试」手动恢复。
 */
export function autoScanDelay(input: AutoScanDelayInput): number | null {
  if (!shouldScheduleAutoScan(input)) return null
  if (input.phase !== 'error' && input.phase !== 'timeout') return input.refreshInterval
  if (isDeterministicScanError(input.errCode)) return null
  const streak = Math.max(1, Math.trunc(Number(input.failureStreak) || 1))
  return Math.min(SCAN_BACKOFF_MAX_MS, SCAN_BACKOFF_BASE_MS * 2 ** (streak - 1))
}
