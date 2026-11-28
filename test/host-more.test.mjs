// 补充单元测试：配置校验 / 台账观察 / 生命周期状态机 / 服务聚合与 fingerprint
// 运行：npm run build && node --test test/host-more.test.mjs
import { test } from 'node:test'
import assert from 'node:assert/strict'

const { validateConfigPatch } = await import('../lib/host/config.js')
const { SessionLedger, DEV_COMMAND_RE } = await import('../lib/host/ledger.js')
const { stopService, restartService } = await import('../lib/host/lifecycle.js')
const { buildSnapshot } = await import('../lib/host/service-registry.js')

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
function lstartOf(date) {
  const w = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][date.getDay()]
  const m = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][date.getMonth()]
  const p = (n) => String(n).padStart(2, '0')
  return `${w} ${m} ${date.getDate()} ${p(date.getHours())}:${p(date.getMinutes())}:${p(date.getSeconds())} ${date.getFullYear()}`
}

test('台账命中后归属为 conversation-confirmed 且 restartable=true', async () => {
  const pid = 4321
  const cwd = '/ws/app'
  const started = lstartOf(new Date())
  const runner = (command) => {
    if (command.startsWith('lsof -nP')) {
      return { stdout: `node ${pid} jonathan 21u IPv4 0x0 0t0 TCP 127.0.0.1:3000 (LISTEN)\n`, stderr: '', code: 0 }
    }
    if (command.startsWith('ps -o pid=,ppid=,lstart=')) {
      return { stdout: `${pid} 1 ${started} node server.js\n`, stderr: '', code: 0 }
    }
    if (command.startsWith('ps -o pid=,pgid=')) return { stdout: `${pid} ${pid}\n`, stderr: '', code: 0 }
    if (command.startsWith('lsof -a -p')) {
      // 真实 lsof 列：COMMAND PID USER FD TYPE DEVICE SIZE/OFF NODE NAME
      return { stdout: `node ${pid} jonathan cwd DIR 1,4 96 12345 ${cwd}\n`, stderr: '', code: 0 }
    }
    return { stdout: '', stderr: '', code: 0 }
  }
  const ledger = new SessionLedger()
  ledger.observe(rc5ToolExecution('npm run dev', cwd))
  const snap = await buildSnapshot(ledger.list, [], runner)
  assert.equal(snap.services.length, 1)
  assert.equal(snap.services[0].ownership, 'conversation-confirmed')
  assert.equal(snap.services[0].restartable, true)
})

// ---------- lifecycle（fake deps） ----------
function makeDeps(overrides = {}) {
  const calls = { killed: [], restarted: [], logged: [] }
  const deps = {
    timer: { timeout: async () => undefined, timeout2: () => () => undefined },
    config: { refreshInterval: 5000, defaultScope: 'workspace', gracefulTimeout: 3000, showUnknown: true, forceKill: false, autoCleanup: false },
    buildSnapshot: async () => ({ services: [] }),
    ledgerList: () => [],
    logAction: (id, action, result, code) => calls.logged.push({ id, action, result, code }),
    commandRunner: async (command) => { calls.killed.push(command); return { stdout: '', stderr: '', code: 0 } },
    ...overrides,
  }
  return { deps, calls }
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
  const { deps, calls } = makeDeps({
    buildSnapshot: async () => {
      phase += 1
      return { services: phase <= 1 ? [{ id: 'svc_x', ownership: 'unknown', protected: false, pid: 1, processGroupId: null }] : [] }
    },
  })
  const res = await stopService(deps, 'svc_x', 'graceful')
  assert.equal(res.ok, true)
  assert.equal(res.data.result, 'stopped')
  assert.ok(calls.killed[0].includes('1'), '应发送 kill 信号')
})

test('stopService 成功：发 SIGTERM 后服务消失返回 stopped', async () => {
  let phase = 0
  const { deps, calls } = makeDeps({
    buildSnapshot: async () => {
      phase += 1
      return { services: phase <= 1 ? [{ id: 'svc_a', ownership: 'conversation-confirmed', protected: false, pid: 1234, processGroupId: 1234 }] : [] }
    },
  })
  const res = await stopService(deps, 'svc_a', 'graceful')
  assert.equal(res.ok, true)
  assert.equal(res.data.result, 'stopped')
  assert.ok(calls.killed[0].includes('-1234'), '应终止进程组: ' + calls.killed[0])
})

test('stopService GRACEFUL_TIMEOUT：超时且 forceKill 关闭', async () => {
  const { deps, calls } = makeDeps({
    timer: { timeout: async () => undefined },
    buildSnapshot: async () => ({ services: [{ id: 'svc_b', ownership: 'workspace-inferred', protected: false, pid: 5, processGroupId: 5 }] }),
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
const LSOF = [
  'COMMAND PID USER FD TYPE DEVICE SIZE/OFF NODE NAME',
  'node 1111 jonathan 12u IPv4 0x1 0t0 TCP 127.0.0.1:9001 (LISTEN)',
  'node 1111 jonathan 13u IPv6 0x2 0t0 TCP 127.0.0.1:9002 (LISTEN)',
  'python3 2222 jonathan 3u IPv4 0x3 0t0 TCP *:9003 (LISTEN)',
].join('\n')
const PS_DETAIL = '1111 999 Mon Aug 17 10:00:00 2026 node server.js\n2222 999 Mon Aug 17 10:00:00 2026 python3 -m http.server 9003\n'
const PS_PGID = '1111 999\n2222 999\n'
const CWD = [
  'COMMAND PID USER FD TYPE DEVICE SIZE/OFF NODE NAME',
  'node 1111 jonathan cwd DIR 1,7 160 1 /ws/app',
  'python3 2222 jonathan cwd DIR 1,7 160 1 /ws/app',
].join('\n')

function fakeRunner() {
  return (command) => {
    const out = command.startsWith('lsof -nP -iTCP -sTCP:LISTEN') ? LSOF
      : command.startsWith('ps -o pid=,ppid=') ? PS_DETAIL
        : command.startsWith('ps -o pid=,pgid=') ? PS_PGID
          : command.startsWith('lsof -a -p') ? CWD : ''
    return { stdout: out, stderr: '', code: 0 }
  }
}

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
