// T1-6 Lifecycle：停止/重启状态机与防护（M2 身份复核 + 组保护；M3 安全 argv 重放）
import { spawn } from 'node:child_process'
import type { ApiResult, Config, LedgerEntry, Snapshot, TimerLike } from './types'
import {
  displayNameOf,
  parseLsofFieldOutput,
  parsePsIdentity,
  runCommand,
  type CommandRunner,
  type PsIdentityRow,
} from './process-inspector'
import { classifyProtection, type ProtectionGuard } from './protection'
import { commandDigest, selectRestartEntry } from './ownership'
import { isSafeArgv, parseSafeArgv } from './argv'
import { REDACTED_FALLBACK, redact } from './redaction'

/** M2 复核命令：单 PID 三元组（pid / lstart / uid）+ 进程组全量枚举 */
export const PS_IDENTITY_ARGS = 'ps -ww -o pid=,ppid=,pgid=,uid=,user=,lstart=,command= -p '
export const PS_GROUP_ALL = 'ps -ww -ax -o pid=,ppid=,pgid=,uid=,user=,lstart=,command='
/** 进程组内最多允许枚举的成员数；超过即无法可靠判定保护状态（fail-closed） */
export const MAX_GROUP_MEMBERS = 512

export interface ArgvLaunchResult {
  ok: boolean
  code?: number
  message?: string
}

/** M3：argv 直放执行器（execFile/spawn，不经 shell）；可注入测试 */
export type ArgvRunner = (
  argv: readonly string[],
  options: { cwd: string; timeoutMs?: number },
) => ArgvLaunchResult | Promise<ArgvLaunchResult>

export interface LifecycleDeps {
  timer: TimerLike
  config: Config
  /** 带会话上下文的快照（M3：重启只用当前会话台账） */
  buildSnapshot: (sessionId?: string | null) => Promise<Snapshot>
  ledgerList: (sessionId?: string | null) => LedgerEntry[]
  logAction: (serviceId: string | null, action: string, result: string, code?: string | null) => void
  commandRunner?: CommandRunner
  argvRunner?: ArgvRunner
  /** 保护守卫（宿主 PID / Web 端口 / hostUid）；缺省保守为仅自身 PID */
  guard?: ProtectionGuard
}

function ok<T>(data: T): ApiResult<T> {
  return { ok: true, data }
}
function err(code: string, message: string): ApiResult<never> {
  return { ok: false, error: { code, message } }
}

/**
 * 变更操作前的 fail-closed 门禁：扫描不完整时拒绝任何 kill/restart。
 *
 * `buildSnapshot` 在 ps/lsof 失败时仍会返回快照（带 scanError / unverified 进程），
 * 这里必须先拦住整次操作——否则「扫描失败 → 服务列表为空」会被当成成功。
 */
function guardIncompleteScan(s: Snapshot): ApiResult<never> | null {
  if (s.scanError) {
    return err('SCAN_FAILED', '扫描不完整（' + s.scanError.code + '），已禁止变更操作，请稍后重试')
  }
  return null
}

/** 目标进程的保护状态是否已确认为「可操作」 */
function guardProtection(svc: Snapshot['services'][number]): ApiResult<never> | null {
  if (svc.protectionUnknown === true) {
    return err('PROTECTION_UNKNOWN', '无法判定该进程的保护状态，已禁止操作')
  }
  if (svc.protected) return err('PROTECTED_PROCESS', '该进程受保护，不能通过 Service Console 操作')
  return null
}

interface VerifyOk {
  ok: true
  /** kill 目标：`-pgid` 或 `pid` */
  target: string
  groupPids: number[]
}
interface VerifyErr {
  ok: false
  error: { code: string; message: string }
}

function hostUidOf(guard: ProtectionGuard): number | null {
  if (guard.hostUid !== undefined) return guard.hostUid
  return typeof process.getuid === 'function' ? process.getuid() : null
}

