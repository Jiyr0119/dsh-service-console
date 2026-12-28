// 客户端 slot 注册「崩溃安全」回归（0.16.1）
//
// 为什么需要这个文件：平台 ui-slots 的 `register()` 在「同 cell + 同 priority」
// 时**同步 throw**；而 `slots.inject(name, cb)` 的两条失败路径完全不同：
//   1. 槽已声明：cb 同步执行，异常同步抛给调用栈（插件自己 catch 能接住）；
//   2. 槽晚到（owner 包晚于本插件 apply）：声明事件回调里的异常被
//      `queueMicrotask(() => { throw failure })` 重抛，**任何插件 try/catch 都接不住**，
//      等于 web boot 级崩溃（registry.ts:270-284）。
// 旧实现 `registerSafely` 只包住 inject 的首次调用，第 2 条路径完全裸奔；且省略
// priority、重复 apply 静默。本文件用**平台真 SlotCore**（node_modules 里
// `@deepseek-ai/dsh-client-ui-slots` 的原样产物）作账本，再按 ui-renderer
// `registry.ts` 的 inject 语义逐行复刻测试替身，覆盖：
//   · 顺序置换（先 apply 后声明 / 先声明后 apply / 逐个逆序声明）
//   · 重复 apply（同一 ctx 两次）与重复 apply + dispose 后重装
//   · 单点注册失败隔离（含「声明晚到 + 注册抛错」不得产生不可捕获 microtask）
//   · 显式 priority、self registrant、owner 包注入、toolview key / section id 契约
//
// 运行：npm run build && node --test test/client-slots.test.mjs

import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const HERE = dirname(fileURLToPath(import.meta.url))
const ROOT = resolve(HERE, '..')
const require = createRequire(join(ROOT, 'lib/client.js'))

const PKG = '@jiyr0119/dsh-service-console'
/** tab 类型 id 与 stage-two 三个 seat 的 dispatch key（见 src/client/index.tsx） */
const TAB_ID = PKG
const SECTION_ID = 'dsh-service-console'

// ---------- 平台真 SlotCore：只替换浏览器 ModuleLoader 门面 ----------
const windowStub = {
  __ModuleLoader__: { load() {} },
  addEventListener() {},
  removeEventListener() {},
}
globalThis.window = windowStub

let slotCoreRegistration
windowStub.__ModuleLoader__.load = (registration) => { slotCoreRegistration = registration }
await import(pathToFileURL(join(ROOT, 'node_modules/@deepseek-ai/dsh-client-ui-slots/lib/client.js')).href)
assert.ok(slotCoreRegistration, 'slot core bundle 未注册（导入路径变了？）')
const { SlotCore } = slotCoreRegistration.factory(() => {
  throw new Error('slot core 不应 require 外部模块')
})

// ---------- 本插件的真实构建产物（与运行时同一份 lib/client.js） ----------
let pluginRegistration
windowStub.__ModuleLoader__.load = (registration) => { pluginRegistration = registration }
await import(pathToFileURL(join(ROOT, 'lib/client.js')).href)
assert.ok(pluginRegistration, '插件 client bundle 未注册')
const plugin = pluginRegistration.factory((specifier) => require(specifier))
assert.equal(typeof plugin.apply, 'function', 'client bundle 必须导出 apply')

