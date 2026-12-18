// 补充单元测试：配置校验 / 台账观察 / 生命周期状态机 / 服务聚合与 fingerprint
// 运行：npm run build && node --test test/host-more.test.mjs
import { test } from 'node:test'
import assert from 'node:assert/strict'

const { validateConfigPatch } = await import('../lib/host/config.js')
const { SessionLedger, DEV_COMMAND_RE } = await import('../lib/host/ledger.js')
const { stopService, restartService } = await import('../lib/host/lifecycle.js')
const { buildSnapshot } = await import('../lib/host/service-registry.js')
const { parseLstart } = await import('../lib/host/process-inspector.js')
const { commandDigest } = await import('../lib/host/ownership.js')
import { scanRunner } from './scan-fixtures.mjs'

const HOST_UID = typeof process.getuid === 'function' ? process.getuid() : 501
const LSTART = 'Mon Aug 17 19:32:16 2026'
const STARTED = parseLstart(LSTART)

// ---------- config ----------
test('validateConfigPatch 合法/非法更新', () => {
  assert.equal(validateConfigPatch({ refreshInterval: 10000 }).ok, true)
  assert.equal(validateConfigPatch({ refreshInterval: 0 }).ok, true) // 关闭轮询
  assert.equal(validateConfigPatch({ forceKill: true }).ok, true)
  assert.equal(validateConfigPatch({ showUnknown: false }).ok, true)
  assert.equal(validateConfigPatch({ unknownKey: 1 }).ok, false)
  assert.equal(validateConfigPatch({ refreshInterval: 100 }).ok, false) // 越界
  assert.equal(validateConfigPatch({ refreshInterval: 3000 }).ok, false) // 非 PRD 档位（2/5/10/30s 或关闭）
  assert.equal(validateConfigPatch({ refreshInterval: 60000 }).ok, false) // 超档位
  assert.equal(validateConfigPatch({ forceKill: 'yes' }).ok, false) // 类型错
  assert.equal(validateConfigPatch({ defaultScope: 'machine' }).ok, true)
})

// ---------- ledger ----------
test('SessionLedger 只记录本会话的常驻 dev 命令', () => {
  const ledger = new SessionLedger()
  ledger.observe({ name: 'bash', args: { command: 'npm run dev', workdir: '/ws/app' }, agent: { id: 's1' } })
  ledger.observe({ name: 'bash', args: { command: 'echo hello' }, agent: { id: 's1' } }) // 非常驻
  ledger.observe({ name: 'read', args: { file_path: '/x' }, agent: { id: 's1' } }) // 非 bash
  assert.equal(ledger.list.length, 1)
  assert.equal(ledger.list[0].cwd, '/ws/app')
  assert.equal(ledger.list[0].sessionKey, 's1')
  assert.ok(DEV_COMMAND_RE.test('python3 -m http.server 8000'))
  assert.ok(!DEV_COMMAND_RE.test('ls -la'))
})

// ---------- 回归：DSH 0.2.x 的真实 ToolExecution 形状 ----------
// 事故：0.5–0.7.2 读 `exec.args`，而 0.2.0-rc.2 起字段名是 `arguments`
// （dsh-tools ToolExecutionInput）。台账于是恒空 →「本次对话」归属永不成立 →
// restartable 恒 false →「重启」按钮从未出现。旧用例用自造的 `{args:…}` 假对象，
// 与实现自洽，所以没抓到；这里按 rc.5 的真实形状（arguments/callId/signal/agent）驱动。
function rc5ToolExecution(command, workdir, sessionId = 'sess_1') {
  return {
    callId: 7,
    name: 'bash',
    arguments: { command, workdir, timeoutMs: 120000 },
    agent: { id: sessionId },
    signal: new AbortController().signal,
  }
}

