// T2-6 Host 集成测试：真实系统命令 + 临时服务 harness
// 运行：npm run build && node --test test/integration.test.mjs
// 安全：只对测试自建的临时服务发信号；finally 中清理，绝不触碰真实用户进程。
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { execSync } from 'node:child_process'

const { buildSnapshot } = await import('../lib/host/service-registry.js')
const { stopService } = await import('../lib/host/lifecycle.js')

function startTempServer(port, detached = false) {
  const child = spawn(
    process.execPath,
    ['-e', `require('http').createServer((q,s)=>{s.end('ok')}).listen(${port},'127.0.0.1')`],
    { stdio: 'ignore', detached },
  )
  return child
}

function waitForPort(port, timeoutMs = 5000) {
  const deadline = Date.now() + timeoutMs
  while (Date.now() < deadline) {
    try {
      const out = execSync(`lsof -nP -iTCP:${port} -sTCP:LISTEN`, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] })
      if (out.includes('(LISTEN)')) return true
    } catch {
      /* not yet */
    }
  }
  return false
}

test('buildSnapshot 发现真实临时 HTTP 服务（端口/PID/命令/cwd）', async () => {
  const port = 8971
  const child = startTempServer(port)
  try {
    assert.ok(waitForPort(port), 'temp server should listen on ' + port)
    const snap = await buildSnapshot([], []) // 默认原生 runCommand（node:child_process）
    const svc = snap.services.find((s) => s.listeners.some((l) => l.port === port))
    assert.ok(svc, 'snapshot should contain the temp service on ' + port)
    assert.equal(svc.listeners[0].host, '127.0.0.1')
    assert.ok(svc.pid > 0)
    assert.ok(typeof svc.commandSummary === 'string' && svc.commandSummary.length > 0)
    assert.ok(svc.id.startsWith('svc_'))
    assert.ok(svc.fingerprint.startsWith('sha256:'))
    assert.ok(svc.ownership === 'other-local' || svc.ownership === 'workspace-inferred', 'ownership should be resolvable: ' + svc.ownership)
  } finally {
    child.kill('SIGTERM')
    child.kill('SIGKILL')
  }
})

test('stop 命令链路：kill 进程组后端口释放', async () => {
  const port = 8972
  const child = startTempServer(port)
  try {
    assert.ok(waitForPort(port))
    const snap = await buildSnapshot([], [])
    const svc = snap.services.find((s) => s.listeners.some((l) => l.port === port))
    assert.ok(svc, 'temp service found')
    // 仅对测试自建的单进程发 SIGTERM（temp server 与测试进程共享 pgid，不能使用 -pgid 以免误杀测试自身）
    execSync('kill -TERM ' + svc.pid, { stdio: 'ignore' })
    // 等待端口释放
    const deadline = Date.now() + 5000
    let released = false
    while (Date.now() < deadline) {
      try {
        execSync(`lsof -nP -iTCP:${port} -sTCP:LISTEN`, { stdio: ['ignore', 'pipe', 'ignore'] })
      } catch {
        released = true
        break
      }
    }
    assert.ok(released, 'port ' + port + ' should be released after SIGTERM')
  } finally {
    child.kill('SIGKILL')
  }
})

// ---------- M2 集成：真实 ps/lsof 复核 + 进程组含受保护进程拒绝（只碰测试自建进程） ----------
const HOST_UID = typeof process.getuid === 'function' ? process.getuid() : null
const GUARD = { protectedPids: [process.pid], hostUid: HOST_UID }

function realLifecycleDeps(guard = GUARD) {
  return {
    timer: { timeout: (ms) => new Promise((resolve) => setTimeout(resolve, Math.min(ms, 50))) },
    config: {
      refreshInterval: 5000, defaultScope: 'workspace', gracefulTimeout: 2000,
      showUnknown: true, forceKill: false, autoCleanup: false,
    },
    buildSnapshot: (sessionId) => buildSnapshot([], [], undefined, guard, { sessionId: sessionId ?? null }, undefined, 3000),
    ledgerList: () => [],
    logAction: () => {},
  }
}

function isAlive(pid) {
  try { process.kill(pid, 0); return true } catch { return false }
}

test('M2 集成：独立进程组临时服务——身份复核通过后按组停止，端口释放', async () => {
  const port = 8973
  // detached: true → 临时服务成为独立进程组组长（组内只有它自己），可安全用 -pgid
  const child = startTempServer(port, true)
  try {
    assert.ok(waitForPort(port), 'temp server should listen on ' + port)
    const snap = await buildSnapshot([], [], undefined, GUARD, {}, undefined, 3000)
    const svc = snap.services.find((s) => s.listeners.some((l) => l.port === port))
    assert.ok(svc, 'temp service found in snapshot')
    assert.equal(typeof svc.uid, 'number', 'snapshot 必须带 uid（lsof u 字段）')
    assert.equal(typeof svc.startedAt, 'number', 'snapshot 必须带 startedAt（lstart）')
    assert.equal(svc.processGroupId, child.pid, '独立进程组的 pgid 应等于子进程 pid')
    assert.equal(svc.protected, false)

    const res = await stopService(realLifecycleDeps(), svc.id, 'graceful')
    assert.equal(res.ok, true, JSON.stringify(res.error))
    assert.equal(res.data.result, 'stopped')
    const deadline = Date.now() + 3000
    while (Date.now() < deadline && isAlive(child.pid)) await new Promise((r) => setTimeout(r, 50))
    assert.equal(isAlive(child.pid), false, '目标进程应已被 SIGTERM 结束')
  } finally {
    try { child.kill('SIGKILL') } catch { /* ignore */ }
  }
})

test('M2 集成：快照 lstart/uid 与真实进程不一致 → PID_REUSED，不发信号、服务仍存活', async () => {
  const port = 8974
  const child = startTempServer(port, true)
  try {
    assert.ok(waitForPort(port), 'temp server should listen on ' + port)
    const snap = await buildSnapshot([], [], undefined, GUARD, {}, undefined, 3000)
    const real = snap.services.find((s) => s.listeners.some((l) => l.port === port))
    assert.ok(real)
    // 模拟快照与信号之间的竞态：快照里的 lstart 已不是当前进程（PID 复用场景）
    const stale = { ...real, startedAt: (real.startedAt ?? 0) + 1234 }
    const deps = {
      ...realLifecycleDeps(),
      buildSnapshot: async () => ({ scannedAt: Date.now(), count: 1, services: [stale], partialWarnings: [], ledgerCount: 0, scanError: null }),
    }
    const res = await stopService(deps, stale.id, 'graceful')
    assert.equal(res.ok, false)
    assert.equal(res.error.code, 'PID_REUSED')
    await new Promise((r) => setTimeout(r, 150))
    assert.equal(isAlive(child.pid), true, '复核失败时不得向真实进程发送信号')
    assert.ok(waitForPort(port, 1000), '端口应仍在监听')
  } finally {
    try { child.kill('SIGKILL') } catch { /* ignore */ }
  }
})