// ---------- 平台槽位目录（真机槽规格 + owner 包，来自 DSH 0.3.0-rc.3 catalog） ----------
/** 本仓注册的 6 个槽：key/kind 与平台 SlotMap 一致 */
const SLOT_SPECS = {
  'sidebar.right.pane.tab': { kind: 'keyed', scope: 'session' },
  'sidebar.right.pane.tab.title': { kind: 'keyed', scope: 'session' },
  'settings.section': { kind: 'list', scope: 'root' },
  'settings.section.icon': { kind: 'list', scope: 'root', inline: true },
  'tool.call.toolview': { kind: 'keyed', scope: 'session' },
  'conversation.input.dock': { kind: 'list', scope: 'session' },
}
/** 每个槽的 owner 包：**必须**在 package.json dsh.client.inject 里，否则声明晚到会裸抛 */
const SLOT_OWNERS = {
  'sidebar.right.pane.tab': '@deepseek-ai/dsh-client-ui-sidebar-right',
  'sidebar.right.pane.tab.title': '@deepseek-ai/dsh-client-ui-sidebar-right',
  'settings.section': '@deepseek-ai/dsh-client-ui-settings-general',
  'settings.section.icon': '@deepseek-ai/dsh-client-ui-settings-general',
  'tool.call.toolview': '@deepseek-ai/dsh-client-ui-tool',
  'conversation.input.dock': '@deepseek-ai/dsh-client-ui-conversation',
}
/** 平台已占用的 cell（catalog 摘录）：本仓 key/id 必须与之不相交 */
const PLATFORM_CELLS = {
  'sidebar.right.pane.tab': ['guide', 'files', 'browser', 'terminal', 'plan'],
  'sidebar.right.pane.tab.title': ['guide', 'files', 'browser', 'terminal', 'plan'],
  'settings.section': ['general', 'models', 'account', 'agent-presets', 'remote-connection'],
  'settings.section.icon': [],
  'tool.call.toolview': ['bash', 'read', 'write', 'apply_patch', 'web_search'],
  'conversation.input.dock': ['queue', 'todo', 'goal', 'timeline'],
}
/** 本仓每个槽的注册形状断言 */
const EXPECTED_CELL = {
  'sidebar.right.pane.tab': (options) => options.key === TAB_ID,
  'sidebar.right.pane.tab.title': (options) => options.key === TAB_ID,
  'settings.section': (options) => options.id === SECTION_ID && options.order === 35,
  'settings.section.icon': (options) => options.id === SECTION_ID,
  'tool.call.toolview': (options) => options.key === 'service_list',
  'conversation.input.dock': (options) => options.id === SECTION_ID && options.order === 10,
}

// ---------- 测试替身 1：真 SlotCore + 逐行复刻 ui-renderer 的 inject ----------
/** 平台 SlotRegistry.inject 的忠实复刻（registry.ts:228-285）
 *
 *  - 声明已活：callback 同步执行；其抛错由本次 inject 的调用栈同步传播；
 *  - 声明晚到：订阅 declaration 事件，声明到来时再跑；此路径的异常按平台语义
 *    `stop()` 后 `queueMicrotask(() => { throw failure })` —— 不可捕获，必须避免；
 *  - 声明塌陷：dispose 已生效的贡献，等下一次声明重跑。
 */
function injectLike(core, key, callback) {
  let active
  let activeEpoch
  let stopped = false
  let unsubscribe = () => {}
  const stop = () => {
    if (stopped) return
    stopped = true
    unsubscribe()
    const dispose = active
    active = undefined
    activeEpoch = undefined
    dispose?.()
  }
  const reconcile = () => {
    if (stopped) return
    const spec = core.spec(key)
    const epoch = core.declarationEpoch(key)
    if (active !== undefined && activeEpoch === epoch) return
    const dispose = active
    active = undefined
    activeEpoch = undefined
    dispose?.()
    if (spec === undefined) return
    const disposeEffect = callback()
    active = typeof disposeEffect === 'function' ? disposeEffect : () => {}
    activeEpoch = epoch
  }
  const changed = () => {
    try {
      reconcile()
    } catch (error) {
      stop()
      const failure = error instanceof Error ? error : new Error(String(error))
      queueMicrotask(() => { throw failure })
    }
  }
  unsubscribe = core.subscribeDeclaration(key, changed)
  try {
    reconcile()
  } catch (error) {
    stop()
    throw error
  }
  return stop
}

/** slots 服务替身：spec/entries 直通真 core，register 直通真 core（保留其 throw），
 *  inject 用上面的复刻。`faults` 用来注入单点失败，验证隔离。 */
function makeSlots(core, options = {}) {
  const registerFaults = options.registerFaults ?? new Set()
  const injectFaults = options.injectFaults ?? new Set()
  return {
    spec: (key) => core.spec(key),
    entries: (key) => core.entries(key),
    register: (options_, component) => {
      if (registerFaults.has(options_.name)) {
        throw new Error('injected register failure for ' + options_.name)
      }
      return core.register(options_, component)
    },
    inject: (key, callback) => {
      if (injectFaults.has(key)) throw new Error('injected inject failure for ' + key)
      return injectLike(core, key, callback)
    },
  }
}

