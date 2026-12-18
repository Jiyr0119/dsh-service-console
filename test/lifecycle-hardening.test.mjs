// M2/M3 收尾加固：kill 前身份复核 / 进程组保护 / 安全 argv 重启 / 当前会话绑定
// 运行：npm run build && node --test test/lifecycle-hardening.test.mjs
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { scanRunner } from './scan-fixtures.mjs'

const { stopService, restartService } = await import('../lib/host/lifecycle.js')
const { buildSnapshot } = await import('../lib/host/service-registry.js')
const { classifyOwnership, commandDigest, isPathWithin, selectRestartEntry } = await import('../lib/host/ownership.js')
const { parseLstart } = await import('../lib/host/process-inspector.js')

const HOST_UID = typeof process.getuid === 'function' ? process.getuid() : 501
const LSTART = 'Mon Aug 17 19:32:16 2026'
const LSTART2 = 'Mon Aug 17 19:33:44 2026'
const STARTED = parseLstart(LSTART)
const CMD = 'node server.js --port 3000'
const CWD = '/ws/app'

function service(over = {}) {
  return {
    id: 'svc_1',
    status: 'running',
    ownership: 'conversation-confirmed',
    confidence: 'confirmed',
    name: 'node',
    pid: 4242,
    processGroupId: 4242,
    uid: HOST_UID,
    startedAt: STARTED,
    commandSummary: CMD,
    commandDigest: commandDigest(CMD),
    cwd: CWD,
    listeners: [{ host: '127.0.0.1', port: 3000, protocol: 'tcp', url: 'http://localhost:3000' }],
    restartable: true,
    protected: false,
    ownershipEvidence: [],
    fingerprint: 'sha256:test',
    ...over,
  }
}

/** 可编程的 ps/lsof/kill 替身：验证「发信号前到底跑了哪些命令」 */
function targetEnv(options = {}) {
  const state = {
    kills: [],
    targetChecks: 0,
    target: {
      pid: 4242, ppid: 1, pgid: 4242, uid: HOST_UID, user: 'me', lstart: LSTART,
      command: CMD, cwd: CWD,
      ...(options.target ?? {}),
    },
    members: options.members ?? null,
    groupResult: options.groupResult ?? null,
    lsofFail: options.lsofFail ?? false,
  }
  const line = (m) => `${m.pid} ${m.ppid ?? 1} ${m.pgid ?? m.pid} ${m.uid ?? HOST_UID} ${m.user ?? 'me'} ${m.lstart ?? LSTART} ${m.command ?? CMD}`
  const runner = (command) => {
    if (command.startsWith('ps -ww -o pid=,ppid=,pgid=,uid=,user=,lstart=,command= -p ')) {
      state.targetChecks += 1
      const target = typeof options.targetOnCheck === 'function' ? options.targetOnCheck(state.targetChecks, state.target) : state.target
      if (target === null) return { stdout: '', stderr: '', code: 1 }
      return { stdout: line(target) + '\n', stderr: '', code: 0 }
    }
    if (command.startsWith('ps -ww -ax -o ')) {
      if (state.groupResult !== null) return state.groupResult
      return { stdout: (state.members ?? [state.target]).map(line).join('\n') + '\n', stderr: '', code: 0 }
    }
    if (command.startsWith('lsof -a -p ')) {
      if (state.lsofFail) return { stdout: '', stderr: 'lsof: permission denied', code: 1 }
      const members = state.members ?? [state.target]
      return {
        stdout: members.map((m) => `p${m.pid}\nfcwd\nn${m.cwd ?? CWD}\n`).join(''),
        stderr: '',
        code: 0,
      }
    }
    throw new Error('unexpected shell command in lifecycle test: ' + command)
  }
  return { state, runner }
}