/**
 * M2 · 发信号前的身份与进程组复核。
 *
 * 1. 重新 `ps` 目标 PID，要求 `pid + lstart(startedAt) + uid` 与快照三元组完全一致
 *    （并交叉核对命令摘要，防止 exec 后换成另一个程序）；
 * 2. 目标必须是当前用户（hostUid）的进程（拒绝「DSH 以 root 运行却中止其他用户服务」）；
 * 3. 目标为进程组（`-pgid`）时枚举组内全部成员：含受保护/其他用户/系统进程/
 *    快照里受保护 PID/宿主 PID 任一即**拒绝整组操作**（`PROTECTED_GROUP`）；
 *    枚举失败或组过大一律 fail-closed。
 */
async function verifyTarget(deps: LifecycleDeps, svc: Snapshot['services'][number], snapshot: Snapshot): Promise<VerifyOk | VerifyErr> {
  const guard: ProtectionGuard = deps.guard ?? {}
  const hostUid = hostUidOf(guard)
  const run = deps.commandRunner || runCommand

  // 快照必须带齐身份三元组；缺失说明来源不完整（旧快照/坏数据）→ 拒绝
  if (
    typeof svc.uid !== 'number' || !Number.isFinite(svc.uid) ||
    typeof svc.startedAt !== 'number' || !Number.isFinite(svc.startedAt) ||
    !Number.isFinite(svc.pid) || svc.pid <= 0
  ) {
    return { ok: false, error: { code: 'TARGET_UNVERIFIED', message: '快照缺少 pid/lstart/uid 身份三元组，无法安全复核' } }
  }

  // ---------- 1) 目标 PID 三元组复核 ----------
  const identRes = await run(PS_IDENTITY_ARGS + String(svc.pid), 3000)
  if (identRes.code === 125) {
    return { ok: false, error: { code: 'TARGET_UNVERIFIED', message: '进程身份复核超时，已取消操作' } }
  }
  let rows: PsIdentityRow[] = []
  try {
    rows = parsePsIdentity(identRes.stdout)
  } catch {
    rows = []
  }
  const row = rows.find((r) => r.pid === svc.pid)
  if (row === undefined) {
    if (identRes.stderr.trim() === '' && (identRes.code === 0 || identRes.code === 1 || identRes.code === null)) {
      return { ok: false, error: { code: 'TARGET_GONE', message: '目标进程已结束' } }
    }
    return { ok: false, error: { code: 'TARGET_UNVERIFIED', message: '进程身份复核失败（ps 不可用）' } }
  }
  if (row.startedAt === null || row.startedAt !== svc.startedAt) {
    return { ok: false, error: { code: 'PID_REUSED', message: '进程启动时间已变化（PID 可能被复用），已取消操作' } }
  }
  if (row.uid === null || row.uid !== svc.uid) {
    return { ok: false, error: { code: 'PID_REUSED', message: '进程属主已变化（PID 可能被复用），已取消操作' } }
  }
  if (svc.commandDigest != null && svc.commandDigest !== '' && commandDigest(row.command) !== svc.commandDigest) {
    return { ok: false, error: { code: 'PID_REUSED', message: '进程命令已变化（可能已 exec），已取消操作' } }
  }
  if (hostUid !== null && row.uid !== hostUid) {
    return { ok: false, error: { code: 'NOT_OWNER', message: '目标进程不属于当前用户（uid ' + String(row.uid) + '），不能操作' } }
  }

  // ---------- 2) 单进程目标 ----------
  const pgid = svc.processGroupId
  const isGroup = typeof pgid === 'number' && Number.isFinite(pgid) && pgid > 0
  if (!isGroup) {
    return { ok: true, target: String(svc.pid), groupPids: [svc.pid] }
  }
  if (row.pgid !== pgid) {
    return { ok: false, error: { code: 'PID_REUSED', message: '目标进程组已变化，已取消操作' } }
  }

  // ---------- 3) 进程组全量枚举 + 组内含受保护进程检查 ----------
  const groupRes = await run(PS_GROUP_ALL, 5000)
  if (groupRes.code !== 0 || groupRes.stderr.trim() !== '') {
    return { ok: false, error: { code: 'PROTECTION_UNKNOWN', message: '无法枚举进程组成员，已禁止整组操作' } }
  }
  let allRows: PsIdentityRow[] = []
  try {
    allRows = parsePsIdentity(groupRes.stdout)
  } catch {
    allRows = []
  }
  const members = allRows.filter((m) => m.pgid === pgid)
  if (members.length === 0 || !members.some((m) => m.pid === svc.pid)) {
    return { ok: false, error: { code: 'TARGET_UNVERIFIED', message: '进程组枚举结果与目标不一致，已取消操作' } }
  }
  if (members.length > MAX_GROUP_MEMBERS) {
    return { ok: false, error: { code: 'PROTECTION_UNKNOWN', message: '进程组成员过多（>' + String(MAX_GROUP_MEMBERS) + '），无法可靠判定保护状态' } }
  }

  // 组内 cwd 交叉核对（lsof 只读；失败不直接放行已能从 ps 识别的保护项）
  const cwdByPid = new Map<number, string>()
  try {
    const cwdRes = await run('lsof -a -p ' + members.map((m) => m.pid).join(',') + ' -d cwd -Fpcn', 3000)
    if (cwdRes.code === 125) {
      return { ok: false, error: { code: 'PROTECTION_UNKNOWN', message: '进程组 cwd 复核超时，已禁止整组操作' } }
    }
    for (const g of parseLsofFieldOutput(cwdRes.stdout)) {
      if (g.cwd !== null) cwdByPid.set(g.pid, g.cwd)
    }
  } catch {
    /* cwd 只作补充证据；ps 的 uid/命令/pid 检查仍生效 */
  }

  const snapshotProtected = new Set<number>()
  for (const x of snapshot.services) {
    if (x.protected === true || x.protectionUnknown === true) snapshotProtected.add(x.pid)
  }
  const guardPids = new Set<number>([...(guard.protectedPids ?? []), ...snapshotProtected])
  const protectedMembers: { pid: number; reasons: string[] }[] = []
  for (const m of members) {
    const reasons: string[] = []
    if (guardPids.has(m.pid)) reasons.push('protected pid')
    const prot = classifyProtection(
      {
        pid: m.pid,
        uid: m.uid,
        name: displayNameOf(m.command),
        command: m.command,
        cwd: cwdByPid.get(m.pid) ?? null,
        // 用伪监听项把「root 进程」送进同一套 classifyProtection（端口 -1 不命中保护端口）
        listeners: m.uid === 0 || m.user === 'root' ? [{ port: -1, user: 'root' }] : [],
      },
      { ...guard, hostUid, protectedPids: [...guardPids] },
    )
    reasons.push(...prot.evidence)
    if (reasons.length === 0) continue
    if (m.pid === svc.pid) {
      return { ok: false, error: { code: 'PROTECTED_PROCESS', message: '目标进程当前受保护（' + [...new Set(reasons)].join('; ') + '），已取消操作' } }
    }
    protectedMembers.push({ pid: m.pid, reasons: [...new Set(reasons)] })
  }
  if (protectedMembers.length > 0) {
    const detail = protectedMembers.slice(0, 5).map((p) => 'pid ' + String(p.pid) + ': ' + p.reasons.join(', ')).join(' | ')
    return {
      ok: false,
      error: {
        code: 'PROTECTED_GROUP',
        message: '进程组 ' + String(pgid) + ' 内含受保护进程（' + detail + '），已拒绝整组操作',
      },
    }
  }
  return { ok: true, target: '-' + String(pgid), groupPids: members.map((m) => m.pid) }
}

