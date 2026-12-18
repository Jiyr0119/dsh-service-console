// T1-1 ProcessInspector：平台命令执行与解析（macOS/Linux，纯函数可单测）
// 原生 Host 用 node:child_process 直接执行系统命令（动态 Host 的 shell 服务在此环境拿不到 stdout，原生不再依赖它）
import { execFile, execFileSync } from 'node:child_process'
import type { ShellLike } from './types'

const MONTHS: Record<string, number> = { Jan: 1, Feb: 2, Mar: 3, Apr: 4, May: 5, Jun: 6, Jul: 7, Aug: 8, Sep: 9, Oct: 10, Nov: 11, Dec: 12 }

export interface CommandResult {
  stdout: string
  stderr: string
  code: number | null
}

export type CommandRunner = (
  command: string,
  timeoutMs?: number,
  signal?: AbortSignal,
) => CommandResult | Promise<CommandResult>

/**
 * 异步命令执行（可取消）：`execFile('/bin/sh', ['-c', …])` + `signal`。
 *
 * 扫描链路上的一切命令都必须走这里——`execFileSync` 无法响应取消，
 * 面板的 8s 超时与模型的 `exec.signal` 都只能等进程自己结束。
 * 取消/超时按「已结束但输出不完整」返回（code 125），由上层记为 partial。
 */
export function runCommandAsync(command: string, timeoutMs = 5000, signal?: AbortSignal): Promise<CommandResult> {
  return new Promise((resolve) => {
    execFile('/bin/sh', ['-c', command], {
      encoding: 'utf8',
      timeout: timeoutMs,
      signal,
      maxBuffer: 16 * 1024 * 1024,
    }, (error, stdout, stderr) => {
      if (!error) {
        resolve({ stdout: String(stdout ?? ''), stderr: String(stderr ?? ''), code: 0 })
        return
      }
      const e = error as NodeJS.ErrnoException & { killed?: boolean; status?: number }
      const aborted = signal?.aborted === true || e.name === 'AbortError'
      const timedOut = e.killed === true && aborted !== true
      // execFile 把退出码放在 error.code（number）；ENOENT 等字符串码不是退出码
      const exitCode = typeof e.code === 'number' ? e.code : (typeof e.status === 'number' ? e.status : 1)
      const stderrText = String(stderr ?? '')
      resolve({
        stdout: String(stdout ?? ''),
        stderr: stderrText !== '' ? stderrText : String(e.message ?? ''),
        code: aborted || timedOut ? 125 : exitCode,
      })
    })
  })
}

// 原生命令执行（execFileSync，shell: /bin/sh -c；失败不抛，返回 code）
export function runCommand(command: string, timeoutMs?: number): CommandResult {
  try {
    const stdout = execFileSync('/bin/sh', ['-c', command], {
      encoding: 'utf8',
      timeout: timeoutMs || 5000,
      stdio: ['ignore', 'pipe', 'pipe'],
      maxBuffer: 16 * 1024 * 1024,
    })
    return { stdout, stderr: '', code: 0 }
  } catch (e) {
    const err = e as { stdout?: string | Buffer; stderr?: string | Buffer; status?: number }
    return {
      stdout: typeof err.stdout === 'string' ? err.stdout : err.stdout ? String(err.stdout) : '',
      stderr: typeof err.stderr === 'string' ? err.stderr : err.stderr ? String(err.stderr) : '',
      code: err.status ?? 1,
    }
  }
}

// ---------- 机器可读格式（M7：把多次 human 格式解析换成一次字段输出） ----------

export interface LsofFieldProcess {
  pid: number
  /** lsof `c` 字段（命令名，可能被 lsof 截断到 9 字符；优先用 ps 的 command） */
  command: string
  /** lsof `u` 字段（数值 uid；M2 kill 前身份复核用，可能缺省） */
  uid: number | null
  /** `n` 字段（LISTEN 扫描里是地址；cwd 扫描里不出现，走 cwd 字段） */
  names: string[]
  /** 仅 `-d cwd` 扫描里出现的 `n` 值 */
  cwd: string | null
}