test('SessionLedger 读取 rc.5 的 exec.arguments（而非已改名的 exec.args）', () => {
  const ledger = new SessionLedger()
  ledger.observe(rc5ToolExecution('npm run dev', '/ws/app'))
  assert.equal(ledger.list.length, 1, 'rc.5 形状的 tool execution 必须被记录')
  assert.equal(ledger.list[0].command, 'npm run dev')
  assert.equal(ledger.list[0].cwd, '/ws/app')
  assert.equal(ledger.list[0].sessionKey, 'sess_1')
})

test('SessionLedger 兼容 0.1.x 旧字段名 args（跨版本不回归）', () => {
  const ledger = new SessionLedger()
  ledger.observe({ name: 'bash', args: { command: 'vite', workdir: '/ws/old' }, agent: { sessionId: 's0' } })
  assert.equal(ledger.list.length, 1)
  assert.equal(ledger.list[0].sessionKey, 's0')
})

// ---------- 回归：台账命中 → 归属 conversation-confirmed + restartable ----------
// 用假 commandRunner 合成 lsof/ps 输出，端到端验证「台账 → 归属 → 可重启」链路，
// 这正是 0.5 以来一直静默断掉的那条。
test('台账命中后归属为 conversation-confirmed 且 restartable=true', async () => {
  const pid = 4321
  const cwd = '/ws/app'
  // 进程启动时间就是「现在」，落在台账的 10 分钟窗口内
  const runner = scanRunner([
    { pid, command: 'node server.js', ppid: 1, pgid: pid, cwd, startedAt: new Date(), listeners: [{ host: '127.0.0.1', port: 3000 }] },
  ])
  const ledger = new SessionLedger()
  // M3：运行中命令必须与台账命令一致，且带当前会话上下文才可重启
  ledger.observe(rc5ToolExecution('node server.js', cwd))
  const snap = await buildSnapshot(ledger.list, [], runner, {}, { sessionId: 'sess_1' })
  assert.equal(snap.services.length, 1)
  assert.equal(snap.services[0].ownership, 'conversation-confirmed')
  assert.equal(snap.services[0].restartable, true)
})

// ---------- lifecycle（fake deps） ----------
/** M2 复核命令用的假 ps/lsof 输出（目标 + 组内成员） */
function identityLine(p, base) {
  return `${p.pid} ${p.ppid ?? 1} ${p.pgid ?? p.pid} ${p.uid ?? base.uid ?? HOST_UID} ${p.user ?? 'me'} ${p.lstart ?? base.lstart ?? LSTART} ${p.command ?? base.command ?? 'node server.js'}`
}
function verifyRunner(base, extra = {}) {
  const members = [base, ...(extra.members ?? [])]
  const runner = (command) => {
    if (command.startsWith('kill ')) {
      if (Array.isArray(extra.killed)) extra.killed.push(command)
      return { stdout: '', stderr: '', code: 0 }
    }
    if (command.startsWith('ps -ww -o pid=,ppid=,pgid=,uid=,user=,lstart=,command= -p ')) {
      const pid = parseInt(command.split(' -p ')[1], 10)
      const hit = members.find((m) => m.pid === pid)
      if (hit === undefined) return { stdout: '', stderr: '', code: 1 }
      return { stdout: identityLine(hit, base) + '\n', stderr: '', code: 0 }
    }
    if (command.startsWith('ps -ww -ax -o ')) {
      return { stdout: members.map((m) => identityLine(m, base)).join('\n') + '\n', stderr: '', code: 0 }
    }
    if (command.startsWith('lsof -a -p ')) {
      return {
        stdout: members.map((m) => `p${m.pid}\nfcwd\nn${m.cwd ?? base.cwd ?? '/ws/app'}\n`).join(''),
        stderr: '',
        code: 0,
      }
    }
    return { stdout: '', stderr: '', code: 0 }
  }
  return runner
}