// ---------- 测试替身 2：cordis ctx 的最小面（effect / inject / timer / 插件服务）----------
function makeCtx(slots, services = {}, options = {}) {
  const effects = []
  const gets = options.gets ?? []
  const allServices = {
    locale: { register() {}, bind: () => (key) => key },
    shortcuts: { register: () => () => {} },
    ...services,
  }
  const ctx = {
    slots,
    sidebarRight: {
      mounted: { getSnapshot: () => undefined },
      tabsIn: () => [],
      openTab() {},
      openTabFromTarget() {},
      close() {},
      commandTarget: () => undefined,
    },
    sidebarRightTabs: { register: () => () => {} },
    effect(fn) {
      const dispose = fn()
      const stop = typeof dispose === 'function' ? dispose : () => {}
      effects.push(stop)
      return stop
    },
    inject(_dependencies, callback) {
      callback({
        get: (name) => allServices[name],
        effect(fn) {
          const dispose = fn()
          return typeof dispose === 'function' ? dispose : () => {}
        },
      })
    },
    get(name) {
      gets.push(name)
      if (options.timerKeyThrows === true && name === 'timer') {
        throw new Error('legacy timer key must not be read while std:timer is available')
      }
      return allServices[name]
    },
  }
  Object.defineProperty(ctx, 'timer', {
    get() { throw new Error('ctx.timer is not part of the client timer contract; read through ctx.get') },
  })
  ctx.dispose = () => {
    while (effects.length > 0) effects.pop()()
  }
  return ctx
}

// ---------- 平台账本与断言工具 ----------
/** 声明本仓用到的 6 个槽（一次 registerFactory = 平台 owner 包的 children 表） */
function declareAll(core, factoryName = 'owner:all') {
  core.registerFactory({ name: factoryName, scope: 'root', children: { ...SLOT_SPECS } }, () => null)
}

function declareOne(core, slot) {
  core.registerFactory({ name: 'owner:' + slot, scope: 'root', children: { [slot]: SLOT_SPECS[slot] } }, () => null)
}

/** 预置平台已发布的条目：证明本仓的 key/id 与平台不同、不误判冲突 */
function seedPlatform(core) {
  const seed = (slot, options) => core.register({ name: slot, priority: 0, ...options }, () => null)
  seed('sidebar.right.pane.tab', { key: 'guide', registrant: 'client-ui-sidebar-right' })
  seed('sidebar.right.pane.tab.title', { key: 'guide', registrant: 'client-ui-sidebar-right' })
  seed('settings.section', { id: 'general', order: 0, registrant: 'client-ui-settings-general' })
  seed('tool.call.toolview', { key: 'bash', registrant: 'client-ui-tool' })
  seed('conversation.input.dock', { id: 'queue', registrant: 'client-ui-conversation' })
}

/** 取本插件的注册条目：self registrant 是幂等与冲突留痕的判定依据 */
function ourEntries(core, slot) {
  return core.entries(slot).filter((entry) => entry.registrant === PKG)
}

function assertRegisteredOnce(core) {
  for (const [slot, matches] of Object.entries(EXPECTED_CELL)) {
    const entries = ourEntries(core, slot)
    assert.equal(entries.length, 1, slot + ' 应恰好一个本插件注册，实际 ' + entries.length)
    const entry = entries[0]
    // priority 显式写 0：core 只在传入时才把 priority 记进 options；缺省是 undefined
    assert.equal(entry.options.priority, 0, slot + ' 必须显式 priority: 0（缺省 0 同 cell 同 priority 会 throw）')
    assert.ok(matches(entry.options), slot + ' 的 key/id 与预期不符: ' + JSON.stringify(entry.options))
  }
}

/** 捕获 console.warn / console.error，验证「非静默失败」 */
function captureConsole(fn) {
  const calls = { warn: [], error: [] }
  const originalWarn = console.warn
  const originalError = console.error
  console.warn = (...args) => { calls.warn.push(args.map(String).join(' ')) }
  console.error = (...args) => { calls.error.push(args.map(String).join(' ')) }
  try {
    return { result: fn(), calls }
  } finally {
    console.warn = originalWarn
    console.error = originalError
  }
}