/**
 * 解析 `lsof -F<fields>` 输出（每条记录：p/c/f/n 前缀行）。
 * @param stdout lsof 字段模式输出
 */
export function parseLsofFieldOutput(stdout: string): LsofFieldProcess[] {
  const rows: LsofFieldProcess[] = []
  let current: LsofFieldProcess | null = null
  let pendingFd: string | null = null
  for (const line of String(stdout).split('\n')) {
    if (line === '') continue
    const tag = line.slice(0, 1)
    const value = line.slice(1)
    if (tag === 'p') {
      const pid = parseInt(value, 10)
      if (!Number.isFinite(pid)) { current = null; pendingFd = null; continue }
      current = { pid, command: '', uid: null, names: [], cwd: null }
      rows.push(current)
      pendingFd = null
      continue
    }
    if (current === null) continue
    if (tag === 'c') current.command = value
    else if (tag === 'u') {
      const uid = parseInt(value, 10)
      if (Number.isFinite(uid)) current.uid = uid
    }
    else if (tag === 'f') pendingFd = value
    else if (tag === 'n') {
      if (pendingFd === 'cwd') current.cwd = value
      else current.names.push(value)
    }
  }
  return rows.filter((row) => Number.isFinite(row.pid))
}

export interface PsCombinedRow {
  pid: number
  ppid: number
  pgid: number | null
  user: string | null
  lstart: string
  startedAt: number | null
  command: string
}

/**
 * M2 · 带数值 uid 的进程身份行（`ps -ww -o pid=,ppid=,pgid=,uid=,user=,lstart=,command=`）。
 * kill 前用它复核 `pid + lstart + uid` 三元组，并枚举进程组成员。
 */
export interface PsIdentityRow {
  pid: number
  ppid: number
  pgid: number | null
  uid: number | null
  user: string | null
  lstart: string
  startedAt: number | null
  command: string
}

/**
 * 解析带 uid 的 ps 输出。
 * 列顺序：pid ppid pgid uid user lstart(5 token: Www Mmm D HH:MM:SS YYYY) command...
 * @param stdout ps 输出
 */
export function parsePsIdentity(stdout: string): PsIdentityRow[] {
  const rows: PsIdentityRow[] = []
  for (const line of String(stdout).split('\n')) {
    const t = line.trim()
    if (t === '') continue
    const parts = t.split(/\s+/)
    // 最少 11 个 token：6 个前导列 + 5 个 lstart token + 至少 1 个 command token
    if (parts.length < 11) continue
    const pid = parseInt(parts[0] as string, 10)
    const ppid = parseInt(parts[1] as string, 10)
    const pgid = parseInt(parts[2] as string, 10)
    const uid = parseInt(parts[3] as string, 10)
    if (!Number.isFinite(pid) || !Number.isFinite(ppid)) continue
    const lstart = parts.slice(5, 10).join(' ')
    rows.push({
      pid,
      ppid,
      pgid: Number.isFinite(pgid) ? pgid : null,
      uid: Number.isFinite(uid) ? uid : null,
      user: parts[4] ?? null,
      lstart,
      startedAt: parseLstart(lstart),
      command: parts.slice(10).join(' '),
    })
  }
  return rows
}

/**
 * 解析 `ps -o pid=,ppid=,pgid=,lstart=,command= -p <pids>` 的单次合并输出。
 * lstart 固定占 5 个 token（Www Mmm D HH:MM:SS YYYY），command 是余下全部。
 * @param stdout ps 输出
 */
export function parsePsCombined(stdout: string): PsCombinedRow[] {
  const rows: PsCombinedRow[] = []
  for (const line of String(stdout).split('\n')) {
    const t = line.trim()
    if (t === '') continue
    const parts = t.split(/\s+/)
    if (parts.length < 10) continue
    const pid = parseInt(parts[0], 10)
    const ppid = parseInt(parts[1], 10)
    const pgid = parseInt(parts[2], 10)
    if (!Number.isFinite(pid) || !Number.isFinite(ppid)) continue
    const user = parts[3] || null
    const lstart = parts.slice(4, 9).join(' ')
    rows.push({
      pid,
      ppid,
      pgid: Number.isFinite(pgid) ? pgid : null,
      user,
      lstart,
      startedAt: parseLstart(lstart),
      command: parts.slice(9).join(' '),
    })
  }
  return rows
}