function makeDeps(overrides = {}) {
  const calls = { killed: [], restarted: [], logged: [] }
  const deps = {
    timer: { timeout: async () => undefined, timeout2: () => () => undefined },
    config: { refreshInterval: 5000, defaultScope: 'workspace', gracefulTimeout: 3000, showUnknown: true, forceKill: false, autoCleanup: false },
    buildSnapshot: async () => ({ services: [] }),
    ledgerList: () => [],
    logAction: (id, action, result, code) => calls.logged.push({ id, action, result, code }),
    commandRunner: async (command) => { if (command.startsWith('kill ')) calls.killed.push(command); return { stdout: '', stderr: '', code: 0 } },
    ...overrides,
  }
  return { deps, calls }
}

/** M2 可复核的服务形状（带 uid / startedAt / commandDigest） */
function verifiable(extra = {}) {
  return {
    id: 'svc_a', ownership: 'conversation-confirmed', protected: false,
    pid: 1234, processGroupId: 1234, uid: HOST_UID, startedAt: STARTED,
    commandSummary: 'node server.js', commandDigest: commandDigest('node server.js'),
    cwd: '/ws/app', restartable: false,
    ...extra,
  }
}

test('stopService TARGET_GONE：目标不存在时不发信号', async () => {
  const { deps, calls } = makeDeps()
  const res = await stopService(deps, 'svc_missing', 'graceful')
  assert.equal(res.ok, false)
  assert.equal(res.error.code, 'TARGET_GONE')
  assert.equal(calls.killed.length, 0)
})

test('stopService unknown 归属：现在允许停止（仅 protected 只读）', async () => {
  let phase = 0
  const killed = []
  const svc = verifiable({ id: 'svc_x', ownership: 'unknown', pid: 1234, processGroupId: null })
  const { deps } = makeDeps({
    buildSnapshot: async () => {
      phase += 1
      return { services: phase <= 1 ? [svc] : [] }
    },
    commandRunner: verifyRunner({ pid: 1234 }, { killed }),
  })
  const res = await stopService(deps, 'svc_x', 'graceful')
  assert.equal(res.ok, true)
  assert.equal(res.data.result, 'stopped')
  assert.equal(killed[0], 'kill -TERM 1234', '单进程目标只 kill pid，应发送 kill 信号')
})

test('stopService 成功：发 SIGTERM 后服务消失返回 stopped', async () => {
  let phase = 0
  const killed = []
  const svc = verifiable()
  const { deps } = makeDeps({
    buildSnapshot: async () => {
      phase += 1
      return { services: phase <= 1 ? [svc] : [] }
    },
    commandRunner: verifyRunner({ pid: 1234 }, { killed }),
  })
  const res = await stopService(deps, 'svc_a', 'graceful')
  assert.equal(res.ok, true)
  assert.equal(res.data.result, 'stopped')
  assert.equal(killed[0], 'kill -TERM -1234', '应终止进程组: ' + killed[0])
})

test('stopService GRACEFUL_TIMEOUT：超时且 forceKill 关闭', async () => {
  const svc = verifiable({ id: 'svc_b', ownership: 'workspace-inferred', pid: 5, processGroupId: 5 })
  const { deps, calls } = makeDeps({
    timer: { timeout: async () => undefined },
    config: { refreshInterval: 5000, defaultScope: 'workspace', gracefulTimeout: 30, showUnknown: true, forceKill: false, autoCleanup: false },
    buildSnapshot: async () => ({ services: [svc] }),
    commandRunner: verifyRunner({ pid: 5 }),
  })
  const res = await stopService(deps, 'svc_b', 'graceful')
  assert.equal(res.ok, false)
  assert.equal(res.error.code, 'GRACEFUL_TIMEOUT')
  assert.ok(!calls.killed.some((k) => k.includes('-KILL')), 'forceKill 关闭时不得 SIGKILL')
})

test('restartService RESTART_UNSAFE：无启动描述拒绝', async () => {
  const { deps } = makeDeps({
    buildSnapshot: async () => ({ services: [{ id: 'svc_c', ownership: 'conversation-confirmed', protected: false, pid: 7, restartable: false }] }),
  })
  const res = await restartService(deps, 'svc_c')
  assert.equal(res.ok, false)
  assert.equal(res.error.code, 'RESTART_UNSAFE')
})

