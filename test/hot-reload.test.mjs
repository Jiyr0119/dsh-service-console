// 0.7.1 热挂载/双装载幂等：locale.register / webServer.register / tools.register
// 在桌面 dshmarket 热更新时会被装载两次，第二次注册抛重复错误。
// 插件必须：跳过重复注册、仍完成 i18n 绑定、整体 apply 不炸。
// 运行：npm run build && node --test test/hot-reload.test.mjs
import { test } from 'node:test'
import assert from 'node:assert/strict'

const { registerDictionaries, bindTranslator } = await import('../lib/client/i18n.js')
const host = await import('../lib/index.js')

// ---------- client i18n（0.8.0：rc.5 类型化对象式注册） ----------
test('registerDictionaries：一次对象式注册全部语种（rc.5 契约）', () => {
  const calls = []
  const locale = {
    register(ns, dicts) {
      calls.push({ ns, langs: Object.keys(dicts) })
      return () => {}
    },
    bind: () => (key) => key,
  }
  registerDictionaries(locale, 'dsh-service-console', { zh: { a: '甲' }, en: { a: 'A' } })
  assert.deepEqual(calls, [{ ns: 'dsh-service-console', langs: ['zh', 'en'] }])
})

test('registerDictionaries 幂等：already has locale 静默跳过，其他错误留告警', () => {
  const warnings = []
  const original = console.warn
  console.warn = (...args) => warnings.push(args.join(' '))
  try {
    // 第二次热挂载：词典已由第一次装载注册，register 抛 already has locale
    registerDictionaries({ register() { throw new Error('locale namespace "ns" already has locale "zh"') }, bind: () => (k) => k }, 'ns', { zh: {} })
    assert.deepEqual(warnings, [], 'already has locale 是可预期的幂等路径，不应告警')
    // 真实注册失败必须留痕，而不是被静默吞成「UI 回显原始键」
    registerDictionaries({ register() { throw new Error('boom') }, bind: () => (k) => k }, 'ns', { zh: {} })
    assert.equal(warnings.length, 1)
    assert.match(warnings[0], /locale\.register\(ns\) failed: boom/)
  } finally {
    console.warn = original
  }
})

test('bindTranslator：注册抛错后仍绑定出可用翻译（事故根因回归）', () => {
  const dict = { 'entry.label': '服务', 'settings.refreshN': '{n} 秒' }
  const locale = {
    register() {
      throw new Error('already has locale')
    },
    // rc.5 的 bound 原生支持 params；这里故意忽略，以验证兜底插值
    bind: () => (key) => dict[key] ?? key,
  }
  registerDictionaries(locale, 'ns', { zh: dict, en: dict }) // 不应抛
  const t = bindTranslator(locale, 'ns')
  assert.equal(t('entry.label'), '服务', '不能退回原始键')
  assert.equal(t('settings.refreshN', { n: 5 }), '5 秒', '变量插值兜底')
  assert.equal(t('missing.key'), 'missing.key', '缺键回退')
})

test('bindTranslator：bind 失败时降级为原样键（不炸 UI）', () => {
  const t = bindTranslator({ register() {}, bind() { throw new Error('no locale') } }, 'ns')
  assert.equal(t('entry.label'), 'entry.label')
})

// ---------- host 双装载 ----------
function makeCtx(state, options = {}) {
  const gets = options.gets ?? []
  const stdTimer = options.stdTimer ?? { timeout: async () => {} }
  const ctx = {
    on() {},
    get(name) {
      gets.push(name)
      if (name === 'std:timer') return stdTimer
      if (name === 'tools') return state.tools
      if (name === 'workspaceRegistry') return state.workspaceRegistry
      return undefined
    },
    // M10 用 ctx.inject 等 projection 服务；假 ctx 里视为「不存在」，退回内存台账
    inject(deps, callback) {
      try { callback(makeCtx.length ? this : this) } catch { /* 假 ctx 下忽略 */ }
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
        if (state.routes.has(route.path)) {
          throw new Error('webserver: duplicate exact route "' + route.path + '"')
        }
        state.routes.set(route.path, route)
        return () => { state.routes.delete(route.path) }
      },
    },
  }
  // DSH 0.4 已移除 ctx.timer：读取旧属性必须失败，防止迁移回退。
  Object.defineProperty(ctx, 'timer', {
    get() { throw new Error('ctx.timer removed in DSH 0.4; read std:timer through ctx.get') },
  })
  return ctx
}

test('host 双装载幂等：第二次 apply 跳过重复路由，不炸且不重复注册', () => {
  const state = { routes: new Map(), effects: [], tools: undefined }
  const apply = host.default.apply
  apply(makeCtx(state))
  const firstCount = state.routes.size
  assert.ok(firstCount >= 6, '首次应注册全部路由，got ' + firstCount)
  // 第二次装载（dshmarket 热更新场景）：所有路由都重复——不得抛错
  apply(makeCtx(state))
  assert.equal(state.routes.size, firstCount, '重复注册被跳过')
  // 首次的 effect disposer 清理后路由消失（热卸载正常）
  for (const off of state.effects.slice(0, firstCount)) off()
  assert.equal(state.routes.size, 0, 'disposer 注销路由')
})

test('host 双装载 + tools：service_list 重复注册被跳过', () => {
  const state = { routes: new Map(), effects: [], tools: undefined }
  const registered = []
  state.tools = {
    register(tool) {
      if (registered.includes(tool.name)) throw new Error('tool "' + tool.name + '" already registered')
      registered.push(tool.name)
      return () => { registered.splice(registered.indexOf(tool.name), 1) }
    },
    get(name) {
      return registered.includes(name) ? {} : undefined
    },
  }
  const apply = host.default.apply
  apply(makeCtx(state))
  apply(makeCtx(state))
  assert.deepEqual(registered, ['service_list'], '工具只注册一次')
})