/**
 * M3 · 默认 argv 直放执行器：`spawn(argv[0], argv.slice(1), { cwd, detached, stdio:'ignore' })`，
 * 不经 `/bin/sh -c`；`detached: true` 让重启后的服务拥有独立进程组，后续组操作不会误伤宿主。
 */
export function launchArgv(argv: readonly string[], options: { cwd: string; timeoutMs?: number }): Promise<ArgvLaunchResult> {
  return new Promise((resolve) => {
    let settled = false
    const finish = (result: ArgvLaunchResult): void => {
      if (settled) return
      settled = true
      clearTimeout(timer)
      resolve(result)
    }
    const timer = setTimeout(() => finish({ ok: false, message: 'spawn timed out' }), options.timeoutMs ?? 3000)
    timer.unref?.()
    try {
      const child = spawn(argv[0] as string, argv.slice(1), {
        cwd: options.cwd,
        detached: true,
        stdio: 'ignore',
        env: process.env,
      })
      child.once('error', (error: Error) => finish({ ok: false, message: String(error?.message ?? error) }))
      child.once('spawn', () => {
        try { child.unref() } catch { /* ignore */ }
        finish({ ok: true, code: 0 })
      })
    } catch (error) {
      finish({ ok: false, message: String((error as Error)?.message ?? error) })
    }
  })
}

