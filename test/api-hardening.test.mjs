// L11/L8 路由层加固：显式 auth:'required' / 请求体 64 KiB 上限 / 限流 / 非 owner principal 拒绝
// 运行：npm run build && node --test test/api-hardening.test.mjs
import { test } from 'node:test'
import assert from 'node:assert/strict'

const host = await import('../lib/index.js')
const { MAX_REQUEST_BODY_BYTES, isLoopbackCaller } = host

function makeCtx(state, services = {}) {
  const stdTimer = services['std:timer'] ?? { timeout: async () => undefined }
  return {
    get(name) {
      if (name === 'tools') return undefined
      if (name === 'std:timer') return stdTimer
      if (name in services) return services[name]
      return undefined
    },
    on() {},
    inject(_deps, callback) {
      try { callback(this) } catch { /* ignore */ }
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
        if (state.routes.has(route.path)) throw new Error('duplicate route ' + route.path)
        state.routes.set(route.path, route)
        return () => { state.routes.delete(route.path) }
      },
    },
  }
}

function makeApp(services) {
  const state = { routes: new Map(), effects: [] }
  host.default.apply(makeCtx(state, services))
  return state
}

function fakeReq(remoteAddress, chunks = []) {
  return {
    socket: { remoteAddress },
    async *[Symbol.asyncIterator]() {
      for (const c of chunks) yield typeof c === 'string' ? Buffer.from(c) : c
    },
  }
}
function fakeRes() {
  return {
    statusCode: 0,
    headers: {},
    body: '',
    writeHead(status, headers) { this.statusCode = status; this.headers = headers ?? {} },
    end(body) { this.body = body ?? '' },
  }
}
function jsonResponse(res) {
  try { return JSON.parse(res.body) } catch { return null }
}

const ROUTES = [
  '/dsh-sc/api/services/scan',
  '/dsh-sc/api/services/detail',
  '/dsh-sc/api/services/stop',
  '/dsh-sc/api/services/restart',
  '/dsh-sc/api/config',
  '/dsh-sc/api/actions',
]

test('L11：全部 API 路由显式声明 auth:"required"（不依赖平台默认策略）', () => {
  const state = makeApp()
  assert.equal(state.routes.size, ROUTES.length)
  for (const path of ROUTES) {
    const route = state.routes.get(path)
    assert.ok(route, path + ' 必须注册')
    assert.equal(route.auth, 'required', path + ' 必须显式 auth required')
    assert.equal(route.kind, 'exact')
  }
})

test('L11：缺失/空来源地址按非回环 fail-closed；回环才放行', () => {
  for (const addr of [undefined, null, '', '  ']) assert.equal(isLoopbackCaller(addr), false, String(addr))
  for (const addr of ['127.0.0.1', '::1', '::ffff:127.0.0.1', 'localhost']) assert.equal(isLoopbackCaller(addr), true, addr)
  for (const addr of ['192.168.1.9', '10.0.0.2', '::ffff:192.168.1.9']) assert.equal(isLoopbackCaller(addr), false, addr)
})

test('L11：非 owner principal（平台未来放开时）一律 403，不进入业务 handler', async () => {
  const state = makeApp()
  const route = state.routes.get('/dsh-sc/api/actions')
  const denied = fakeRes()
  await route.handler(fakeReq('127.0.0.1'), denied, { principal: { kind: 'guest' } })
  assert.equal(denied.statusCode, 403)
  assert.equal(jsonResponse(denied).error.code, 'FORBIDDEN_REMOTE')
  const allowed = fakeRes()
  await route.handler(fakeReq('127.0.0.1'), allowed, { principal: { kind: 'owner' } })
  assert.equal(allowed.statusCode, 200)
  assert.equal(jsonResponse(allowed).ok, true)
})

test('L8：请求体 64 KiB 边界——恰好 64 KiB 接受，多 1 字节 413', async () => {
  const state = makeApp()
  const route = state.routes.get('/dsh-sc/api/actions')
  const prefix = '{"pad":"'
  const suffix = '"}'
  const exact = prefix + 'a'.repeat(MAX_REQUEST_BODY_BYTES - Buffer.byteLength(prefix) - Buffer.byteLength(suffix)) + suffix
  assert.equal(Buffer.byteLength(exact), MAX_REQUEST_BODY_BYTES)
  const ok = fakeRes()
  await route.handler(fakeReq('127.0.0.1', [exact]), ok)
  assert.equal(ok.statusCode, 200, '恰好 64 KiB 必须通过')

  // 分块流式发送，超限立即拒绝（不必读完整个 body）
  const over = fakeRes()
  await route.handler(fakeReq('127.0.0.1', ['{"pad":"' + 'a'.repeat(40 * 1024), 'a'.repeat(40 * 1024), '"}']), over)
  assert.equal(over.statusCode, 413)
  assert.equal(jsonResponse(over).ok, false)
  assert.equal(jsonResponse(over).error.code, 'BAD_REQUEST')
  assert.equal(over.headers.connection, 'close')
})

test('L8：非法 JSON / 非对象 JSON 返回 400，不进入 handler', async () => {
  const state = makeApp()
  const route = state.routes.get('/dsh-sc/api/actions')
  for (const raw of ['{oops', '[]', 'null', '"str"', '42']) {
    const res = fakeRes()
    await route.handler(fakeReq('127.0.0.1', [raw]), res)
    assert.equal(res.statusCode, 400, raw)
    assert.equal(jsonResponse(res).error.code, 'BAD_REQUEST', raw)
  }
})

test('L8：变更类路由限流——第 6 次突发请求返回 429 RATE_LIMITED（且不进入业务）', async () => {
  const state = makeApp()
  const route = state.routes.get('/dsh-sc/api/services/restart')
  const statuses = []
  for (let i = 0; i < 6; i += 1) {
    const res = fakeRes()
    // serviceId 非法 → 业务层立刻 400（不触发真实扫描）；第 6 次在限流层就被拦下
    await route.handler(fakeReq('127.0.0.1', [JSON.stringify({ serviceId: 'bad id!', sessionId: 'sess_x' })]), res)
    statuses.push(res.statusCode)
  }
  assert.deepEqual(statuses.slice(0, 5), [400, 400, 400, 400, 400])
  assert.equal(statuses[5], 429)
})

test('L8：config 写路由限流（校验失败不落盘；第 11 次突发 429）', async () => {
  const state = makeApp()
  const route = state.routes.get('/dsh-sc/api/config')
  const statuses = []
  for (let i = 0; i < 11; i += 1) {
    const res = fakeRes()
    await route.handler(fakeReq('127.0.0.1', [JSON.stringify({ action: 'update', patch: { unknownKey: 1 } })]), res)
    statuses.push(res.statusCode)
  }
  assert.deepEqual(statuses.slice(0, 10), Array(10).fill(400))
  assert.equal(statuses[10], 429)
})

test('L8/L11：远程来源仍不得停止/重启/写配置', async () => {
  const state = makeApp()
  for (const path of ['/dsh-sc/api/services/stop', '/dsh-sc/api/services/restart', '/dsh-sc/api/config']) {
    const res = fakeRes()
    const body = path.endsWith('/config') ? { action: 'update', patch: { showUnknown: false } } : { serviceId: 'svc_x' }
    await state.routes.get(path).handler(fakeReq('192.168.1.9', [JSON.stringify(body)]), res)
    assert.equal(res.statusCode, 403, path)
    assert.match(res.body, /FORBIDDEN_REMOTE/)
  }
})