/** 顺序 A/B 共用的核心断言：6 个注册点齐全、cell 正确、与平台条目共存 */
function assertComposition(core) {
  assertRegisteredOnce(core)
  // 平台条目未被顶掉
  assert.equal(core.entries('settings.section').filter((e) => e.options.id === 'general').length, 1)
  assert.equal(core.entries('tool.call.toolview').filter((e) => e.options.key === 'bash').length, 1)
  assert.equal(core.entries('conversation.input.dock').filter((e) => e.options.id === 'queue').length, 1)
  // entriesOfSlot 的 winner 每个 cell 一条，不出现同 cell 双 0 位
  for (const slot of Object.keys(SLOT_SPECS)) {
    const winners = core.entriesOfSlot(slot)
    const cells = winners.map((e) => e.options.key ?? e.options.id ?? '<single>')
    assert.equal(new Set(cells).size, cells.length, slot + ' 出现同 cell 重复 winner')
  }
}

// ============================ 用例 ============================

test('替身保真度：同 cell 同 priority 必抛、不同 priority 遮蔽（与平台 ui-slots 一致）', () => {
  const core = new SlotCore()
  declareAll(core)
  core.register({ name: 'settings.section', id: 'x', priority: 0 }, () => null)
  assert.throws(
    () => core.register({ name: 'settings.section', id: 'x', priority: 0 }, () => null),
    /already has an entry with id "x" at priority 0/,
  )
  // 不同 priority 是遮蔽（低者渲染），不算冲突
  core.register({ name: 'settings.section', id: 'x', priority: -1 }, () => null)
  const winner = core.entriesOfSlot('settings.section').find((e) => e.options.id === 'x')
  assert.equal(winner.options.priority, -1, '低 priority 应成为该 cell 的 winner')
})

test('顺序 A：插件先 apply、owner 声明晚到 —— 声明到达后 6 个注册点全部生效', () => {
  const core = new SlotCore()
  const ctx = makeCtx(makeSlots(core))
  // 槽还没声明：apply 必须静默等待，不得裸注册（裸 register 必 throw）
  assert.doesNotThrow(() => plugin.apply(ctx))
  for (const slot of Object.keys(SLOT_SPECS)) {
    assert.equal(core.entries(slot).length, 0, slot + ' 在声明前不应有条目')
  }
  // owner 声明晚到：inject 的声明事件同步重跑注册
  declareAll(core)
  seedPlatform(core)
  assertComposition(core)
})

test('顺序 B：owner 先声明、插件后 apply —— 同步注册，条目集合与顺序 A 一致', () => {
  const core = new SlotCore()
  declareAll(core)
  seedPlatform(core)
  const ctx = makeCtx(makeSlots(core))
  assert.doesNotThrow(() => plugin.apply(ctx))
  assertComposition(core)
})

test('顺序置换：6 个槽逆序逐个声明，每到声明只注册对应那一个', () => {
  const core = new SlotCore()
  const ctx = makeCtx(makeSlots(core))
  plugin.apply(ctx)
  const slots = Object.keys(SLOT_SPECS)
  for (const slot of [...slots].reverse()) {
    declareOne(core, slot)
    assert.equal(ourEntries(core, slot).length, 1, slot + ' 声明后应立即注册')
    for (const other of slots) {
      if (other === slot) continue
      const declared = core.spec(other) !== undefined
      if (!declared) assert.equal(ourEntries(core, other).length, 0, other + ' 未声明不应有条目')
    }
  }
  assertRegisteredOnce(core)
})

test('显式 priority：6 个注册点都写 priority 0，且自报本包 registrant（幂等判定依据）', () => {
  const core = new SlotCore()
  declareAll(core)
  const ctx = makeCtx(makeSlots(core))
  plugin.apply(ctx)
  for (const slot of Object.keys(SLOT_SPECS)) {
    const entries = ourEntries(core, slot)
    assert.equal(entries.length, 1, slot)
    assert.equal(entries[0].options.priority, 0, slot + ' 的 priority 必须显式存在且为 0')
  }
})

test('重复 apply（同一 ctx 两次）：不抛、每个 cell 仍 1 条、留 warn 不报 error', () => {
  const core = new SlotCore()
  declareAll(core)
  seedPlatform(core)
  const ctx = makeCtx(makeSlots(core))
  const { calls } = captureConsole(() => {
    assert.doesNotThrow(() => plugin.apply(ctx))
    assert.doesNotThrow(() => plugin.apply(ctx), '第二次 apply 不得抛（旧实现会静默吞掉重复注册）')
  })
  assertComposition(core)
  assert.ok(
    calls.warn.some((line) => /already mounted|duplicate apply|已由本插件注册/.test(line)),
    '重复 apply 是可预期路径，必须留 warn（当前 warn: ' + JSON.stringify(calls.warn) + '）',
  )
  assert.deepEqual(calls.error, [], '自身重复 apply 不应报 error')
})