/**
 * 停止服务：
 * 快照 → scan/protection 门禁 → **M2 身份/进程组复核** → SIGTERM → 轮询 →
 * （forceKill 时再次复核后）SIGKILL。复核失败绝不发信号。
 */
export async function stopService(
  deps: LifecycleDeps,
  serviceId: string,
  mode?: string,
  sessionId?: string | null,
): Promise<ApiResult<{ result: string }>> {
  const s = await deps.buildSnapshot(sessionId ?? null)
  const incomplete = guardIncompleteScan(s)
  if (incomplete) return incomplete
  const svc = s.services.find((x) => x.id === serviceId)
  if (!svc) return err('TARGET_GONE', '该服务已结束，列表已刷新')
  const blocked = guardProtection(svc)
  if (blocked) return blocked

  const verified = await verifyTarget(deps, svc, s)
  if (!verified.ok) {
    deps.logAction(serviceId, 'stop', 'refused', verified.error.code)
    return { ok: false, error: verified.error }
  }
  const run = deps.commandRunner || runCommand
  await run('kill -TERM ' + verified.target, 3000)
  const deadline = Date.now() + (deps.config.gracefulTimeout || 3000)
  while (Date.now() < deadline) {
    await deps.timer.timeout(400)
    const re = await deps.buildSnapshot(sessionId ?? null)
    // 扫描不完整不能证明「服务已消失」，继续等待/交由超时分支处理
    if (re.scanError) continue
    if (!re.services.some((x) => x.id === serviceId)) {
      deps.logAction(serviceId, 'stop', 'stopped')
      return ok({ result: 'stopped' })
    }
  }
  if (deps.config.forceKill) {
    // KILL 前再复核一次：等待窗口内 PID 可能被复用/进程组可能变化
    const again = await verifyTarget(deps, svc, s)
    if (!again.ok) {
      if (again.error.code === 'TARGET_GONE') {
        deps.logAction(serviceId, 'stop', 'stopped')
        return ok({ result: 'stopped' })
      }
      deps.logAction(serviceId, 'stop', 'refused', again.error.code)
      return { ok: false, error: again.error }
    }
    await run('kill -KILL ' + again.target, 3000)
    deps.logAction(serviceId, 'stop', 'force-killed')
    return ok({ result: 'force-killed' })
  }
  deps.logAction(serviceId, 'stop', 'timeout', 'GRACEFUL_TIMEOUT')
  return err('GRACEFUL_TIMEOUT', '服务未在等待时间内退出，可重试或在设置允许时强制终止')
}

/**
 * 重启服务（M3）：
 * 1. 要求**当前会话**（server-verified 传入的 sessionId），会话内台账 + 目录边界 +
 *    时间窗 + **运行中进程命令摘要 === 台账记录**；不一致 → RESTART_MISMATCH；
 * 2. 台账必须带安全 argv（无 shell 语法/无凭据），否则拒绝重放（RESTART_UNSAFE）；
 * 3. 先走 stopService（含 M2 复核），再用 argv 直放（不经 /bin/sh）。
 */
