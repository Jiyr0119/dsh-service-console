// DSH 0.4 workspace-environment 适配：Workspace 不再带 path，主目录来自
// workspaceRegistry.environments.mainDirectory(defaultEnvironmentId)。
// 这里同时覆盖纯映射与 Host 扫描路由的真实接线（真实 lsof + 临时服务）。
// 运行：npm run build && node --test test/workspaces.test.mjs
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync, spawn } from 'node:child_process'
import { mkdtempSync, realpathSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const { snapshotWorkspaces } = await import('../lib/host/workspaces.js')
const { classifyOwnership } = await import('../lib/host/ownership.js')
const host = await import('../lib/index.js')

test('0.4 工作区快照：mainDirectory(defaultEnvironmentId) 决定 path，并保持工作区归属可用', () => {
  const calls = []
  const environments = {
    mainDirectory(id) {
      assert.equal(this, environments, 'mainDirectory 必须以 environments 为 this 调用')
      calls.push(id)
      return id === 'env-1' ? '/ws/app' : '/ws/other'
    },
  }
  const registry = {
    list: () => [
      { id: 'w1', title: 'App', defaultEnvironmentId: 'env-1' },
      { id: 'w2', title: 'Other', defaultEnvironmentId: 'env-2' },
    ],
    environments,
  }
  const snapshots = snapshotWorkspaces(registry)
  assert.deepEqual(snapshots, [
    { id: 'w1', title: 'App', path: '/ws/app' },
    { id: 'w2', title: 'Other', path: '/ws/other' },
  ])
  assert.deepEqual(calls, ['env-1', 'env-2'])

  const inferred = classifyOwnership(
    { cwd: '/ws/app/sub', command: 'node server.js', startedAt: null },
    [],
    snapshots,
  )
  assert.equal(inferred.ownership, 'workspace-inferred')
  assert.match(inferred.evidence.join(' '), /\/ws\/app/)
})

test('0.4 工作区快照：单个环境解析失败只跳过该工作区，其余仍可用于归属', () => {
  const registry = {
    list: () => [
      { id: 'broken', title: 'Broken', defaultEnvironmentId: 'missing-env' },
      { id: 'ok', title: 'Ok', defaultEnvironmentId: 'env-ok' },
    ],
    environments: {
      mainDirectory(id) {
        if (id === 'missing-env') throw new Error('EnvironmentUnknownError')
        return '/ws/ok'
      },
    },
  }
  assert.deepEqual(snapshotWorkspaces(registry), [{ id: 'ok', title: 'Ok', path: '/ws/ok' }])
  const inferred = classifyOwnership(
    { cwd: '/ws/ok/pkg', command: 'node server.js', startedAt: null },
    [],
    snapshotWorkspaces(registry),
  )
  assert.equal(inferred.ownership, 'workspace-inferred')
})

test('0.4 工作区快照：缺失/异常注册表安全降级为空数组', () => {
  assert.deepEqual(snapshotWorkspaces(undefined), [])
  assert.deepEqual(snapshotWorkspaces(null), [])
  assert.deepEqual(snapshotWorkspaces({}), [])
  assert.deepEqual(snapshotWorkspaces({ list: () => { throw new Error('boom') } }), [])
  assert.deepEqual(snapshotWorkspaces({ list: () => 'not-an-array' }), [])
  // 0.4 必须通过 environments.mainDirectory 解析；缺失时不能凭空造路径
  assert.deepEqual(snapshotWorkspaces({ list: () => [{ id: 'w1', defaultEnvironmentId: 'env-1' }] }), [])
  assert.deepEqual(
    snapshotWorkspaces({
      list: () => [
        { id: 'w1', defaultEnvironmentId: 'env-1' },
        { id: 'w2', defaultEnvironmentId: '' },
        { id: 'w3', path: '/ws/legacy' }, // 0.4 Workspace 已无 path；旧 shape 不参与
        null,
      ],
      environments: { mainDirectory: (id) => (id === 'env-1' ? '/ws/one' : '') },
    }),
    [{ id: 'w1', title: undefined, path: '/ws/one' }],
  )
})

// ---------- Host 接线：真实扫描路由通过 mainDirectory 把工作区内进程标为 workspace-inferred ----------
function makeHostCtx(state) {
  return {
    on() {},
    get(name) {
      if (name === 'std:timer') return { timeout: async () => {} }
      if (name === 'tools') return state.tools
      if (name === 'workspaceRegistry') return state.workspaceRegistry
      return undefined
    },
    inject(_deps, callback) {
      try {
        callback({
          get: () => undefined,
          effect(fn) {
            const off = fn()
            state.effects.push(off)
            return off
          },
        })
      } catch { /* ignore */ }
      return () => {}
    },
    effect(fn) {
      const off = fn()
      state.effects.push(off)
      return off
    },
    webServer: {
      port: 6555,
      register(route) {
        state.routes.set(route.path, route)
        return () => state.routes.delete(route.path)
      },
    },
  }
}

function fakeReq(remoteAddress) {
  return {
    socket: { remoteAddress },
    async *[Symbol.asyncIterator]() {},
  }
}

function fakeRes() {
  return {
    statusCode: 0,
    body: '',
    writeHead(status) { this.statusCode = status },
    end(body) { this.body = body ?? '' },
  }
}

/** 临时 HTTP 服务：端口 0 由内核分配，进程 cwd 即工作区目录 */
function startTempServer(cwd) {
  const code = [
    "const http = require('http')",
    "const server = http.createServer((q, s) => s.end('ok'))",
    "server.listen(0, '127.0.0.1', () => console.log(String(server.address().port)))",
  ].join(';')
  const child = spawn(process.execPath, ['-e', code], { cwd, stdio: ['ignore', 'pipe', 'ignore'] })
  const port = new Promise((resolve, reject) => {
    let buffer = ''
    const onData = (chunk) => {
      buffer += String(chunk)
      const line = buffer.split('\n')[0]
      if (buffer.includes('\n')) {
        cleanup()
        resolve(Number(line.trim()))
      }
    }
    const onError = (error) => { cleanup(); reject(error) }
    const onExit = (code) => { cleanup(); reject(new Error('temp server exited early: ' + String(code))) }
    const cleanup = () => {
      child.stdout.off('data', onData)
      child.off('error', onError)
      child.off('exit', onExit)
    }
    child.stdout.on('data', onData)
    child.on('error', onError)
    child.on('exit', onExit)
  })
  return { child, port }
}

function waitForPort(port, timeoutMs = 5000) {
  const deadline = Date.now() + timeoutMs
  while (Date.now() < deadline) {
    try {
      const out = execFileSync('lsof', ['-nP', `-iTCP:${port}`, '-sTCP:LISTEN'], {
        encoding: 'utf8',
        stdio: ['ignore', 'pipe', 'ignore'],
      })
      if (out.includes('(LISTEN)')) return true
    } catch { /* not yet */ }
  }
  return false
}

test('Host 扫描路由：用 environments.mainDirectory 将工作区内进程标为 workspace-inferred', async () => {
  const directory = realpathSync(mkdtempSync(join(tmpdir(), 'dsh-sc-workspace-')))
  const { child, port: portPromise } = startTempServer(directory)
  try {
    const port = await portPromise
    assert.ok(Number.isInteger(port) && port > 0, '临时服务应报告端口')
    assert.ok(waitForPort(port), '临时服务应在 lsof 中可见: ' + port)

    const envCalls = []
    const registry = {
      list: () => [{ id: 'ws-temp', title: 'Temp WS', defaultEnvironmentId: 'env-temp' }],
      environments: {
        mainDirectory(id) {
          envCalls.push(id)
          return directory
        },
      },
    }
    const state = { routes: new Map(), effects: [], tools: undefined, workspaceRegistry: registry }
    host.default.apply(makeHostCtx(state))
    const route = state.routes.get('/dsh-sc/api/services/scan')
    assert.ok(route, 'scan 路由应已注册')

    const res = fakeRes()
    await route.handler(fakeReq('127.0.0.1'), res)
    const body = JSON.parse(res.body)
    assert.equal(res.statusCode, 200, res.body)
    assert.equal(body.ok, true)
    const svc = body.data.services.find((entry) => entry.listeners.some((listener) => listener.port === port))
    assert.ok(svc, '扫描结果应包含临时服务 :' + port)
    assert.equal(
      svc.ownership,
      'workspace-inferred',
      '工作区主目录内的进程应归为 workspace-inferred: ' + JSON.stringify(svc.ownershipEvidence),
    )
    assert.match(svc.ownershipEvidence.join(' '), /cwd under workspace/)
    assert.deepEqual(envCalls, ['env-temp'], '应按 defaultEnvironmentId 调用 mainDirectory')
  } finally {
    child.kill('SIGKILL')
    await new Promise((resolve) => {
      if (child.exitCode !== null || child.signalCode !== null) resolve()
      else child.once('exit', resolve)
    })
    rmSync(directory, { recursive: true, force: true })
  }
})