test('重复 apply + dispose：dispose 清空全部 cell，再次 apply 可重新注册', () => {
  const core = new SlotCore()
  declareAll(core)
  seedPlatform(core)
  const ctx = makeCtx(makeSlots(core))
  const { calls } = captureConsole(() => {
    plugin.apply(ctx)
    plugin.apply(ctx)
  })
  assert.deepEqual(calls.error, [])
  assertComposition(core)
  // 模拟 fiber unload：effect disposer 反向执行 → inject 控制器撤销 6 个注册
  ctx.dispose()
  for (const slot of Object.keys(SLOT_SPECS)) {
    assert.equal(ourEntries(core, slot).length, 0, slot + ' dispose 后不应残留本插件条目')
  }
  // 重装（热更新 / 重新装载）回到 1 条，不重复
  assert.doesNotThrow(() => plugin.apply(ctx))
  assertRegisteredOnce(core)
})

test('单点注册失败隔离：一个 register 抛错不影响其余 5 个注册点，且留 error 痕迹', () => {
  const core = new SlotCore()
  declareAll(core)
  const slots = makeSlots(core, { registerFaults: new Set(['settings.section.icon']) })
  const ctx = makeCtx(slots)
  const { calls } = captureConsole(() => {
    assert.doesNotThrow(() => plugin.apply(ctx), '单点失败不得中止 apply')
  })
  const failed = ourEntries(core, 'settings.section.icon')
  assert.equal(failed.length, 0, '故障槽不应注册成功')
  for (const slot of Object.keys(SLOT_SPECS)) {
    if (slot === 'settings.section.icon') continue
    assert.equal(ourEntries(core, slot).length, 1, slot + ' 不应被前一个失败中止')
  }
  assert.ok(
    calls.error.some((line) => line.includes('settings.section.icon') && /injected register failure/.test(line)),
    '真实注册失败必须 console.error 留痕（当前 error: ' + JSON.stringify(calls.error) + '）',
  )
})

test('声明晚到 + 注册抛错：异常被逐点吞住，不产生不可捕获的 microtask（boot 崩溃根因）', async () => {
  const core = new SlotCore()
  const slots = makeSlots(core, { registerFaults: new Set(['tool.call.toolview']) })
  const ctx = makeCtx(slots)
  plugin.apply(ctx) // 槽未声明，注册被推迟
  const { calls } = captureConsole(() => {
    // 声明到来 → inject 的声明事件回调执行注册（旧实现此时抛错 → queueMicrotask 裸抛）
    assert.doesNotThrow(() => declareAll(core), '声明事件回调不得把异常抛回平台声明栈')
  })
  // 让 queueMicrotask 跑完：若旧实现把 failure 裸抛，这里会以 uncaught 失败
  await new Promise((resolvePromise) => setImmediate(resolvePromise))
  for (const slot of Object.keys(SLOT_SPECS)) {
    const expected = slot === 'tool.call.toolview' ? 0 : 1
    assert.equal(ourEntries(core, slot).length, expected, slot)
  }
  assert.ok(
    calls.error.some((line) => line.includes('tool.call.toolview')),
    '声明晚到时的注册失败也必须留 error 痕迹',
  )
})

test('他人占用同一 cell：console.error 跳过，不抛、不中止其余注册', () => {
  const core = new SlotCore()
  declareAll(core)
  // 另一个插件先占了同名 settings section（平台/第三方都可能发生）
  core.register({ name: 'settings.section', id: SECTION_ID, order: 35, priority: 0, registrant: '@other/plugin' }, () => null)
  const ctx = makeCtx(makeSlots(core))
  const { calls } = captureConsole(() => {
    assert.doesNotThrow(() => plugin.apply(ctx), '被他人占用不得让 apply 中止')
  })
  assert.equal(ourEntries(core, 'settings.section').length, 0, '被占用时本插件应跳过该 cell')
  for (const slot of Object.keys(SLOT_SPECS)) {
    if (slot === 'settings.section') continue
    assert.equal(ourEntries(core, slot).length, 1, slot + ' 不应被中止')
  }
  assert.ok(
    calls.error.some((line) => line.includes('settings.section') && /occupied|占用/.test(line) && line.includes('@other/plugin')),
    '被他人占用必须 console.error 并点名占用者（当前 error: ' + JSON.stringify(calls.error) + '）',
  )
})