export async function restartService(
  deps: LifecycleDeps,
  serviceId: string,
  sessionId?: string | null,
): Promise<ApiResult<{ result: string; command?: string }>> {
  const sid = typeof sessionId === 'string' && sessionId !== '' ? sessionId : null
  const s = await deps.buildSnapshot(sid)
  const incomplete = guardIncompleteScan(s)
  if (incomplete) return incomplete
  const svc = s.services.find((x) => x.id === serviceId)
  if (!svc) return err('TARGET_GONE', '该服务已结束，列表已刷新')
  const blocked = guardProtection(svc)
  if (blocked) return blocked
  if (sid === null) {
    deps.logAction(serviceId, 'restart', 'refused', 'RESTART_UNSAFE')
    return err('RESTART_UNSAFE', '无法确认当前会话，不能安全重启')
  }

  // 与 buildSnapshot 同一份选择逻辑（不信任客户端传来的 restartable 字段）
  const digest = svc.commandDigest ?? commandDigest(svc.commandSummary)
  const selection = selectRestartEntry({ cwd: svc.cwd, startedAt: svc.startedAt, commandDigest: digest }, deps.ledgerList(sid), sid)
  if (selection.reason === 'command-mismatch') {
    deps.logAction(serviceId, 'restart', 'refused', 'RESTART_MISMATCH')
    return err('RESTART_MISMATCH', '运行中的命令与本次对话的启动记录不一致，不能安全重启')
  }
  if (selection.reason !== 'ok' || selection.entry === null) {
    deps.logAction(serviceId, 'restart', 'refused', 'RESTART_UNSAFE')
    const why = selection.reason === 'unsafe-argv'
      ? '启动命令包含 shell 语法或凭据，未记录可安全重放的 argv，已拒绝重启'
      : '缺少与本次对话一致的安全启动记录，不能重启'
    return err('RESTART_UNSAFE', why)
  }
  const entry = selection.entry
  const argv = entry.argv
  if (!isSafeArgv(argv)) {
    deps.logAction(serviceId, 'restart', 'refused', 'RESTART_UNSAFE')
    return err('RESTART_UNSAFE', '台账 argv 校验失败，已拒绝重启')
  }
  // argv 必须与记录命令严格对应（防旧 checkpoint / 被篡改状态夹带额外参数）
  const reparsed = parseSafeArgv(entry.command)
  if (reparsed === null || reparsed.length !== argv.length || reparsed.some((t, i) => t !== argv[i])) {
    deps.logAction(serviceId, 'restart', 'refused', 'RESTART_UNSAFE')
    return err('RESTART_UNSAFE', '台账 argv 与记录命令不一致，已拒绝重启')
  }
  const cwd = entry.cwd
  if (typeof cwd !== 'string' || cwd === '') {
    deps.logAction(serviceId, 'restart', 'refused', 'RESTART_UNSAFE')
    return err('RESTART_UNSAFE', '缺少安全的工作目录记录，不能重启')
  }

  const stopped = await stopService(deps, serviceId, 'graceful', sid)
  if (!stopped.ok && stopped.error?.code !== 'TARGET_GONE') return stopped

  const launcher = deps.argvRunner ?? launchArgv
  let launched: ArgvLaunchResult
  try {
    launched = await launcher(argv, { cwd, timeoutMs: 3000 })
  } catch (error) {
    launched = { ok: false, message: String((error as Error)?.message ?? error) }
  }
  if (!launched.ok) {
    deps.logAction(serviceId, 'restart', 'failed', 'START_FAILED')
    return err('START_FAILED', '启动命令未能执行' + (launched.message ? '：' + launched.message : ''))
  }
  deps.logAction(serviceId, 'restart', 'started')
  return ok({ result: 'started', command: redact(entry.command) ?? REDACTED_FALLBACK })
}