/** 地址语法推断协议：`[::1]:80` / `[fe80::1]:80` 视为 tcp6，其余 tcp */
export function protocolOfAddress(address: string): string {
  return address.startsWith('[') ? 'tcp6' : 'tcp'
}

// ps lstart: "Mon Aug 17 19:32:16 +08:00 2026" —— 见 parseLstart
export function parseLstart(str: string): number | null {
  const parts = String(str).trim().split(/\s+/)
  if (parts.length < 5) return null
  const mon = MONTHS[parts[1]]
  const day = parseInt(parts[2], 10)
  const year = parseInt(parts[4], 10)
  if (!mon || !day || !year || !parts[3]) return null
  const iso = year + '-' + String(mon).padStart(2, '0') + '-' + String(day).padStart(2, '0') + 'T' + parts[3]
  const t = Date.parse(iso)
  return Number.isFinite(t) ? t : null
}

export interface ListenRow {
  command: string
  pid: number
  user: string
  fd: string
  type: string // IPv4 | IPv6
  address: string
}

// lsof -nP -iTCP -sTCP:LISTEN 行解析
export function parseListenRows(stdout: string): ListenRow[] {
  const rows: ListenRow[] = []
  for (const line of String(stdout).split('\n')) {
    const t = line.trim()
    if (!t || t.startsWith('COMMAND')) continue
    const m = t.match(/^(\S+)\s+(\d+)\s+(\S+)\s+(\S+)\s+(\S+)\s+(\S+)\s+(\S+)\s+(\S+)\s+(.+)$/)
    if (!m) continue
    const name = m[9].trim()
    if (!/\(LISTEN\)$/.test(name)) continue
    rows.push({ command: m[1], pid: parseInt(m[2], 10), user: m[3], fd: m[4], type: m[5], address: name.replace(/\s*\(LISTEN\)$/, '') })
  }
  return rows
}

export interface PsRow {
  pid: number
  ppid: number
  lstart: string
  startedAt: number | null
  command: string
}

// ps -o pid=,ppid=,lstart=,command= 行解析
export function parsePsRows(stdout: string): PsRow[] {
  const rows: PsRow[] = []
  for (const line of String(stdout).split('\n')) {
    const t = line.trim()
    if (!t) continue
    const parts = t.split(/\s+/)
    const pid = parseInt(parts[0], 10)
    const ppid = parseInt(parts[1], 10)
    if (!Number.isFinite(pid) || !Number.isFinite(ppid)) continue
    const lstart = parts.slice(2, 7).join(' ')
    rows.push({ pid, ppid, lstart, startedAt: parseLstart(lstart), command: parts.slice(7).join(' ') })
  }
  return rows
}

// "127.0.0.1:8931" | "*:8080" | "[::1]:8080" → { host, port }
export function parseAddress(addr: string): { host: string | null; port: number | null } {
  let host: string | null = null
  let port: number | null = null
  let m = String(addr).match(/^\[([^\]]+)\]:(.+)$/)
  if (m) { host = m[1]; port = parseInt(m[2], 10) }
  else {
    m = String(addr).match(/^(.+):(\d+)$/)
    if (m) { host = m[1]; port = parseInt(m[2], 10) }
  }
  return { host, port }
}