function harness({ svc = service(), env, forceKill = false, logs = [], argvCalls = [], launchResult = { ok: true }, ledgerList = () => [], buildSnapshot: customSnapshot } = {}) {
  const state = { alive: true, snapshots: 0, sessionArgs: [] }
  const deps = {
    timer: { timeout: async () => undefined },
    config: {
      refreshInterval: 5000, defaultScope: 'workspace', gracefulTimeout: 30,
      showUnknown: true, forceKill, autoCleanup: false,
    },
    buildSnapshot: async (sessionId) => {
      state.snapshots += 1
      state.sessionArgs.push(sessionId)
      if (customSnapshot !== undefined) return customSnapshot(sessionId, state)
      return {
        scannedAt: Date.now(), count: state.alive ? 1 : 0,
        services: state.alive ? [svc] : [],
        partialWarnings: [], ledgerCount: 0, scanError: null,
      }
    },
    ledgerList: (sessionId) => (typeof ledgerList === 'function' ? ledgerList(sessionId) : ledgerList),
    logAction: (id, action, result, code) => logs.push({ id, action, result, code }),
    commandRunner: (command) => {
      if (command.startsWith('kill ')) {
        env.state.kills.push(command)
        // 正常路径：TERM 生效 → 服务消失；forceKill 场景：进程抗住 TERM，等 KILL 复核
        if (!forceKill || command.includes('-KILL')) state.alive = false
        return { stdout: '', stderr: '', code: 0 }
      }
      return env.runner(command)
    },
    guard: { protectedPids: [999], hostUid: HOST_UID },
    argvRunner: async (argv, options) => {
      argvCalls.push({ argv: [...argv], options })
      return launchResult
    },
  }
  return { deps, state, logs, argvCalls }
}

function ledgerEntry(over = {}) {
  return {
    at: STARTED + 1000,
    command: CMD,
    cwd: CWD,
    sessionKey: 'sess_1',
    redacted: CMD,
    argv: ['node', 'server.js', '--port', '3000'],
    ...over,
  }
}

// =====================================================================
// M2 · kill 前重验 pid + lstart + uid
// =====================================================================
test('M2：lstart 变化（PID 复用）→ PID_REUSED，绝不发信号', async () => {
  // 快照记录 LSTART；发信号前 ps 看到同一 PID 的 lstart 已变（PID 被复用）
  const env = targetEnv({ target: { lstart: LSTART2 } })
  const { deps, logs } = harness({ env })
  const res = await stopService(deps, 'svc_1', 'graceful', 'sess_1')
  assert.equal(res.ok, false)
  assert.equal(res.error.code, 'PID_REUSED')
  assert.deepEqual(env.state.kills, [], '身份不一致时不得发任何信号')
  assert.match(logs[0].code, /PID_REUSED/)
})

test('M2：uid 变化（属主变化）→ PID_REUSED，绝不发信号', async () => {
  const env = targetEnv({ target: { uid: HOST_UID + 1, user: 'other' } })
  const { deps } = harness({ env })
  const res = await stopService(deps, 'svc_1', 'graceful', 'sess_1')
  assert.equal(res.ok, false)
  assert.equal(res.error.code, 'PID_REUSED')
  assert.deepEqual(env.state.kills, [])
})

test('M2：目标属于其他用户（uid !== hostUid）→ NOT_OWNER，绝不发信号', async () => {
  const env = targetEnv({ target: { uid: HOST_UID + 1, user: 'other' } })
  // 快照可能来自旧分类或外部输入：即使快照 uid 与当前进程一致，也必须与 hostUid 校验
  const { deps } = harness({ svc: service({ uid: HOST_UID + 1 }), env })
  const res = await stopService(deps, 'svc_1', 'graceful', 'sess_1')
  assert.equal(res.ok, false)
  assert.equal(res.error.code, 'NOT_OWNER')
  assert.deepEqual(env.state.kills, [])
})

