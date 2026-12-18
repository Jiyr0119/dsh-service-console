/**
 * service_list 的呈现投影（纯函数，无 React / 无 DOM）
 *
 * 模型工具 `service_list` 的 `output.presentationMeta` 会随会话日志**持久化**，
 * 因此这里把它当作**不可信输入**：旧会话（无 meta）、被截断的记录、未来版本新增
 * 字段、手工篡改都可能出现。任何坏形状都必须降级成可见的纯文本行，绝不抛错
 * ——toolview 组件抛错会让该 key 的整行粘性空白（框架放弃该 entry）。
 */
import type { Ownership } from '../host/types'
import type { ConsoleKey } from './dictionaries'
import type { TagTone } from '@deepseek-ai/dsh-client-ui-primitives'

/** 卡片最多展示多少行（meta 由宿主限长，这里再兜一次，防止回放旧数据） */
export const MAX_CARD_ROWS = 20

/** 与 host/types.ts 的 Ownership 联合一致（运行时无从推导，靠单测对齐） */
const OWNERSHIP_LEVELS: readonly Ownership[] = [
  'conversation-confirmed',
  'workspace-inferred',
  'other-local',
  'unknown',
  'protected',
]

/**
 * 归属 → 主题色（两处 UI 共用，避免各写一份）。
 *
 * 成功/告警两档在同色系里混入 label-primary（浅色主题里它接近黑、深色里接近白），
 * 让 6px 圆点在浅色底上也达到图形对比 3:1（平台 success-primary 白底仅 2.28:1）。
 */
export const OWNERSHIP_COLOR: Record<Ownership, string> = {
  'conversation-confirmed': 'color-mix(in srgb, var(--dsw-alias-state-success-primary, #4ade80) 60%, var(--dsw-alias-label-primary, #e8e8e8))',
  'workspace-inferred': 'var(--dsw-alias-state-business-primary, #4176e6)',
  'other-local': 'var(--dsw-alias-label-tertiary, #94a3b8)',
  unknown: 'color-mix(in srgb, var(--dsw-alias-state-warn-primary, #e7b85d) 60%, var(--dsw-alias-label-primary, #e8e8e8))',
  // 受保护不是错误：用中性灰表达「只读」，避免整屏红色告警
  protected: 'var(--dsw-alias-label-tertiary, #94a3b8)',
}

/**
 * 归属徽标的 tone：统一 `neutral`。
 *
 * 平台 Tag 的语义色（success/warning/danger）在浅色主题下实测对比度不足
 * （success 2.09:1 / warning 1.96:1 / danger 3.80:1，均低于 AA 4.5:1），
 * 而 `neutral` 为 5.36:1。归属的细粒度语义由前面的彩色圆点承担（装饰性）。
 */
export const OWNERSHIP_TONE: Record<Ownership, TagTone> = {
  'conversation-confirmed': 'neutral',
  'workspace-inferred': 'neutral',
  'other-local': 'neutral',
  unknown: 'neutral',
  protected: 'neutral',
}

/** 归属 → 词典键 */
export const OWNERSHIP_KEY: Record<Ownership, ConsoleKey> = {
  'conversation-confirmed': 'own.conversation',
  'workspace-inferred': 'own.workspace',
  'other-local': 'own.other',
  unknown: 'own.unknown',
  protected: 'own.protected',
}

/** API 字符串 → 归属级别（未知值降级 unknown，不炸 UI） */
export function ownershipLevel(value: string): Ownership {
  return (OWNERSHIP_LEVELS as readonly string[]).includes(value) ? (value as Ownership) : 'unknown'
}

export interface ServiceListRow {
  id: string
  name: string
  /** 逗号分隔的端口（与工具输出同形） */
  ports: string
  ownership: Ownership
  protected: boolean
  /** 保护状态无法判定（宿主扫描不完整；卡片显示「无法判定」而不是「受保护」） */
  protectionUnknown?: boolean
  /** 能否安全重启（meta 缺失时保守为 false：不提供重启入口） */
  restartable: boolean
  /** 可打开的 localhost URL；非本机监听 / 旧 meta 为 null */
  url: string | null
}