export function shellQuote(s: string): string {
  return "'" + String(s).replace(/'/g, "'\\''") + "'"
}

export interface RawProcess {
  pid: number
  ppid: number | null
  startedAt: number | null
  command: string | null
  name: string | null
  pgid: number | null
  cwd: string | null
  /** 进程属主（来自同一次 ps 调用；root 判定用） */
  user: string | null
}

/**
 * 进程展示名：把可执行文件路径压成人类可读的名字。
 *
 * `ps` 的首 token 是完整路径（`/System/.../ControlCenter`、`/usr/libexec/rapportd`），
 * 直接当服务名会让面板变成一列路径。规则：
 * - macOS `.app` 包内进程取 App 名（`DeepSeek Harness.app/Contents/MacOS/DeepSeek Harness` → `DeepSeek Harness`）
 * - 其余取 basename（`postgres`、`rapportd`、`node`）
 * - 去掉 ps 附加的 ` (deleted)` / ` (2024-…)` 后缀
 *
 * 只做展示，不参与身份判定（serviceId / fingerprint 仍用完整命令）。
 */
export function displayNameOf(command: string | null | undefined): string | null {
  const raw = String(command ?? '').trim()
  if (raw === '') return null
  const normalizedRaw = raw.replace(/\\/g, '/')
  // ps 输出不引号包裹含空格的路径：先在整条命令里找 .app 包，避免把
  // `/Applications/DeepSeek Harness.app` 截成 `/Applications/DeepSeek`。
  const bundle = /([^/]+)\.app\/Contents\//i.exec(normalizedRaw)
  if (bundle !== null) return bundle[1].trim()
  const quoted = /^(["'])(.*?)\1/.exec(raw)
  const executable = (quoted !== null ? quoted[2] : raw.split(/\s+/)[0] ?? '').trim()
  if (executable === '') return null
  const normalized = executable.replace(/\\/g, '/')
  const base = normalized.split('/').pop() ?? normalized
  return base.replace(/\s+\(deleted\)$/i, '').replace(/\s+\([^)]*\)$/i, '') || base
}

export interface RawListener {
  pid: number
  host: string
  port: number
  protocol: string
  /** lsof USER 列（如 root/jonathan），用于高权限受保护判定；解析失败为 null */
  user: string | null
  /** 数值 uid（lsof `u` 字段；M2 身份复核三元组 pid + lstart + uid 用） */
  uid: number | null
}

export interface RawScan {
  listeners: RawListener[]
  procs: Map<number, RawProcess>
  partialWarnings: string[]
  /**
   * `ps` 详情扫描未能核实的 PID → 原因。
   *
   * fail-closed：ps 超时 / 权限失败 / 空输出 / 漏行时，进程属主、命令行、启动时间
   * 至少一项不可信，root/系统目录/系统二进制三条保护判据可能同时失效。
   * 上层不得把「没有证据」当成「不受保护」，必须禁止生命周期操作。
   */
  unverifiedPids: Map<number, string>
  /**
   * 监听扫描本身失败时的结构化错误（取消/超时、退出码异常、权限）。
   * 缺省表示扫描成功；上层据此区分「真的没有服务」与「扫不出来」。
   */
  scanError?: { code: 'SCAN_TIMEOUT' | 'SCAN_FAILED' | 'PERMISSION_DENIED'; message: string } | null
}

// 端口 + 进程信息 + cwd + pgid 的原始扫描（按 PID 聚合前）
export async function scanRaw(
  commandRunner: CommandRunner = runCommandAsync,
  signal?: AbortSignal,
  commandTimeoutMs = 5000,
): Promise<RawScan> {
  const partialWarnings: string[] = []
  const run = (command: string): CommandResult | Promise<CommandResult> => commandRunner(command, commandTimeoutMs, signal)

  const tcp = await run('lsof -nP -iTCP -sTCP:LISTEN -Fpcnu')
  let scanError: RawScan['scanError'] = null
  if (tcp.code === 125) {
    partialWarnings.push('TCP listener scan aborted')
    scanError = { code: 'SCAN_TIMEOUT', message: 'scan aborted (timeout or cancellation)' }
  } else if (tcp.code === 1 && tcp.stderr.trim() !== '') {
    // lsof 正常「无匹配」也返回 1，但那时 stderr 为空；有 stderr 说明是真实失败
    partialWarnings.push('TCP listener scan exit=1 with stderr')
    const denied = /permission denied|operation not permitted/i.test(tcp.stderr)
    scanError = {
      code: denied ? 'PERMISSION_DENIED' : 'SCAN_FAILED',
      message: denied ? 'lsof was denied permission to list sockets' : 'lsof exited with 1: ' + tcp.stderr.trim().slice(0, 200),
    }
  } else if (tcp.code !== 0 && tcp.code !== null && tcp.code !== 1) {
    partialWarnings.push('TCP listener scan exit=' + String(tcp.code))
    const denied = /permission denied|operation not permitted/i.test(tcp.stderr)
    scanError = {
      code: denied ? 'PERMISSION_DENIED' : 'SCAN_FAILED',
      message: denied ? 'lsof was denied permission to list sockets' : 'lsof exited with ' + String(tcp.code),
    }
  }

  const groups = parseLsofFieldOutput(tcp.stdout)
  const listeners: RawListener[] = []
  const pidSet = new Set<number>()
  const seenListeners = new Set<string>()
  const uidByPid = new Map<number, number>()
  for (const group of groups) {
    if (group.uid !== null && !uidByPid.has(group.pid)) uidByPid.set(group.pid, group.uid)
    for (const name of group.names) {
      const { host, port } = parseAddress(name)
      if (host === null || port === null) continue
      const protocol = protocolOfAddress(name)
      // lsof 会把同一 socket 的多个 fd 各列一行（如日志里的「5432, 5432」），按四元组去重
      const key = group.pid + '|' + host + '|' + port + '|' + protocol
      if (seenListeners.has(key)) continue
      seenListeners.add(key)
      listeners.push({ pid: group.pid, host, port, protocol, user: null, uid: uidByPid.get(group.pid) ?? group.uid })
      pidSet.add(group.pid)
    }
  }

  const procs = new Map<number, RawProcess>()
  const unverifiedPids = new Map<number, string>()
  if (pidSet.size > 0) {
    const pidList = [...pidSet].join(',')
    // cwd 与 ps 互不依赖：并发执行（各自独立失败标记）
    const [cwdRes, psRes] = await Promise.all([
      run('lsof -a -p ' + pidList + ' -d cwd -Fpcn'),
      run('ps -ww -o pid=,ppid=,pgid=,user=,lstart=,command= -p ' + pidList),
    ])
    if (cwdRes.code === 125) partialWarnings.push('cwd scan aborted')
    else if (cwdRes.code !== 0 && cwdRes.code !== null) partialWarnings.push('cwd scan partial')
    const cwdByPid = new Map<number, string>()
    for (const group of parseLsofFieldOutput(cwdRes.stdout)) {
      if (group.cwd !== null) cwdByPid.set(group.pid, group.cwd)
    }

    const psRows = parsePsCombined(psRes.stdout)
    if (psRes.code === 125) partialWarnings.push('ps detail aborted')
    else if (psRes.code !== 0 && psRes.code !== null && psRows.length === 0) partialWarnings.push('ps detail failed')
    else if (psRes.code !== 0 && psRes.code !== null) partialWarnings.push('ps detail partial')
    for (const row of psRows) {
      procs.set(row.pid, {
        pid: row.pid,
        ppid: row.ppid,
        startedAt: row.startedAt,
        command: row.command || null,
        name: displayNameOf(row.command),
        pgid: row.pgid,
        cwd: cwdByPid.get(row.pid) ?? null,
        user: row.user,
      })
    }

    // fail-closed：ps 未覆盖的 PID（超时/权限失败/空输出/漏行）——保护判定不可信。
    // 这里记录原因，交由 service-registry 统一标记 protected + protectionUnknown。
    for (const pid of pidSet) {
      if (procs.has(pid)) continue
      const psDenied = /permission denied|operation not permitted/i.test(psRes.stderr)
      const reason = psRes.code === 125
        ? 'process detail scan timed out'
        : psDenied && psRows.length === 0
          ? 'process detail scan denied permission'
          : psRows.length === 0
            ? 'process detail scan returned no output'
            : 'process detail missing for pid ' + String(pid)
      unverifiedPids.set(pid, reason)
    }

    // root 判定所需的 user 来自同一次 ps 调用（不再依赖 lsof 的 human USER 列）
    for (const listener of listeners) listener.user = procs.get(listener.pid)?.user ?? null
  }

  return { listeners, procs, partialWarnings, unverifiedPids, scanError }
}