test('host 0.4 timer 迁移：inject 使用 std:timer，apply 只通过 ctx.get 读取 std:timer', () => {
  assert.equal(host.default.inject.includes('std:timer'), true, 'inject 必须声明 std:timer')
  assert.equal(host.default.inject.includes('timer'), false, '旧 timer 服务键不得再出现')
  const gets = []
  const state = { routes: new Map(), effects: [], tools: undefined }
  assert.doesNotThrow(() => host.default.apply(makeCtx(state, { gets })))
  assert.ok(gets.includes('std:timer'), 'apply 必须读取 std:timer')
  assert.equal(gets.includes('timer'), false, 'apply 不得读取旧 timer 键')
})

test('host 0.4 真实 cordis 接线：std:timer 就绪才激活；仅旧 timer 键不激活', async () => {
  const { Context } = await import('@deepseek-ai/cordis')
  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))
  const makeWebServer = (routes) => ({
    port: 6555,
    register(route) {
      routes.set(route.path, route)
      return () => { routes.delete(route.path) }
    },
  })

  // 只有旧 `timer` 服务：注入 `std:timer` 的插件必须保持 PENDING、不注册任何路由。
  const legacyRoutes = new Map()
  const legacyRoot = new Context()
  legacyRoot.provide('webServer', makeWebServer(legacyRoutes))
  legacyRoot.provide('timer', { timeout: async () => {} })
  const legacyFiber = legacyRoot.plugin(host.default)
  await sleep(30)
  assert.equal(legacyRoutes.size, 0, '仅旧 timer 键时插件不得激活')
  await legacyFiber.dispose()

  // 提供 std:timer：插件激活并注册全部路由；dispose 后路由被注销。
  const routes = new Map()
  const root = new Context()
  root.provide('webServer', makeWebServer(routes))
  root.provide('std:timer', { timeout: async () => {} })
  const fiber = root.plugin(host.default)
  await sleep(30)
  assert.equal(routes.size, 6, 'std:timer + webServer 就绪后应注册 6 条路由')
  await fiber.dispose()
  assert.equal(routes.size, 0, 'dispose 后路由应注销')
})

// ---------- P0-5 loopback 守卫（变更类路由拒绝非本机来源） ----------
const { isLoopbackCaller } = await import('../lib/index.js')

test('isLoopbackCaller：回环地址（含 IPv4-mapped）放行，其余拒绝', () => {
  for (const addr of ['127.0.0.1', '::1', '::ffff:127.0.0.1', '127.0.0.53', 'localhost']) {
    assert.equal(isLoopbackCaller(addr), true, String(addr))
  }
  // L11：缺失/空地址按非回环 fail-closed（同进程直调应走内部函数，不能借道路由）
  for (const addr of [undefined, null, '', '   ', '192.168.1.9', '10.0.0.2', '::ffff:192.168.1.9', '203.0.113.7', 'fe80::1']) {
    assert.equal(isLoopbackCaller(addr), false, String(addr))
  }
})

function fakeReq(remoteAddress) {
  return { socket: { remoteAddress } }
}
function fakeRes() {
  return {
    statusCode: 0,
    body: '',
    writeHead(status) { this.statusCode = status },
    end(body) { this.body = body },
  }
}

test('变更类路由：非回环来源返回 403 FORBIDDEN_REMOTE，本机来源放行', async () => {
  const state = { routes: new Map(), effects: [], tools: undefined }
  host.default.apply(makeCtx(state))

  for (const path of ['/dsh-sc/api/services/stop', '/dsh-sc/api/services/restart']) {
    const route = state.routes.get(path)
    assert.ok(route, path + ' 应已注册')
    const denied = fakeRes()
    await route.handler(fakeReq('192.168.1.9'), denied)
    assert.equal(denied.statusCode, 403, path + ' 必须拒绝远程来源')
    assert.match(denied.body, /FORBIDDEN_REMOTE/)
  }

  // 读接口对远程保持可用
  const scan = state.routes.get('/dsh-sc/api/services/scan')
  const read = fakeRes()
  await scan.handler(fakeReq('192.168.1.9'), read)
  assert.notEqual(read.statusCode, 403, '只读 scan 不应被 loopback 守卫拦截')
})

test('config：远程只读放行、远程写的请求被拒绝', async () => {
  const state = { routes: new Map(), effects: [], tools: undefined }
  host.default.apply(makeCtx(state))
  const route = state.routes.get('/dsh-sc/api/config')

  const remoteRead = fakeRes()
  await route.handler(fakeReq('192.168.1.9'), remoteRead)
  assert.equal(remoteRead.statusCode, 200, '远程读配置放行')

  const writeRes = fakeRes()
  const args = { action: 'update', patch: { showUnknown: false } }
  await route.handler({ ...fakeReq('192.168.1.9'), ...objectWithBody(args) }, writeRes)
  // M9：错误码映射到 HTTP 状态；FORBIDDEN_REMOTE → 403（原先一律 400）
  assert.equal(writeRes.statusCode, 403, '写配置在 handler 内被拒绝（FORBIDDEN_REMOTE → 403）')
  assert.match(writeRes.body, /FORBIDDEN_REMOTE/)
})

/** readJsonBody 通过 Symbol.asyncIterator 读 body；把 args 作为 JSON 流提供 */
function objectWithBody(args) {
  const text = JSON.stringify(args)
  return {
    async *[Symbol.asyncIterator]() {
      yield text
    },
  }
}
