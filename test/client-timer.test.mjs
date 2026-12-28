// 客户端定时器回归（0.16.1；0.16.9 起兼容 0.4 的 `std:timer` 服务键）：
// `timer` / `std:timer` 从静态 inject 降级为可选依赖后，
// 面板（扫描预算 / 自动轮询，timeout）与会话 dock（后台服务轮询，interval）
// 在「有平台 timer」和「无平台 timer」两种组合里都必须能调度，并且清理干净。
//
// 为什么必须测：静态 `inject: ['timer']` 在没有 timer provider 的组合里会让插件
// fiber 永远 PENDING（UI 静默消失，无报错）。降级后唯一的新风险是「没有 timer 时
// 定时器不再被调度」——那会让扫描永不超时、dock 永不刷新。本文件用假 timer 对
// 两条路径做断言，并顺带锁定「bindTimer 可空 + 取消函数真的被调用」。
//
// 运行：npm run build && node --test test/client-timer.test.mjs

import { test } from 'node:test'
import assert from 'node:assert/strict'

const timer = await import('../lib/client/client-timer.js')

/** 假平台 timer：记录每次调度，取消时标记，供断言清理 */
function fakePlatformTimer() {
  const timeouts = []
  const intervals = []
  return {
    timeouts,
    intervals,
    timer: {
      timeout(callback, delay) {
        const entry = { callback, delay, canceled: false }
        timeouts.push(entry)
        return () => { entry.canceled = true }
      },
      interval(callback, delay) {
        const entry = { callback, delay, canceled: false }
        intervals.push(entry)
        return () => { entry.canceled = true }
      },
    },
  }
}

/** 假全局定时器：临时替换 globalThis.setTimeout/clearTimeout/setInterval/clearInterval */
function withFakeGlobals(run) {
  const original = {
    setTimeout: globalThis.setTimeout,
    clearTimeout: globalThis.clearTimeout,
    setInterval: globalThis.setInterval,
    clearInterval: globalThis.clearInterval,
  }
  const scheduled = []
  const cleared = []
  let nextId = 1
  globalThis.setTimeout = (callback, delay) => {
    const id = nextId++
    scheduled.push({ kind: 'timeout', id, callback, delay })
    return id
  }
  globalThis.setInterval = (callback, delay) => {
    const id = nextId++
    scheduled.push({ kind: 'interval', id, callback, delay })
    return id
  }
  globalThis.clearTimeout = (id) => { cleared.push({ kind: 'timeout', id }) }
  globalThis.clearInterval = (id) => { cleared.push({ kind: 'interval', id }) }
  try {
    return run({ scheduled, cleared })
  } finally {
    globalThis.setTimeout = original.setTimeout
    globalThis.clearTimeout = original.clearTimeout
    globalThis.setInterval = original.setInterval
    globalThis.clearInterval = original.clearInterval
  }
}

test('有平台 timer：面板 timeout 与 dock interval 都走平台 timer，取消函数可清理', () => {
  const fake = fakePlatformTimer()
  timer.bindTimer(fake.timer)

  const panelCallback = () => {}
  const cancelPanel = timer.schedulePanelTimeout(panelCallback, 8000)
  assert.equal(fake.timeouts.length, 1, '面板应通过平台 timer 调度一次 timeout')
  assert.equal(fake.timeouts[0].callback, panelCallback)
  assert.equal(fake.timeouts[0].delay, 8000, '扫描预算延迟应原样交给平台 timer')
  assert.equal(fake.timeouts[0].canceled, false)
  cancelPanel()
  assert.equal(fake.timeouts[0].canceled, true, '面板清理必须取消平台 timeout')

  const dockCallback = () => {}
  const cancelDock = timer.scheduleDockInterval(dockCallback, 30_000)
  assert.equal(fake.intervals.length, 1, 'dock 应通过平台 timer 调度一次 interval')
  assert.equal(fake.intervals[0].callback, dockCallback)
  assert.equal(fake.intervals[0].delay, 30_000, 'dock 折叠态轮询延迟应原样交给平台 timer')
  cancelDock()
  assert.equal(fake.intervals[0].canceled, true, 'dock 清理必须取消平台 interval')

  // 面板与 dock 共用同一次注入（index.tsx 只调一次 bindTimer）
  assert.equal(fake.timeouts[0].delay, 8000)
  assert.equal(fake.intervals[0].delay, 30_000)
  timer.bindTimer(undefined) // 复位，避免影响后续用例
})

test('无平台 timer：回退到 globalThis 定时器，面板与 dock 仍能调度且清理干净', () => {
  withFakeGlobals(({ scheduled, cleared }) => {
    // null / undefined 都表示「组合里没有 timer 服务」
    timer.bindTimer(undefined)
    const panelCallback = () => {}
    const cancelPanel = timer.schedulePanelTimeout(panelCallback, 8000)
    assert.equal(scheduled.length, 1, '无平台 timer 时面板应回退到全局 setTimeout')
    assert.equal(scheduled[0].kind, 'timeout')
    assert.equal(scheduled[0].callback, panelCallback)
    assert.equal(scheduled[0].delay, 8000)
    cancelPanel()
    assert.deepEqual(cleared, [{ kind: 'timeout', id: scheduled[0].id }], '面板清理必须 clearTimeout')

    const dockCallback = () => {}
    const cancelDock = timer.scheduleDockInterval(dockCallback, 10_000)
    assert.equal(scheduled.length, 2, '无平台 timer 时 dock 应回退到全局 setInterval')
    assert.equal(scheduled[1].kind, 'interval')
    assert.equal(scheduled[1].callback, dockCallback)
    assert.equal(scheduled[1].delay, 10_000)
    cancelDock()
    assert.deepEqual(cleared[1], { kind: 'interval', id: scheduled[1].id }, 'dock 清理必须 clearInterval')

    // bindTimer(null) 与 undefined 等价，同样回退
    timer.bindTimer(null)
    const cancelAgain = timer.schedulePanelTimeout(() => {}, 1000)
    assert.equal(scheduled.length, 3, 'bindTimer(null) 也必须回退到全局定时器')
    cancelAgain()
  })
})
