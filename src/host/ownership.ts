// T1-4 Ownership：归属评分与风险分级（纯函数可单测）
import { isAbsolute, relative, resolve, sep } from 'node:path'
import { createHash } from 'node:crypto'
import type { LedgerEntry, Ownership, WorkspaceLike } from './types'
import { parseSafeArgv, isSafeArgv } from './argv'
import { redact } from './redaction'

export interface OwnershipResult {
  ownership: Ownership
  confidence: 'confirmed' | 'inferred' | 'unknown'
  evidence: string[]
  ledgerEntry: LedgerEntry | null
}

/** 归属判定的会话上下文（缺省时保持 0.7.x 的启发式行为） */
export interface OwnershipContext {
  /**
   * 当前会话 id。提供时，只有 `sessionKey` 相等的台账条目才能确认「本次对话」；
   * 同一工作区里**另一个会话**起的服务最多降级为「工作区推断」。
   */
  sessionId?: string | null
}

const SYSTEM_CWD_RE = /^(\/usr\/|\/System\/|\/Library\/|\/bin\/|\/sbin\/|\/private\/)/
export const LEDGER_WINDOW_MS = 10 * 60 * 1000

/**
 * 路径包含（含目录边界）：`/ws` 不包含 `/ws-other`。
 * 用 path.relative 而不是前缀匹配；解析失败/跨盘/相对路径一律 false（fail-closed）。
 */
export function isPathWithin(child: string | null | undefined, parent: string | null | undefined): boolean {
  if (typeof child !== 'string' || typeof parent !== 'string') return false
  if (child === '' || parent === '') return false
  let rel: string
  try {
    rel = relative(resolve(parent), resolve(child))
  } catch {
    return false
  }
  if (rel === '') return true
  if (isAbsolute(rel)) return false
  return rel !== '..' && !rel.startsWith('..' + sep)
}

/** 归一化命令文本（仅用于比较，不用于展示/执行） */
export function normalizeCommand(command: string | null | undefined): string {
  return typeof command === 'string' ? command.trim().replace(/\s+/g, ' ') : ''
}

/**
 * 命令摘要（不透明 hash）：先脱敏再归一化，最后 sha256。运行中命令与台账记录
 * 都走同一脱敏，比较不会因密钥值不同而误判；脱敏失败返回空串（永不回退原文，
 * 不匹配即不重启）。结果可安全外传（不含命令原文）。
 */
export function commandDigest(command: string | null | undefined): string {
  if (typeof command !== 'string' || command.trim() === '') return ''
  let safe: string | null
  try {
    safe = redact(command)
  } catch {
    return ''
  }
  if (typeof safe !== 'string') return ''
  const normalized = normalizeCommand(safe)
  if (normalized === '') return ''
  return 'sha256:' + createHash('sha256').update(normalized).digest('hex')
}

export interface ServiceIdentityLike {
  cwd?: string | null
  startedAt?: number | null
  /** 运行中进程的脱敏命令摘要（owner.ts 计算；见 buildSnapshot） */
  commandDigest?: string | null
}

export type RestartReason =
  | 'ok'
  | 'session-required'
  | 'no-entry'
  | 'command-mismatch'
  | 'unsafe-argv'
  | 'unsafe-cwd'

export interface RestartSelection {
  entry: LedgerEntry | null
  reason: RestartReason
}

function argvMatchesRecorded(entry: LedgerEntry): boolean {
  if (!isSafeArgv(entry.argv)) return false
  const reparsed = parseSafeArgv(entry.command)
  if (reparsed === null) return false
  if (reparsed.length !== entry.argv.length) return false
  for (let i = 0; i < reparsed.length; i += 1) if (reparsed[i] !== entry.argv[i]) return false
  return true
}

/**
 * M3 · 选择可安全重启的台账条目。
 *
 * 必须同时满足：
 * 1. 当前会话归属：`entry.sessionKey === sessionId`（无会话身份一律不可重启）；
 * 2. 目录边界：svc.cwd 在 entry.cwd 之内（`/ws` ≠ `/ws-other`）；
 * 3. 启动时间窗：进程 startedAt 与台账 at 都在 10 分钟窗口内；
 * 4. 命令一致：运行中进程的脱敏命令摘要 === 台账记录摘要；
 * 5. 重放安全：台账带合法 argv，且 argv 与记录命令严格对应（无 shell 语法/凭据）。
 *
 * 返回原因供上层区分 RESTART_UNSAFE / RESTART_MISMATCH。
 */
