// M7 缓存单测：TTL / single-flight / stale-while-error / invalidate（注入时钟，无真实等待）
import { test } from 'node:test'
import assert from 'node:assert/strict'

const { SnapshotCache } = await import('../lib/host/snapshot-cache.js')

test('TTL 内复用、过期后重新加载', async () => {
  let t = 0
  let calls = 0
  const cache = new SnapshotCache({ ttlMs: 1000, now: () => t })
  const load = async () => { calls += 1; return { n: calls } }
  assert.deepEqual((await cache.get('k', load)).value, { n: 1 })
  t = 500
  assert.deepEqual((await cache.get('k', load)).value, { n: 1 }, 'TTL 内命中')
  t = 1500
  assert.deepEqual((await cache.get('k', load)).value, { n: 2 }, '过期后重载')
  assert.equal(calls, 2)
})

test('single-flight：并发请求只跑一次', async () => {
  let calls = 0
  const cache = new SnapshotCache({ ttlMs: 0 })
  const load = () => new Promise((resolve) => { calls += 1; setTimeout(() => resolve({ calls }), 20) })
  const [a, b, c] = await Promise.all([cache.get('k', load), cache.get('k', load), cache.get('k', load)])
  assert.equal(calls, 1, '并发共享同一个 in-flight Promise')
  assert.deepEqual(a.value, { calls: 1 })
  assert.deepEqual(b.value, a.value)
  assert.deepEqual(c.value, a.value)
})

test('不同 key 互不影响（sessionId 参与键）', async () => {
  const cache = new SnapshotCache({ ttlMs: 1000 })
  let calls = 0
  const load = async (tag) => { calls += 1; return { tag } }
  await cache.get('s1', () => load('s1'))
  await cache.get('s2', () => load('s2'))
  assert.equal(calls, 2)
})

test('stale-while-error：刷新失败时返回 5s 内的旧值并标记 stale', async () => {
  let t = 0
  const cache = new SnapshotCache({ ttlMs: 100, staleWhileErrorMs: 5000, now: () => t })
  await cache.get('k', async () => ({ v: 1 }))
  t = 200
  const hit = await cache.get('k', async () => { throw new Error('lsof failed') })
  assert.deepEqual(hit.value, { v: 1 })
  assert.equal(hit.stale, true)
  t = 6000
  await assert.rejects(() => cache.get('k', async () => { throw new Error('lsof failed') }), /lsof failed/)
})

test('invalidate：stop/restart 后立刻重扫', async () => {
  let calls = 0
  const cache = new SnapshotCache({ ttlMs: 10_000 })
  const load = async () => { calls += 1; return { n: calls } }
  await cache.get('k', load)
  cache.invalidate('k')
  assert.deepEqual((await cache.get('k', load)).value, { n: 2 })
})
