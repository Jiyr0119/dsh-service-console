// T1-6 Lifecycle：停止/重启状态机与防护（PID 复用校验、优雅超时、强制终止开关）
import type { ApiResult, Config, LedgerEntry, Snapshot, TimerLike } from './types'
import { runCommand, shellQuote, type CommandRunner } from './process-inspector'
import { redact } from './redaction'

export interface LifecycleDeps {
  timer: TimerLike
  config: Config
  buildSnapshot: () => Promise<Snapshot>
  ledgerList: () => LedgerEntry[]
  logAction: (serviceId: string | null, action: string, result: string, code?: string | null) => void
  commandRunner?: CommandRunner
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

export async function stopService(deps: LifecycleDeps, serviceId: string, mode?: string): Promise<ApiResult<{ result: string }>> {
  const s = await deps.buildSnapshot()
  const incomplete = guardIncompleteScan(s)
  if (incomplete) return incomplete
  const svc = s.services.find((x) => x.id === serviceId)
  if (!svc) return err('TARGET_GONE', '该服务已结束，列表已刷新')
  const blocked = guardProtection(svc)
  if (blocked) return blocked
  // 进程组优先
  const target = svc.processGroupId ? '-' + svc.processGroupId : String(svc.pid)
  const run = deps.commandRunner || runCommand
  await run('kill -TERM ' + target, 3000)
  const deadline = Date.now() + (deps.config.gracefulTimeout || 3000)
  while (Date.now() < deadline) {
    await deps.timer.timeout(400)
    const re = await deps.buildSnapshot()
    // 扫描不完整不能证明「服务已消失」，继续等待/交由超时分支处理
    if (re.scanError) continue
    if (!re.services.some((x) => x.id === serviceId)) {
      deps.logAction(serviceId, 'stop', 'stopped')
      return ok({ result: 'stopped' })
    }
  }
  if (deps.config.forceKill) {
    await (deps.commandRunner || runCommand)('kill -KILL ' + target, 3000)
    deps.logAction(serviceId, 'stop', 'force-killed')
    return ok({ result: 'force-killed' })
  }
  deps.logAction(serviceId, 'stop', 'timeout', 'GRACEFUL_TIMEOUT')
  return err('GRACEFUL_TIMEOUT', '服务未在等待时间内退出，可重试或在设置允许时强制终止')
}

export async function restartService(deps: LifecycleDeps, serviceId: string): Promise<ApiResult<{ result: string; command?: string }>> {
  const s = await deps.buildSnapshot()
  const incomplete = guardIncompleteScan(s)
  if (incomplete) return incomplete
  const svc = s.services.find((x) => x.id === serviceId)
  if (!svc) return err('TARGET_GONE', '该服务已结束，列表已刷新')
  const blocked = guardProtection(svc)
  if (blocked) return blocked
  if (!svc.restartable) return err('RESTART_UNSAFE', '缺少安全复现启动所需的信息，不能重启')
  const entry = deps.ledgerList().find((l) => svc.cwd && l.cwd && svc.cwd.indexOf(l.cwd) === 0)
  if (!entry) return err('RESTART_UNSAFE', '缺少启动命令记录，不能重启')
  const stopped = await stopService(deps, serviceId, 'graceful')
  if (!stopped.ok && stopped.error?.code !== 'TARGET_GONE') return stopped
  const cmd = 'cd ' + shellQuote(entry.cwd || '.') + ' && ' + entry.command
  await (deps.commandRunner || runCommand)(cmd + ' >/dev/null 2>&1 &', 3000)
  deps.logAction(serviceId, 'restart', 'started')
  return ok({ result: 'started', command: redact(entry.command) ?? entry.command })
}