test('M2：目标已消失 → TARGET_GONE，绝不发信号', async () => {
  const env = targetEnv({ targetOnCheck: () => null })
  const { deps } = harness({ env })
  const res = await stopService(deps, 'svc_1', 'graceful', 'sess_1')
  assert.equal(res.ok, false)
  assert.equal(res.error.code, 'TARGET_GONE')
  assert.deepEqual(env.state.kills, [])
})

test('M2：快照缺 uid/startedAt → TARGET_UNVERIFIED（fail-closed）', async () => {
  const env = targetEnv()
  const noUid = service({ uid: null })
  const { deps } = harness({ svc: noUid, env })
  const res = await stopService(deps, 'svc_1', 'graceful', 'sess_1')
  assert.equal(res.ok, false)
  assert.equal(res.error.code, 'TARGET_UNVERIFIED')
  assert.deepEqual(env.state.kills, [])
  assert.equal(env.state.targetChecks, 0, '身份三元组缺失时连 ps 都不必跑')
})

test('M2：进程组内含受保护 PID（宿主进程）→ PROTECTED_GROUP 拒绝整组操作', async () => {
  const env = targetEnv({
    members: [
      { pid: 4242, pgid: 4242 },
      { pid: 999, pgid: 4242, command: 'node dsh-host.js' },
    ],
  })
  const { deps } = harness({ env })
  const res = await stopService(deps, 'svc_1', 'graceful', 'sess_1')
  assert.equal(res.ok, false)
  assert.equal(res.error.code, 'PROTECTED_GROUP')
  assert.match(res.error.message, /999/)
  assert.match(res.error.message, /4242/)
  assert.deepEqual(env.state.kills, [], '拒绝整组时连目标 PID 也不能杀')
})

test('M2：进程组内含 root / 其他用户 / 系统进程 → PROTECTED_GROUP', async () => {
  for (const member of [
    { pid: 7001, pgid: 4242, uid: 0, user: 'root', command: 'node root-svc.js' },
    { pid: 7002, pgid: 4242, uid: HOST_UID + 10, user: 'other', command: 'node other-svc.js' },
    { pid: 7003, pgid: 4242, command: '/usr/bin/python3 server.py' },
    { pid: 7004, pgid: 4242, command: 'sshd -D' },
    { pid: 7005, pgid: 4242, command: 'node app.js', cwd: '/System/Library/LaunchDaemons' },
  ]) {
    const env = targetEnv({ members: [{ pid: 4242, pgid: 4242 }, member] })
    const { deps } = harness({ env })
    const res = await stopService(deps, 'svc_1', 'graceful', 'sess_1')
    assert.equal(res.ok, false, JSON.stringify(member))
    assert.equal(res.error.code, 'PROTECTED_GROUP', JSON.stringify(member))
    assert.deepEqual(env.state.kills, [], JSON.stringify(member))
  }
})

test('M2：快照里另一个受保护服务的 PID 在组内 → PROTECTED_GROUP', async () => {
  const env = targetEnv({
    members: [
      { pid: 4242, pgid: 4242 },
      { pid: 5555, pgid: 4242, command: 'node sibling.js' },
    ],
  })
  const snap = {
    scannedAt: Date.now(), count: 2,
    services: [
      service(),
      service({ id: 'svc_sib', pid: 5555, processGroupId: 4242, protected: true, ownership: 'protected' }),
    ],
    partialWarnings: [], ledgerCount: 0, scanError: null,
  }
  const { deps } = harness({ env, svc: snap.services[0], buildSnapshot: async () => snap })
  const res = await stopService(deps, 'svc_1', 'graceful', 'sess_1')
  assert.equal(res.ok, false)
  assert.equal(res.error.code, 'PROTECTED_GROUP')
  assert.deepEqual(env.state.kills, [])
})

