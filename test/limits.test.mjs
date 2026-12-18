// L8/L9/M12 基础设施：LRU 有界集合 / 令牌桶限流 / 缓存键上限 / 原子配置写 / 会话解析
// 运行：npm run build && node --test test/limits.test.mjs
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync, mkdirSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const { LruSet } = await import('../lib/host/lru-set.js')
const { RateLimiter } = await import('../lib/host/rate-limit.js')
const { SnapshotCache } = await import('../lib/host/snapshot-cache.js')
const { saveConfigToFile, readConfigFile, validateConfigPatch } = await import('../lib/host/config.js')
const { resolveSessionContext, SESSION_ID_RE } = await import('../lib/host/session-context.js')
const { MAX_OBSERVED_SESSIONS } = await import('../lib/index.js')

test('L8：LruSet 有界、命中刷新、淘汰最久未用', () => {
  const set = new LruSet(3)
  set.touch('a').touch('b').touch('c')
  assert.deepEqual(set.values(), ['a', 'b', 'c'])
  set.touch('a') // a 变最近
  set.touch('d') // 淘汰最旧的 b
  assert.deepEqual(set.values(), ['c', 'a', 'd'])
  assert.equal(set.has('b'), false)
  assert.equal(set.size, 3)
  set.touch('d') // 重复 touch 不增加大小
  assert.equal(set.size, 3)
  for (let i = 0; i < 100; i += 1) set.touch('k' + i)
  assert.equal(set.size, 3)
  assert.deepEqual(set.values(), ['k97', 'k98', 'k99'])
  assert.throws(() => new LruSet(0))
  assert.equal(MAX_OBSERVED_SESSIONS > 0 && MAX_OBSERVED_SESSIONS <= 64, true, 'observedSessions 必须有界且不过小')
})

test('L8：RateLimiter 允许突发、按速率补充、按 key 隔离', () => {
  let t = 0
  const limiter = new RateLimiter({ capacity: 3, refillPerSecond: 2, now: () => t })
  assert.equal(limiter.take('scan'), true)
  assert.equal(limiter.take('scan'), true)
  assert.equal(limiter.take('scan'), true)
  assert.equal(limiter.take('scan'), false, '突发用尽 → 限流')
  assert.equal(limiter.take('other'), true, '不同 key 独立')
  t = 500 // 补 1 个令牌
  assert.equal(limiter.take('scan'), true)
  assert.equal(limiter.take('scan'), false)
  t = 10_000 // 补满但不超过 capacity
  for (let i = 0; i < 3; i += 1) assert.equal(limiter.take('scan'), true)
  assert.equal(limiter.take('scan'), false)
  assert.throws(() => new RateLimiter({ capacity: 0, refillPerSecond: 1 }))
  assert.throws(() => new RateLimiter({ capacity: 1, refillPerSecond: 0 }))
})

test('L8：SnapshotCache 键上限（maxEntries）避免缓存无限增长', async () => {
  let t = 0
  let loads = 0
  const cache = new SnapshotCache({ ttlMs: 1000, maxEntries: 2, now: () => t })
  const load = async (key) => { loads += 1; return { key } }
  await cache.get('a', () => load('a'))
  await cache.get('b', () => load('b'))
  await cache.get('a', () => load('a')) // TTL 命中，不重载
  assert.equal(loads, 2)
  await cache.get('c', () => load('c')) // 超限 → 淘汰最旧写入的 a
  assert.equal(loads, 3)
  t = 2000 // 全部过期；a 已被淘汰需重载，c 也在
  await cache.get('c', () => load('c'))
  await cache.get('a', () => load('a'))
  assert.equal(loads, 5)
})

test('L9：配置写为同目录临时文件 + rename，权限 0600，不留临时文件', () => {
  const dir = mkdtempSync(join(tmpdir(), 'dsh-sc-config-'))
  try {
    const file = join(dir, 'config.json')
    // 先放一个权限更宽、内容旧的配置：写入后必须原子替换且权限收紧
    writeFileSync(file, '{"refreshInterval":9999}', { encoding: 'utf8', mode: 0o644 })
    saveConfigToFile({ refreshInterval: 5000, forceKill: true }, file)
    assert.deepEqual(JSON.parse(readFileSync(file, 'utf8')), { refreshInterval: 5000, forceKill: true })
    assert.equal(statSync(file).mode & 0o777, 0o600, '覆盖写后仍为 0600')
    assert.deepEqual(readdirSync(dir), ['config.json'], '不留下 .tmp 临时文件')
    assert.deepEqual(readConfigFile(file), { refreshInterval: 5000, forceKill: true }, '可回读')
    // 嵌套目录也能创建
    const nested = join(dir, 'a', 'b', 'config.json')
    saveConfigToFile({ refreshInterval: 10000 }, nested)
    assert.equal(statSync(nested).mode & 0o777, 0o600)
    assert.equal(JSON.parse(readFileSync(nested, 'utf8')).refreshInterval, 10000)
    // 失败路径：目标路径是目录 → 不抛、不破坏现场、不留临时文件
    const asDir = join(dir, 'as-dir')
    mkdirSync(asDir)
    saveConfigToFile({ refreshInterval: 1 }, asDir)
    assert.equal(statSync(asDir).isDirectory(), true)
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
  // 配置校验仍拒绝非法值（回归）
  assert.equal(validateConfigPatch({ refreshInterval: 10000 }).ok, true)
  assert.equal(validateConfigPatch({ unknownKey: 1 }).ok, false)
})

test('L8/M12：sessionId 只在服务端会话存在时采用；未知/非法输入不可控缓存键', () => {
  const sessions = {
    get(id) {
      if (id === 'sess_real') return { id: 'sess_real' }
      if (id === 'alias') return { id: 'sess_canonical' }
      return undefined
    },
  }
  assert.deepEqual(resolveSessionContext(sessions, 'sess_real'), { sessionId: 'sess_real', cacheKey: 'sess:sess_real', verified: true })
  // 服务端规范 id
  assert.deepEqual(resolveSessionContext(sessions, 'alias'), { sessionId: 'sess_canonical', cacheKey: 'sess:sess_canonical', verified: true })
  // 未知会话：不能制造新缓存键（全部落到 machine）
  for (const raw of ['sess_other', 'random-0', 'random-1', 'a'.repeat(128)]) {
    assert.deepEqual(resolveSessionContext(sessions, raw), { sessionId: null, cacheKey: 'machine', verified: false }, raw.slice(0, 20))
  }
  // 非法形状/超长/空
  for (const raw of ['', ' ', 'a b', 'a/b', '../x', 'x'.repeat(129), 'sess\n1', 42, null, undefined, {}]) {
    assert.deepEqual(resolveSessionContext(sessions, raw), { sessionId: null, cacheKey: 'machine', verified: false }, String(raw).slice(0, 12))
  }
  // 没有 sessions 服务（组合降级）：不信任 wire 里的 id，同样退化为 machine
  assert.deepEqual(resolveSessionContext(undefined, 'sess_real'), { sessionId: null, cacheKey: 'machine', verified: false })
  assert.deepEqual(resolveSessionContext({ get() { throw new Error('boom') } }, 'sess_real'), { sessionId: null, cacheKey: 'machine', verified: false })
  // 服务端返回非法规范 id → 拒绝
  assert.deepEqual(resolveSessionContext({ get: () => ({ id: 'bad id!' }) }, 'x'), { sessionId: null, cacheKey: 'machine', verified: false })
  assert.equal(SESSION_ID_RE.test('sess_1'), true)
  assert.equal(SESSION_ID_RE.test('x'.repeat(129)), false)
})