// ---------- service-registry（fake shell） ----------
// 固定 startedAt：fingerprint 含 lstart；若两次 buildSnapshot 落在不同秒边界会偶发不等（既有 flake 修复）
const FIXED_STARTED_AT = new Date(2026, 7, 17, 19, 32, 16)
const fakeRunner = () => scanRunner([
  { pid: 1111, command: 'node server.js', ppid: 999, pgid: 999, cwd: '/ws/app', startedAt: FIXED_STARTED_AT, listeners: [{ host: '127.0.0.1', port: 9001 }, { host: '127.0.0.1', port: 9002 }] },
  { pid: 2222, command: 'python3 -m http.server 9003', ppid: 999, pgid: 999, cwd: '/ws/app', startedAt: FIXED_STARTED_AT, listeners: [{ host: '*', port: 9003 }] },
])

test('buildSnapshot 多端口聚合 + fingerprint 稳定', async () => {
  const s1 = await buildSnapshot([], [], fakeRunner())
  assert.equal(s1.services.length, 2)
  const nodeSvc = s1.services.find((x) => x.pid === 1111)
  assert.equal(nodeSvc.listeners.length, 2, '同一 PID 多端口合并为一条服务')
  assert.deepEqual(nodeSvc.listeners.map((l) => l.port).sort(), [9001, 9002])
  const pySvc = s1.services.find((x) => x.pid === 2222)
  assert.equal(pySvc.listeners[0].host, '*')
  assert.equal(pySvc.listeners[0].url, null, '通配绑定不生成 URL')
  // fingerprint 稳定（同输入同输出）
  const s2 = await buildSnapshot([], [], fakeRunner())
  assert.equal(s1.services[0].fingerprint, s2.services[0].fingerprint)
  assert.equal(s1.services[0].id, s2.services[0].id)
  assert.ok(s1.services[0].fingerprint.startsWith('sha256:'))
})

// ---------- A3：会话准确归属（sessionKey 收窄） ----------
const { classifyOwnership } = await import('../lib/host/ownership.js')

function ledgerEntryFor(cwd, sessionKey, at = Date.now()) {
  return { at, command: 'npm run dev', cwd, sessionKey, redacted: 'npm run dev' }
}

test('classifyOwnership：sessionId 与台账 sessionKey 一致 → conversation-confirmed', () => {
  const proc = { cwd: '/ws/app', command: 'node server.js', startedAt: Date.now() }
  const r = classifyOwnership(proc, [ledgerEntryFor('/ws/app', 'sess_1')], [], { sessionId: 'sess_1' })
  assert.equal(r.ownership, 'conversation-confirmed')
  assert.ok(r.ledgerEntry)
})

test('classifyOwnership：另一会话的同工作区台账不得确认「本次对话」', () => {
  const proc = { cwd: '/ws/app', command: 'node server.js', startedAt: Date.now() }
  const r = classifyOwnership(proc, [ledgerEntryFor('/ws/app', 'sess_other')], [{ path: '/ws/app' }], { sessionId: 'sess_1' })
  assert.notEqual(r.ownership, 'conversation-confirmed', '另一会话起的服务不能被标成本次对话')
  assert.equal(r.occupancy, undefined)
  assert.equal(r.ownership, 'workspace-inferred', '降级为工作区推断')
  assert.ok(r.evidence.some((e) => e.includes('another session')), '证据链说明是另一会话: ' + r.evidence.join(' | '))
})

test('classifyOwnership：未提供 sessionId 时保持既有启发式（向后兼容）', () => {
  const proc = { cwd: '/ws/app', command: 'node server.js', startedAt: Date.now() }
  const r = classifyOwnership(proc, [ledgerEntryFor('/ws/app', 'sess_other')], [])
  assert.equal(r.ownership, 'conversation-confirmed', '旧调用方（无会话身份）行为不变')
})

// ---------- M8：配置 schema 与合并顺序 ----------
const { normalizeConfig, DEFAULT_CONFIG } = await import('../lib/host/config.js')