test('M2：进程组枚举失败/组过大 → PROTECTION_UNKNOWN（fail-closed）', async () => {
  const env = targetEnv({ groupResult: { stdout: '', stderr: 'ps: failed', code: 1 } })
  const { deps } = harness({ env })
  const res = await stopService(deps, 'svc_1', 'graceful', 'sess_1')
  assert.equal(res.ok, false)
  assert.equal(res.error.code, 'PROTECTION_UNKNOWN')
  assert.deepEqual(env.state.kills, [])

  // 组过大：513 个成员
  const big = Array.from({ length: 513 }, (_, i) => ({ pid: i === 0 ? 4242 : 8000 + i, pgid: 4242 }))
  const env2 = targetEnv({ members: big })
  const { deps: deps2 } = harness({ env: env2 })
  const res2 = await stopService(deps2, 'svc_1', 'graceful', 'sess_1')
  assert.equal(res2.ok, false)
  assert.equal(res2.error.code, 'PROTECTION_UNKNOWN')
  assert.deepEqual(env2.state.kills, [])
})

test('M2：forceKill 前再次复核——等宽窗口内 lstart 变化 → 不发 SIGKILL', async () => {
  const env = targetEnv({
    targetOnCheck: (n, t) => (n === 1 ? t : { ...t, lstart: LSTART2 }),
  })
  const { deps } = harness({ env, forceKill: true })
  const res = await stopService(deps, 'svc_1', 'graceful', 'sess_1')
  assert.equal(res.ok, false)
  assert.equal(res.error.code, 'PID_REUSED')
  assert.deepEqual(env.state.kills, ['kill -TERM -4242'], '只发过 TERM，KILL 前复核失败')
})

test('M2：进程组正常（组内只有目标及其普通子进程）→ 终止 -pgid', async () => {
  const env = targetEnv({
    members: [
      { pid: 4242, pgid: 4242 },
      { pid: 4243, pgid: 4242, command: 'node worker.js' },
    ],
  })
  const { deps } = harness({ env })
  const res = await stopService(deps, 'svc_1', 'graceful', 'sess_1')
  assert.equal(res.ok, true)
  assert.equal(res.data.result, 'stopped')
  assert.deepEqual(env.state.kills, ['kill -TERM -4242'])
})

// =====================================================================
// M3 · restart：命令一致 + 当前会话 + 安全 argv（无 shell）
// =====================================================================
test('M3：restart 走 argv 直放（execFile 语义），不出现 /bin/sh -c 或 cd 拼接', async () => {
  const env = targetEnv({ members: [{ pid: 4242, pgid: 4242 }] })
  const argvCalls = []
  const entry = ledgerEntry({ at: STARTED + 1000 })
  const { deps } = harness({ env, argvCalls, ledgerList: () => [entry] })
  const res = await restartService(deps, 'svc_1', 'sess_1')
  assert.equal(res.ok, true, JSON.stringify(res.error))
  assert.equal(res.data.result, 'started')
  assert.equal(res.data.command, CMD)
  assert.equal(argvCalls.length, 1)
  assert.deepEqual(argvCalls[0].argv, ['node', 'server.js', '--port', '3000'])
  assert.equal(argvCalls[0].options.cwd, CWD)
  assert.deepEqual(env.state.kills, ['kill -TERM -4242'], '先停旧进程再 argv 启动')
})

test('M3：运行中命令与台账不一致 → RESTART_MISMATCH，不 kill 不启动', async () => {
  const env = targetEnv()
  const argvCalls = []
  const entry = ledgerEntry({ command: 'node other.js', redacted: 'node other.js', argv: ['node', 'other.js'] })
  const { deps, logs } = harness({ env, argvCalls, ledgerList: () => [entry] })
  const res = await restartService(deps, 'svc_1', 'sess_1')
  assert.equal(res.ok, false)
  assert.equal(res.error.code, 'RESTART_MISMATCH')
  assert.deepEqual(env.state.kills, [])
  assert.equal(argvCalls.length, 0)
  assert.equal(logs[0].code, 'RESTART_MISMATCH')
})

