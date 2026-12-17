// P0-1 单元测试：受保护进程判定（纯函数 + buildSnapshot 集成 + 生命周期门禁）
// 运行：npm run build && node --test test/protection.test.mjs
import { test } from 'node:test'
import assert from 'node:assert/strict'

const { classifyProtection } = await import('../lib/host/protection.js')
const { buildSnapshot } = await import('../lib/host/service-registry.js')
import { scanRunner } from './scan-fixtures.mjs'
const { restartService, stopService } = await import('../lib/host/lifecycle.js')

// ---------- classifyProtection 纯规则 ----------
test('DSH Web 控制台端口 → 受保护（IPv4/IPv6 双监听证据去重）', () => {
  const r = classifyProtection(
    { pid: 4242, name: 'node', command: 'node dsh-web', cwd: '/ws/dsh', listeners: [
      { port: 3090, user: 'jonathan' },
      { port: 3090, user: 'jonathan' },
    ] },
    { protectedPorts: [3090] },
  )
  assert.equal(r.protected, true)
  assert.equal(r.evidence.length, 1, '同端口重复证据只保留一条')
  assert.match(r.evidence[0], /:3090/)
})

test('宿主进程 PID → 受保护', () => {
  const r = classifyProtection(
    { pid: 777, name: 'node', command: 'node host.js', cwd: null, listeners: [{ port: 18080, user: 'jonathan' }] },
    { protectedPids: [777] },
  )
  assert.equal(r.protected, true)
  assert.match(r.evidence[0], /pid 777/)
})

test('pid ≤ 1 / root 用户 / 系统关键进程 / 系统目录 cwd → 受保护', () => {
  assert.equal(classifyProtection({ pid: 1, listeners: [] }).protected, true)
  assert.equal(
    classifyProtection({ pid: 3333, name: 'redis-server', command: 'redis-server *:6379', listeners: [{ port: 6379, user: 'root' }] }).protected,
    true,
  )
  assert.equal(
    classifyProtection({ pid: 55, name: 'sshd', command: '/usr/sbin/sshd -D', listeners: [{ port: 22, user: 'root' }] }).evidence.some((e) => e.includes('sshd')),
    true,
    'basename 匹配：/usr/sbin/sshd 也命中',
  )
  assert.equal(classifyProtection({ pid: 9, cwd: '/System/Library/LaunchDaemons', listeners: [] }).protected, true)
  assert.equal(
    classifyProtection({
      pid: 70,
      command: '/System/Library/CoreServices/ControlCenter.app/Contents/MacOS/ControlCenter',
      listeners: [],
    }).protected,
    true,
    '系统二进制路径（cwd 非系统目录时）',
  )
})

test('普通 dev 服务与临时目录 cwd 不受保护', () => {
  assert.deepEqual(
    classifyProtection({ pid: 1111, name: 'node', command: 'node server.js', cwd: '/ws/app', listeners: [{ port: 5173, user: 'jonathan' }] }),
    { protected: false, evidence: [] },
  )
  assert.equal(classifyProtection({ pid: 12, cwd: '/private/tmp/demo', listeners: [] }).protected, false, '/private/tmp 是开发临时目录')
  assert.equal(classifyProtection({ pid: 13, cwd: '/private/var/folders/xy/tmp', listeners: [] }).protected, false)
  assert.equal(classifyProtection({ pid: 14, cwd: null, listeners: [{ port: 8080, user: 'jonathan' }] }).protected, false, 'user 未知时不误判')
  assert.equal(
    classifyProtection({ pid: 21, command: '/usr/local/bin/npm run dev', cwd: '/ws/app', listeners: [] }).protected,
    false,
    '/usr/local 用户软件不误伤',
  )
  assert.equal(
    classifyProtection({ pid: 22, command: '/opt/homebrew/bin/node server.js', cwd: '/ws/app', listeners: [] }).protected,
    false,
    '/opt/homebrew 工具链不误伤',
  )
  assert.equal(
    classifyProtection({ pid: 23, name: 'postgres', command: '/usr/local/bin/postgres -D /usr/local/var/postgres', cwd: '/usr/local/var/postgres', listeners: [{ port: 5432, user: 'jonathan' }] }).protected,
    false,
    '/usr/local（Homebrew）下的 cwd 不是系统目录',
  )
})

// ---------- buildSnapshot 集成 ----------
const fakeRunner = () => scanRunner([
  { pid: 1111, command: 'node server.js', ppid: 999, pgid: 999, user: 'jonathan', cwd: '/ws/app', listeners: [{ host: '127.0.0.1', port: 9001 }] },
  { pid: 4242, command: 'node dsh-web', ppid: 999, pgid: 999, user: 'jonathan', cwd: '/ws/dsh', listeners: [{ host: '127.0.0.1', port: 3090 }] },
  { pid: 3333, command: 'redis-server *:6379', ppid: 999, pgid: 999, user: 'root', cwd: '/usr/local/var', listeners: [{ host: '*', port: 6379 }] },
])

test('buildSnapshot：DSH 端口与 root 进程标记为 protected/受保护，普通服务不受影响', async () => {
  const snap = await buildSnapshot([], [], fakeRunner(), { protectedPorts: [3090] })
  assert.equal(snap.services.length, 3)

  const dsh = snap.services.find((x) => x.pid === 4242)
  assert.equal(dsh.protected, true)
  assert.equal(dsh.ownership, 'protected', '受保护是五级归属之一')
  assert.ok(dsh.ownershipEvidence.some((e) => e.includes('DSH Web console')))
  assert.ok(dsh.ownershipEvidence.some((e) => e.includes('/ws/dsh')), '原归属证据仍保留')

  const redis = snap.services.find((x) => x.pid === 3333)
  assert.equal(redis.protected, true, 'root 用户进程受保护')
  assert.ok(redis.ownershipEvidence.some((e) => e.includes('root')))

  const app = snap.services.find((x) => x.pid === 1111)
  assert.equal(app.protected, false)
  assert.equal(app.ownership, 'other-local', '非受保护服务归属不受影响')
})

test('buildSnapshot：不传 guard 时行为不变（向后兼容）', async () => {
  const snap = await buildSnapshot([], [], fakeRunner())
  const dsh = snap.services.find((x) => x.pid === 4242)
  assert.equal(dsh.protected, false, '无 guard 时 DSH 端口服务不被标记')
  assert.notEqual(dsh.ownership, 'protected')
  assert.equal(snap.services.find((x) => x.pid === 1111).protected, false)
})

// ---------- 生命周期门禁 ----------
test('restartService：受保护服务直接拒绝（先于 restartable 判定）', async () => {
  const deps = {
    timer: { timeout: async () => undefined },
    config: { refreshInterval: 5000, defaultScope: 'workspace', gracefulTimeout: 3000, showUnknown: true, forceKill: false, autoCleanup: false },
    buildSnapshot: async () => ({
      services: [{ id: 'svc_p', ownership: 'protected', protected: true, restartable: true, pid: 4242 }],
    }),
    ledgerList: () => [],
    logAction: () => {},
    commandRunner: async () => ({ stdout: '', stderr: '', code: 0 }),
  }
  const res = await restartService(deps, 'svc_p')
  assert.equal(res.ok, false)
  assert.equal(res.error.code, 'PROTECTED_PROCESS')

  const stop = await stopService(deps, 'svc_p', 'graceful')
  assert.equal(stop.ok, false)
  assert.equal(stop.error.code, 'PROTECTED_PROCESS', '停止侧原有门禁仍生效')
})
