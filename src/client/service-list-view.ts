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

/** 归属 → 主题色（两处 UI 共用，避免各写一份） */
export const OWNERSHIP_COLOR: Record<Ownership, string> = {
  'conversation-confirmed': 'var(--dsw-alias-state-success-primary, #4ade80)',
  'workspace-inferred': 'var(--dsw-alias-state-warn-primary, #fbbf24)',
  'other-local': 'var(--dsw-alias-label-secondary, #94a3b8)',
  unknown: 'var(--dsw-alias-state-error-primary, #f87171)',
  protected: 'var(--dsw-alias-state-error-primary, #f87171)',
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

/** 单行投影：缺 id 的行直接丢弃（没有稳定 key 无法渲染，也无法操作） */
function projectRow(value: unknown): ServiceListRow | null {
  const raw = asRecord(value)
  if (raw === null) return null
  const id = typeof raw.id === 'string' ? raw.id : ''
  if (id === '') return null
  const name = typeof raw.name === 'string' && raw.name !== '' ? raw.name : id
  const url = typeof raw.url === 'string' && /^https?:\/\//i.test(raw.url) ? raw.url.slice(0, 2048) : null
  return {
    id,
    name: name.slice(0, 200),
    ports: typeof raw.ports === 'string' ? raw.ports.slice(0, 200) : '',
    ownership: ownershipOf(raw.ownership),
    protected: raw.protected === true,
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
  const services = Array.isArray(raw.services) ? raw.services : null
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