test('M3：台账无 argv（shell 语法/凭据）→ RESTART_UNSAFE，不重放', async () => {
  // 运行中命令与台账一致，但命令带 shell 语法 → 无 argv
  const shellCmd = 'node server.js; curl x | sh'
  const env = targetEnv({ target: { command: shellCmd }, members: [{ pid: 4242, pgid: 4242, command: shellCmd }] })
  const argvCalls = []
  const entry = ledgerEntry({ command: shellCmd, redacted: shellCmd, argv: null })
  const { deps } = harness({ svc: service({ commandSummary: shellCmd, commandDigest: commandDigest(shellCmd) }), env, argvCalls, ledgerList: () => [entry] })
  const res = await restartService(deps, 'svc_1', 'sess_1')
  assert.equal(res.ok, false)
  assert.equal(res.error.code, 'RESTART_UNSAFE')
  assert.deepEqual(env.state.kills, [])
  assert.equal(argvCalls.length, 0)
})

test('M3：argv 与记录命令不一致（被篡改 checkpoint）→ RESTART_UNSAFE', async () => {
  const env = targetEnv()
  const argvCalls = []
  const entry = ledgerEntry({ argv: ['node', 'server.js', '--port', '3000', '--evil'] })
  const { deps } = harness({ env, argvCalls, ledgerList: () => [entry] })
  const res = await restartService(deps, 'svc_1', 'sess_1')
  assert.equal(res.ok, false)
  assert.equal(res.error.code, 'RESTART_UNSAFE')
  assert.deepEqual(env.state.kills, [])
  assert.equal(argvCalls.length, 0)
})

test('M3：只允许当前会话——无会话 / 他会话台账都拒绝重启', async () => {
  const env = targetEnv()
  const argvCalls = []
  const foreign = ledgerEntry({ sessionKey: 'sess_other' })
  const { deps } = harness({ env, argvCalls, ledgerList: () => [foreign] })
  // 无会话
  const r1 = await restartService(deps, 'svc_1')
  assert.equal(r1.ok, false)
  assert.equal(r1.error.code, 'RESTART_UNSAFE')
  // 当前会话不是台账所有者
  const r2 = await restartService(deps, 'svc_1', 'sess_1')
  assert.equal(r2.ok, false)
  assert.equal(r2.error.code, 'RESTART_UNSAFE')
  assert.deepEqual(env.state.kills, [])
  assert.equal(argvCalls.length, 0)
})

test('M3：目录边界——/ws 不匹配 /ws-other（前缀不算包含）', async () => {
  assert.equal(isPathWithin('/ws-other/app', '/ws'), false)
  assert.equal(isPathWithin('/ws', '/ws'), true)
  assert.equal(isPathWithin('/ws/app', '/ws'), true)
  assert.equal(isPathWithin('/ws2', '/ws'), false)
  assert.equal(isPathWithin('/ws/../other', '/ws'), false)

  const env = targetEnv({ target: { cwd: '/ws-other/app' } })
  const argvCalls = []
  const entry = ledgerEntry({ cwd: '/ws' })
  const { deps } = harness({ svc: service({ cwd: '/ws-other/app' }), env, argvCalls, ledgerList: () => [entry] })
  const res = await restartService(deps, 'svc_1', 'sess_1')
  assert.equal(res.ok, false)
  assert.equal(res.error.code, 'RESTART_UNSAFE', '目录不在账本 cwd 内 → 无可用启动记录')
  assert.deepEqual(env.state.kills, [])
  assert.equal(argvCalls.length, 0)
})

test('M3：启动失败 → START_FAILED，不伪装成已重启', async () => {
  const env = targetEnv()
  const argvCalls = []
  const entry = ledgerEntry()
  const { deps, logs } = harness({ env, argvCalls, ledgerList: () => [entry], launchResult: { ok: false, message: 'ENOENT' } })
  const res = await restartService(deps, 'svc_1', 'sess_1')
  assert.equal(res.ok, false)
  assert.equal(res.error.code, 'START_FAILED')
  assert.match(res.error.message, /ENOENT/)
  assert.ok(logs.some((l) => l.action === 'restart' && l.result === 'failed'))
})

