// T1-2 ServiceRegistry：服务快照聚合与身份（serviceId / sha256 fingerprint）
import { createHash } from 'node:crypto'
import type { LedgerEntry, Ownership, Service, Snapshot, WorkspaceLike } from './types'
import { displayNameOf, scanRaw, runCommandAsync, type CommandRunner } from './process-inspector'
import { redact } from './redaction'
import { classifyOwnership, type OwnershipContext } from './ownership'
import { classifyProtection, type ProtectionGuard } from './protection'

function sha256Hex(input: string): string {
  return createHash('sha256').update(input).digest('hex')
}

function isLocalhost(host: string): boolean {
  return host === '127.0.0.1' || host === '::1' || host === 'localhost'
}

/** 归属分组顺序（面板/工具一致：本次对话 → 工作区 → 本机其他 → 未知 → 受保护） */
const OWNERSHIP_RANK: Record<Ownership, number> = {
  'conversation-confirmed': 0,
  'workspace-inferred': 1,
  'other-local': 2,
  unknown: 3,
  protected: 4,
}

// 由 PID 聚合 listener，生成服务级快照（含归属、fingerprint）
export async function buildSnapshot(
  ledgers: LedgerEntry[],
  workspaces: WorkspaceLike[],
  commandRunner: CommandRunner = runCommandAsync,
  guard: ProtectionGuard = {},
  context: OwnershipContext = {},
  signal?: AbortSignal,
  commandTimeoutMs?: number,
): Promise<Snapshot> {
  const raw = await scanRaw(commandRunner, signal, commandTimeoutMs)

  // 按 PID 聚合 listener（保留 user，供受保护/高权限判定）
  const byPid = new Map<number, { host: string; port: number; protocol: string; user: string | null }[]>()
  for (const l of raw.listeners) {
    if (!byPid.has(l.pid)) byPid.set(l.pid, [])
    byPid.get(l.pid)!.push({ host: l.host, port: l.port, protocol: l.protocol, user: l.user })
  }

  const services: Service[] = []
  for (const [pid, listeners] of byPid) {
    const proc = raw.procs.get(pid)
    const command = proc ? proc.command : null
    const cwd = proc ? proc.cwd : null
    const startedAt = proc ? proc.startedAt : null
    const fpSource = [pid, startedAt, command || '', cwd || '', listeners.map((l) => l.host + ':' + l.port).sort().join(',')].join('|')
    const serviceId = 'svc_' + sha256Hex(fpSource).slice(0, 12)
    const cls = classifyOwnership({ cwd, command, startedAt }, ledgers, workspaces, context)
    const listenersFinal = listeners.map((l) => ({ ...l, url: isLocalhost(l.host) ? 'http://localhost:' + l.port : null }))
    const prot = classifyProtection({ pid, name: proc?.name, command, cwd, listeners }, guard)
    services.push({
      id: serviceId,
      status: 'running',
      ownership: prot.protected ? 'protected' : cls.ownership,
      confidence: cls.confidence,
      // 展示名取可读的进程名（App 名 / basename），完整命令仍在 commandSummary
      name: displayNameOf(command) ?? proc?.name ?? 'unknown',
      pid,
      processGroupId: proc?.pgid ?? null,
      parentPid: proc?.ppid ?? null,
      commandSummary: command ? redact(command)!.slice(0, 200) : null,
      cwd,
      startedAt,
      listeners: listenersFinal,
      restartable: !!cls.ledgerEntry,
      protected: prot.protected,
      ownershipEvidence: prot.protected ? [...prot.evidence, ...cls.evidence] : cls.evidence,
      fingerprint: 'sha256:' + sha256Hex(fpSource),
    })
  }

  // 稳定排序：先按归属档位，再按展示名（数字感知），最后按 pid 兜底
  services.sort((a, b) => {
    const byOwnership = OWNERSHIP_RANK[a.ownership] - OWNERSHIP_RANK[b.ownership]
    if (byOwnership !== 0) return byOwnership
    const byName = a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: 'base' })
    return byName !== 0 ? byName : a.pid - b.pid
  })
  return {
    scannedAt: Date.now(),
    count: services.length,
    services,
    partialWarnings: raw.partialWarnings,
    ledgerCount: ledgers.length,
    scanError: raw.scanError ?? null,
  }
}