test('normalizeConfig：schema 默认 ← 组合行（基线）← UI 文件（用户显式覆盖）', () => {
  const merged = normalizeConfig({ showUnknown: false, refreshInterval: 10000 }, { refreshInterval: 30000 })
  assert.equal(merged.showUnknown, false, 'UI 文件覆盖生效')
  assert.equal(merged.refreshInterval, 10000, 'UI 文件压过组合行（否则文件永远不可达）')
  assert.equal(merged.forceKill, DEFAULT_CONFIG.forceKill, '未指定用 schema 默认')
  // 只有组合行时，组合行生效
  const rowOnly = normalizeConfig({}, { refreshInterval: 30000 })
  assert.equal(rowOnly.refreshInterval, 30000)
})

test('normalizeConfig：非法值被 schema 拒绝 → 退回默认（不抛）', () => {
  const merged = normalizeConfig({ gracefulTimeout: 5, defaultScope: 'nope' })
  assert.equal(merged.gracefulTimeout, DEFAULT_CONFIG.gracefulTimeout)
  assert.equal(merged.defaultScope, DEFAULT_CONFIG.defaultScope)
})

test('normalizeConfig：非离散 refreshInterval 归一为默认档', () => {
  assert.equal(normalizeConfig({ refreshInterval: 1234 }).refreshInterval, DEFAULT_CONFIG.refreshInterval)
  assert.equal(normalizeConfig({ refreshInterval: 30000 }).refreshInterval, 30000)
})

test('validateConfigPatch：未知键与越界值都被拒绝，合法补丁通过 schema', () => {
  assert.equal(validateConfigPatch({ nope: 1 }).ok, false)
  assert.equal(validateConfigPatch({ gracefulTimeout: 999 }).ok, false)
  assert.equal(validateConfigPatch({ forceKill: true }).ok, true)
  assert.equal(validateConfigPatch({ defaultScope: 'machine' }).ok, true)
  assert.equal(validateConfigPatch({ defaultScope: 'galaxy' }).ok, false)
})

test('validateConfigPatch：设置页的「扫描超时预算」可通过 schema 校验（1000–30000）', () => {
  assert.equal(validateConfigPatch({ scanTimeoutMs: 10000 }).ok, true)
  const ok = validateConfigPatch({ scanTimeoutMs: 12000 })
  assert.equal(ok.ok, true)
  assert.equal(ok.next.scanTimeoutMs, 12000, '合法值要进入持久化补丁')
  assert.equal(validateConfigPatch({ scanTimeoutMs: 999 }).ok, false, '低于 schema 下限拒绝')
  assert.equal(validateConfigPatch({ scanTimeoutMs: 30001 }).ok, false, '高于 schema 上限拒绝')
  assert.equal(validateConfigPatch({ scanTimeoutMs: '8000' }).ok, false, '类型错误拒绝')
})

// ---------- M9：扫描失败 → 结构化错误码（不是「0 个服务」） ----------
test('buildSnapshot：监听扫描失败时带 scanError，且不伪装成空列表', async () => {
  const failing = (command) => (
    command.startsWith('lsof -nP')
      ? { stdout: '', stderr: 'lsof: Operation not permitted', code: 1 }
      : { stdout: '', stderr: '', code: 0 }
  )
  const snap = await buildSnapshot([], [], failing)
  assert.equal(snap.services.length, 0)
  assert.ok(snap.scanError, '必须有 scanError')
  assert.equal(snap.scanError.code, 'PERMISSION_DENIED', 'stderr 表明权限被拒 → 精确分类')
  assert.match(snap.scanError.message, /permission/i)
})

test('buildSnapshot：取消/超时（code 125）→ SCAN_TIMEOUT', async () => {
  const aborted = (command) => (command.startsWith('lsof -nP')
    ? { stdout: '', stderr: '', code: 125 }
    : { stdout: '', stderr: '', code: 0 })
  const snap = await buildSnapshot([], [], aborted)
  assert.equal(snap.scanError?.code, 'SCAN_TIMEOUT')
})