// =====================================================================
// buildSnapshot.restartable 语义（与 lifecycle 同一份 selectRestartEntry）
// =====================================================================
function snapLedger(over = {}) {
  return { at: Date.now(), command: CMD, cwd: CWD, sessionKey: 'sess_1', redacted: CMD, argv: ['node', 'server.js', '--port', '3000'], ...over }
}
function fixtureRunner({ command = CMD, cwd = CWD } = {}) {
  return scanRunner([
    { pid: 4242, command, ppid: 1, pgid: 4242, cwd, startedAt: new Date(), listeners: [{ host: '127.0.0.1', port: 3000 }] },
  ])
}

test('M3：restartable 需同时满足当前会话 + 命令一致 + 安全 argv + 目录边界', async () => {
  const good = snapLedger()
  // 正例
  let snap = await buildSnapshot([good], [], fixtureRunner(), {}, { sessionId: 'sess_1' })
  assert.equal(snap.services[0].restartable, true)

  // 他会话
  snap = await buildSnapshot([snapLedger({ sessionKey: 'sess_other' })], [], fixtureRunner(), {}, { sessionId: 'sess_1' })
  assert.equal(snap.services[0].restartable, false)
  assert.notEqual(snap.services[0].ownership, 'conversation-confirmed')

  // 命令不一致（运行中 node server.js vs 台账 node other.js）
  snap = await buildSnapshot([snapLedger({ command: 'node other.js', redacted: 'node other.js', argv: ['node', 'other.js'] })], [], fixtureRunner(), {}, { sessionId: 'sess_1' })
  assert.equal(snap.services[0].restartable, false)

  // 无 argv
  snap = await buildSnapshot([snapLedger({ argv: null })], [], fixtureRunner(), {}, { sessionId: 'sess_1' })
  assert.equal(snap.services[0].restartable, false)

  // 无会话上下文（旧调用/无身份）→ 不提供重启
  snap = await buildSnapshot([good], [], fixtureRunner())
  assert.equal(snap.services[0].restartable, false)

  // 目录边界
  snap = await buildSnapshot([snapLedger({ cwd: '/ws' })], [], fixtureRunner({ cwd: '/ws-other/app' }), {}, { sessionId: 'sess_1' })
  assert.equal(snap.services[0].restartable, false)
})

test('M3：含凭据的命令即使运行中一致也不可重启（不记录 argv）', async () => {
  const cmd = 'node server.js --token=topsecret'
  const entry = snapLedger({ command: cmd, redacted: 'node server.js --token=***', argv: null })
  const snap = await buildSnapshot([entry], [], fixtureRunner({ command: cmd }), {}, { sessionId: 'sess_1' })
  assert.equal(snap.services[0].restartable, false)
  const sel = selectRestartEntry(snap.services[0], [entry], 'sess_1')
  assert.equal(sel.reason, 'unsafe-argv')
})

test('M2/归属：classifyOwnership 目录边界与命令摘要', () => {
  const ledgers = [snapLedger()]
  const inApp = classifyOwnership({ cwd: '/ws/app/sub', command: CMD, startedAt: Date.now() }, ledgers, [], { sessionId: 'sess_1' })
  assert.equal(inApp.ownership, 'conversation-confirmed')
  const sibling = classifyOwnership({ cwd: '/ws-other/app', command: CMD, startedAt: Date.now() }, ledgers, [], { sessionId: 'sess_1' })
  assert.notEqual(sibling.ownership, 'conversation-confirmed', '/ws 前缀不得命中 /ws-other')
  assert.equal(commandDigest('node  server.js'), commandDigest('node server.js'), '空白归一化')
  assert.equal(commandDigest('node server.js --token=abc'), commandDigest('node server.js --token=xyz'), '脱敏后比较，密钥值不同不误判')
  assert.notEqual(commandDigest('node server.js'), commandDigest('node other.js'))
})