export interface ServiceListViewModel {
  /** 扫描时刻（epoch ms）；缺失或非法时为 null */
  scannedAt: number | null
  /** 过滤前总数 */
  total: number
  /** 实际返回数 */
  count: number
  /** 有界行（≤ MAX_CARD_ROWS） */
  rows: ServiceListRow[]
  /** 被截断的行数（count - rows.length，≥0） */
  truncated: number
}

function asRecord(value: unknown): Record<string, unknown> | null {
  return typeof value === 'object' && value !== null ? (value as Record<string, unknown>) : null
}

function finiteNumber(value: unknown): number | null {
  return typeof value === 'number' && Number.isFinite(value) ? value : null
}

function ownershipOf(value: unknown): Ownership {
  return typeof value === 'string' && (OWNERSHIP_LEVELS as readonly string[]).includes(value)
    ? (value as Ownership)
    : 'unknown'
}

/** 允许打开的主机名：只认本机回环（meta 可被篡改，不能让卡片变成钓鱼链接） */
const LOOPBACK_HOSTS = new Set(['localhost', '127.0.0.1', '::1', '[::1]'])

/**
 * 只接受 http(s) + 回环主机；其余（含 `javascript:`、`data:`、外部域名）一律 null。
 * @param value meta 里的 url 字段（unknown）
 */
export function safeServiceUrl(value: unknown): string | null {
  if (typeof value !== 'string' || value === '' || value.length > 2048) return null
  let parsed: URL
  try {
    parsed = new URL(value)
  } catch {
    return null
  }
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return null
  // 返回原串（已校验），保留用户/宿主写入时的端口与路径形态
  return LOOPBACK_HOSTS.has(parsed.hostname.toLowerCase()) ? value : null
}

/** 单行投影：缺 id 的行直接丢弃（没有稳定 key 无法渲染，也无法操作） */
function projectRow(value: unknown): ServiceListRow | null {
  const raw = asRecord(value)
  if (raw === null) return null
  const id = typeof raw.id === 'string' ? raw.id : ''
  if (id === '') return null
  const name = typeof raw.name === 'string' && raw.name !== '' ? raw.name : id
  const url = safeServiceUrl(raw.url)
  return {
    id,
    name: name.slice(0, 200),
    ports: typeof raw.ports === 'string' ? raw.ports.slice(0, 200) : '',
    ownership: ownershipOf(raw.ownership),
    protected: raw.protected === true,
    protectionUnknown: raw.protectionUnknown === true,
    restartable: raw.restartable === true,
    url,
  }
}

/**
 * `presentationMeta` → 卡片视图模型。
 * @param meta 持久化的 meta（`unknown`：旧会话可能没有，或形状已变）
 * @returns 可渲染模型；`null` 表示「没有可用 meta」，调用方应回退到纯文本内容
 */
export function projectServiceListMeta(meta: unknown): ServiceListViewModel | null {
  const raw = asRecord(meta)
  if (raw === null) return null
  // 只认自有属性：meta 来自持久化日志，`__proto__`/原型链注入不得被当作数据
  const services = Object.hasOwn(raw, 'services') && Array.isArray(raw.services) ? (raw.services as unknown[]) : null
  if (services === null) return null
  const rows: ServiceListRow[] = []
  for (const entry of services) {
    if (rows.length >= MAX_CARD_ROWS) break
    const row = projectRow(entry)
    if (row !== null) rows.push(row)
  }
  const total = finiteNumber(raw.total) ?? rows.length
  const count = finiteNumber(raw.count) ?? rows.length
  return {
    scannedAt: finiteNumber(raw.scannedAt),
    total: Math.max(total, rows.length),
    count: Math.max(count, rows.length),
    rows,
    truncated: Math.max(Math.max(count, rows.length) - rows.length, 0),
  }
}

/** 端口去重后的一行摘要片段（最多 6 个，避免撑爆行宽）；语言无关 */
export function serviceListPorts(model: ServiceListViewModel): string {
  const ports: string[] = []
  for (const row of model.rows) {
    for (const port of row.ports.split(',')) {
      const p = port.trim()
      if (p !== '' && !ports.includes(p)) ports.push(p)
      if (ports.length >= 6) break
    }
    if (ports.length >= 6) break
  }
  return ports.length > 0 ? ':' + ports.join(' :') : ''
}