export function selectRestartEntry(
  svc: ServiceIdentityLike,
  ledgers: readonly LedgerEntry[],
  sessionId: string | null | undefined,
): RestartSelection {
  if (typeof sessionId !== 'string' || sessionId === '') return { entry: null, reason: 'session-required' }
  if (typeof svc.cwd !== 'string' || svc.cwd === '' || typeof svc.startedAt !== 'number' || !Number.isFinite(svc.startedAt)) {
    return { entry: null, reason: 'no-entry' }
  }
  const candidates = ledgers.filter((l) =>
    l.sessionKey === sessionId &&
    isPathWithin(svc.cwd, l.cwd) &&
    Number.isFinite(l.at) &&
    Math.abs(svc.startedAt as number - l.at) < LEDGER_WINDOW_MS,
  )
  if (candidates.length === 0) return { entry: null, reason: 'no-entry' }
  const digest = svc.commandDigest ?? ''
  const matching = digest === '' ? [] : candidates.filter((l) => commandDigest(l.command) === digest)
  if (matching.length === 0) return { entry: null, reason: 'command-mismatch' }
  // 多条同命令记录时优先取最近一条；argv/cwd 不安全的记录不会被选中
  const ordered = matching.slice().sort((a, b) => b.at - a.at)
  let sawUnsafeArgv = false
  for (const entry of ordered) {
    if (typeof entry.cwd !== 'string' || !isAbsolute(entry.cwd)) continue
    if (!argvMatchesRecorded(entry)) { sawUnsafeArgv = true; continue }
    return { entry, reason: 'ok' }
  }
  if (sawUnsafeArgv) return { entry: null, reason: 'unsafe-argv' }
  return { entry: null, reason: 'unsafe-cwd' }
}

export function classifyOwnership(
  proc: { cwd: string | null; command: string | null; startedAt: number | null },
  ledgers: LedgerEntry[],
  workspaces: WorkspaceLike[],
  context: OwnershipContext = {},
): OwnershipResult {
  const cwd = proc.cwd
  const evidence: string[] = []
  let ownership: Ownership = 'unknown'
  let confidence: 'confirmed' | 'inferred' | 'unknown' = 'unknown'
  let ledgerEntry: LedgerEntry | null = null

  if (cwd && ledgers.length > 0) {
    const inWindow = (l: LedgerEntry): boolean =>
      Boolean(l.cwd) && isPathWithin(cwd, l.cwd) && proc.startedAt !== null && Math.abs(proc.startedAt - l.at) < LEDGER_WINDOW_MS
    const sessionId = context.sessionId ?? null
    // 同一会话的条目优先：台账数组里外会话条目可能排在前面，直接 find 会误判成「另一会话」
    const candidate =
      (sessionId === null ? undefined : ledgers.find((l) => l.sessionKey === sessionId && inWindow(l))) ??
      ledgers.find(inWindow) ??
      null
    // 提供会话 id 时按台账的 sessionKey 收窄：另一会话的同工作区启动记录
    // （10 分钟窗口内的巧合）不得算作「本次对话」。
    const foreignSession = candidate !== null && sessionId !== null && candidate.sessionKey !== null && candidate.sessionKey !== sessionId
    if (foreignSession) {
      evidence.push('launch ledger entry belongs to another session: ' + String(candidate!.sessionKey).slice(0, 16))
    } else {
      ledgerEntry = candidate
    }
  }
  if (ledgerEntry) {
    ownership = 'conversation-confirmed'
    confidence = 'confirmed'
    evidence.push('matched session launch ledger: ' + (ledgerEntry.redacted || ledgerEntry.command).slice(0, 60))
  } else if (cwd && workspaces.length > 0) {
    const ws = workspaces.find((w) => w && w.path && isPathWithin(cwd, w.path))
    if (ws) {
      ownership = 'workspace-inferred'
      confidence = 'inferred'
      evidence.push('cwd under workspace: ' + ws.path)
    }
  } else if (cwd && !SYSTEM_CWD_RE.test(cwd)) {
    ownership = 'other-local'
    confidence = 'inferred'
    evidence.push('local cwd not in workspace: ' + cwd)
  } else {
    evidence.push('cannot confirm origin (cwd or command unavailable)')
  }
  return { ownership, confidence, evidence, ledgerEntry }
}
