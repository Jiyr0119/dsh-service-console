// T1-4 Ownership：归属评分与风险分级（纯函数可单测）
import type { LedgerEntry, Ownership, WorkspaceLike } from './types'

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
const LEDGER_WINDOW_MS = 10 * 60 * 1000

export function classifyOwnership(
  proc: { cwd: string | null; command: string | null; startedAt: number | null },
  ledgers: LedgerEntry[],
  workspaces: WorkspaceLike[],
  context: OwnershipContext = {},
): OwnershipResult {
  const cwd = proc.cwd
  const command = proc.command || ''
  const evidence: string[] = []
  let ownership: Ownership = 'unknown'
  let confidence: 'confirmed' | 'inferred' | 'unknown' = 'unknown'
  let ledgerEntry: LedgerEntry | null = null

  if (cwd && ledgers.length > 0) {
    const inWindow = (l: LedgerEntry): boolean =>
      Boolean(l.cwd) && cwd.indexOf(l.cwd as string) === 0 && proc.startedAt !== null && Math.abs(proc.startedAt - l.at) < LEDGER_WINDOW_MS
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
    const ws = workspaces.find((w) => w && w.path && cwd.indexOf(w.path) === 0)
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