/** 行是否可执行生命周期操作（与面板同一判定：受保护目标只读） */
export function canControlService(row: ServiceListRow): boolean {
  return !row.protected
}

// =====================================================================
//  M3：composer 常驻 pill 的选择逻辑（纯函数，供单测覆盖，组件只做渲染）
// =====================================================================

/** 会话 dock 一次最多展示多少行（扫描结果再大也只渲染这些，防止撑爆输入区） */
export const MAX_DOCK_ROWS = 20

/** 扫描接口返回的服务行（会话 dock / 旧 pill 共用） */
export interface ScanServiceLike {
  id: string
  name: string
  ownership: Ownership
  protected: boolean
  /** 保护状态无法判定（宿主扫描不完整；UI 显示「无法判定」而不是「已保护」） */
  protectionUnknown?: boolean
  /** 逗号分隔端口 */
  ports: string
  /** 进程 pid（缺失为 0，仅用于展示） */
  pid: number
  /** 是否具备安全重启条件（宿主台账里有启动命令） */
  restartable: boolean
  /** 可打开的本地 URL（有端口时按 localhost 生成；没有端口为 null） */
  url: string | null
}

export interface SessionPillModel {
  /** 本会话名下的服务数 */
  count: number
  /** 去重后的端口片段（`:3000 :5173`，最多 4 个） */
  ports: string
}

/**
 * 从一次扫描快照里挑出「属于本会话」的服务。
 * 归属判定在宿主完成（scan 带 sessionId 时按台账 sessionKey 收窄），
 * 这里只做防御式读取：坏行丢弃，未知归属不计数。
 * @param services 扫描接口的 `data.services`（不可信：可能缺失/坏形状）
 */
export function selectSessionServices(services: unknown): ScanServiceLike[] {
  if (!Array.isArray(services)) return []
  const rows: ScanServiceLike[] = []
  for (const entry of services) {
    const raw = asRecord(entry)
    if (raw === null) continue
    const id = typeof raw.id === 'string' ? raw.id : ''
    if (id === '') continue
    // 只认自有属性（日志/metadata 可能被注入原型链）
    if (!Object.hasOwn(raw, 'ownership') || raw.ownership !== 'conversation-confirmed') continue
    const listeners = Array.isArray(raw.listeners) ? raw.listeners : []
    const ports = listeners
      .map((l) => {
        const rec = asRecord(l)
        return rec !== null && typeof rec.port === 'number' && Number.isFinite(rec.port) ? String(rec.port) : ''
      })
      .filter((p) => p !== '')
      .join(', ')
    const firstPort = ports.split(',')[0]?.trim() ?? ''
    rows.push({
      id,
      name: typeof raw.name === 'string' && raw.name !== '' ? raw.name.slice(0, 200) : id,
      ownership: 'conversation-confirmed',
      protected: raw.protected === true,
      protectionUnknown: raw.protectionUnknown === true,
      ports,
      pid: typeof raw.pid === 'number' && Number.isFinite(raw.pid) ? raw.pid : 0,
      // 只认宿主明确给出的 restartable；缺失/坏形状一律保守为 false（不提供重启入口）
      restartable: raw.restartable === true,
      // 端口是本机监听扫描出来的；localhost 一定指向本机，跳转安全且语言无关
      url: firstPort === '' ? null : 'http://localhost:' + firstPort,
    })
    if (rows.length >= MAX_DOCK_ROWS) break
  }
  return rows
}

/**
 * 本会话服务摘要；`count === 0` 时 pill 不渲染。
 * @param services `selectSessionServices` 的结果
 */
export function summarizeSessionServices(services: readonly ScanServiceLike[]): SessionPillModel {
  const ports: string[] = []
  for (const row of services) {
    for (const port of row.ports.split(',')) {
      const p = port.trim()
      if (p !== '' && !ports.includes(p)) ports.push(p)
      if (ports.length >= 4) break
    }
    if (ports.length >= 4) break
  }
  return {
    count: services.length,
    ports: ports.length > 0 ? ':' + ports.join(' :') : '',
  }
}