test('dsh.client.inject 覆盖全部 slot owner 包（缺 owner 时声明晚到会裸抛）', () => {
  const pkg = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8'))
  const inject = pkg.dsh.client.inject
  assert.ok(Array.isArray(inject) && inject.length > 0)
  for (const [slot, owner] of Object.entries(SLOT_OWNERS)) {
    assert.ok(inject.includes(owner), slot + ' 的 owner 包 ' + owner + ' 不在 dsh.client.inject')
  }
})

test('timer 可选：静态 inject 不含 timer/std:timer；0.4 优先 std:timer，旧 timer 键回退，缺失时全局兜底', () => {
  // 静态 inject 里出现 timer = 没有 timer provider 的组合里整个插件永远 PENDING，
  // 面板 / 设置页 / dock 静默消失（比崩溃更难发现）。
  assert.equal(plugin.inject.includes('timer'), false, 'timer 不得再出现在静态 inject')
  assert.equal(plugin.inject.includes('std:timer'), false, '"std:timer" 也不得出现在静态 inject')
  const platformTimer = { timeout: () => () => {}, interval: () => () => {} }
  // 无 timer 组合：仍完成全部注册，运行时走浏览器全局定时器回退。
  {
    const core = new SlotCore()
    declareAll(core)
    assert.doesNotThrow(() => plugin.apply(makeCtx(makeSlots(core))))
    assertRegisteredOnce(core)
  }
  // DSH 0.4 组合：提供 std:timer；旧 timer 键即使会抛错也不得被读取。
  {
    const gets = []
    const core = new SlotCore()
    declareAll(core)
    const ctx = makeCtx(makeSlots(core), { 'std:timer': platformTimer }, { gets, timerKeyThrows: true })
    assert.doesNotThrow(() => plugin.apply(ctx))
    assert.deepEqual(
      gets.filter((name) => name === 'std:timer' || name === 'timer'),
      ['std:timer'],
      '必须只读取 std:timer，不触碰旧 timer 键',
    )
    assertRegisteredOnce(core)
  }
  // 0.3 组合 / 测试替身：只提供旧 timer 键时回退读取。
  {
    const gets = []
    const core = new SlotCore()
    declareAll(core)
    const ctx = makeCtx(makeSlots(core), { timer: platformTimer }, { gets })
    assert.doesNotThrow(() => plugin.apply(ctx))
    assert.deepEqual(
      gets.filter((name) => name === 'std:timer' || name === 'timer'),
      ['std:timer', 'timer'],
      'std:timer 缺失时必须回退旧 timer 键',
    )
    assertRegisteredOnce(core)
  }
})

test('key/id 契约：toolview key 等于 host 工具 wire 名；section id 与 icon 对齐且与平台不相交', async () => {
  const core = new SlotCore()
  declareAll(core)
  const ctx = makeCtx(makeSlots(core))
  plugin.apply(ctx)

  const { buildServiceTool } = await import('../lib/host/service-tool.js')
  const tool = buildServiceTool({ snapshot: async () => ({ services: [] }) })
  const toolview = ourEntries(core, 'tool.call.toolview')[0]
  assert.equal(toolview.options.key, tool.name, 'tool.call.toolview 的 key 必须等于 host 工具 wire 名')
  assert.equal(tool.name, 'service_list')

  const section = ourEntries(core, 'settings.section')[0]
  const icon = ourEntries(core, 'settings.section.icon')[0]
  assert.equal(section.options.id, icon.options.id, 'settings.section 与 settings.section.icon 的 id 必须一致')
  assert.equal(section.options.id, SECTION_ID)

  // 与平台已占 cell 不相交（catalog 摘录）
  for (const [slot, occupied] of Object.entries(PLATFORM_CELLS)) {
    const entry = ourEntries(core, slot)[0]
    const cell = entry.options.key ?? entry.options.id
    assert.equal(occupied.includes(cell), false, slot + ' 的 cell "' + cell + '" 与平台已占 cell 冲突')
  }
  // tab 三个 seat 的 dispatch key 必须是 tab 类型 id
  assert.equal(ourEntries(core, 'sidebar.right.pane.tab')[0].options.key, TAB_ID)
  assert.equal(ourEntries(core, 'sidebar.right.pane.tab.title')[0].options.key, TAB_ID)
})
