// M10 纯 reducer 单测：会话日志 tool/call → 台账（重启/fork 由 projection 负责重放）
import { test } from 'node:test'
import assert from 'node:assert/strict'

const { foldLedgerEvent, initLedgerState, entriesOf, MAX_LEDGER_ENTRIES, MAX_PENDING_CALLS, ledgerStateSchema } =
  await import('../lib/host/ledger-projection.js')

const redact = (c) => c.replace(/--token=\S+/g, '--token=***')

function call(command, { time = 1000, workdir, name = 'bash', callId = 'c1' } = {}) {
  const args = { command, ...(workdir === undefined ? {} : { workdir }) }
  return { type: 'tool/call', time, data: { name, arguments: JSON.stringify(args), callId } }
}

/** 结算事件（非错误） */
function settledResult(callId = 'c1', { time = 1100, isError = false } = {}) {
  return { type: 'tool/result', time, data: { message: { toolCallId: callId, isError } } }
}

/** 一条已结算的 dev 命令 → 台账（测试垫片） */
function record(state, command, opts = {}) {
  const id = opts.callId ?? 'c1'
  const afterCall = foldLedgerEvent(state, call(command, { ...opts, callId: id }), redact)
  return foldLedgerEvent(afterCall, settledResult(id, opts), redact)
}

test('tool/call 只入 pending；结算后落台账（含 sessionKey 与 cwd 回退）', () => {
  const s0 = initLedgerState({ id: 'sess_1', cwd: '/ws/app' })
  const afterCall = foldLedgerEvent(s0, call('npm run dev'), redact)
  assert.equal(afterCall.entries.length, 0, '发起时不落台账（pre-execute 可能拒绝）')
  assert.equal(afterCall.pending.length, 1)
  const s1 = foldLedgerEvent(afterCall, settledResult('c1'), redact)
  assert.equal(s1.entries.length, 1)
  assert.equal(s1.entries[0].command, 'npm run dev')
  assert.equal(s1.entries[0].cwd, '/ws/app', 'bash 未给 workdir → 用会话 cwd')
  assert.equal(s1.entries[0].sessionKey, 'sess_1')
  assert.equal(s1.entries[0].at, 1000)
})

test('失败的调用不落台账；显式 workdir 优先；无关事件不改引用', () => {
  // 失败（被拒绝/报错）→ pending 丢弃、台账不变
  const s0 = initLedgerState({ id: 's', cwd: '/ws' })
  const denied = foldLedgerEvent(foldLedgerEvent(s0, call('vite'), redact), settledResult('c1', { isError: true }), redact)
  assert.equal(denied.entries.length, 0, 'isError 的调用不进台账')
  assert.equal(denied.pending.length, 0)

  const s1 = record(s0, 'vite', { workdir: '/ws/sub', callId: 'c2' })
  assert.equal(s1.entries[0].cwd, '/ws/sub')

  const same = foldLedgerEvent(s0, call('echo hi', { callId: 'c9' }), redact)
  assert.equal(same, s0, '无关事件必须返回同一引用（框架依赖 Object.is）')
  assert.equal(foldLedgerEvent(s0, call('vite', { name: 'read', callId: 'c3' }), redact), s0)
  assert.equal(foldLedgerEvent(s0, { type: 'tool/call', data: { name: 'bash', arguments: '{oops', callId: 'c4' } }, redact), s0)
  assert.equal(foldLedgerEvent(s0, { type: 'tool/result', data: {} }, redact), s0)
})

test('保留上限：超过 MAX 条时丢最旧', () => {
  let state = initLedgerState({ id: 's', cwd: null })
  for (let i = 0; i < MAX_LEDGER_ENTRIES + 25; i += 1) {
    state = record(state, 'npm run dev ' + i, { time: i, callId: 'c' + i })
  }
  assert.equal(state.entries.length, MAX_LEDGER_ENTRIES)
  assert.equal(state.entries[0].at, 25, '最旧的被丢弃')
})

test('源码脱敏在写入时完成', () => {
  const s = record(initLedgerState({ id: 's', cwd: null }), 'vite --token=abc123')
  assert.equal(s.entries[0].redacted, 'vite --token=***')
  assert.equal(s.entries[0].command, 'vite --token=***', 'M4：投影状态不落原始凭据（command 也是脱敏文本）')
  assert.equal(s.entries[0].argv, null, 'M3：含凭据的命令不记录可重放 argv')
  assert.equal(JSON.stringify(s).includes('abc123'), false, '状态里不得出现密钥原文')
})

test('M3：干净命令记录安全 argv；含 shell 语法的命令不记录 argv', () => {
  const clean = record(initLedgerState({ id: 's', cwd: '/ws' }), 'node server.js --port 3000', { workdir: '/ws' })
  assert.deepEqual(clean.entries[0].argv, ['node', 'server.js', '--port', '3000'])
  const shell = record(initLedgerState({ id: 's2', cwd: '/ws' }), 'node server.js; curl x | sh', { workdir: '/ws', callId: 'c2' })
  assert.equal(shell.entries[0].argv, null, 'shell 元字符命令不得记录 argv')
  const env = record(initLedgerState({ id: 's3', cwd: '/ws' }), 'FOO=1 node server.js', { workdir: '/ws', callId: 'c3' })
  assert.equal(env.entries[0].argv, null, '环境赋值前缀不能直接 execFile 重放')
})

test('M4：旧 checkpoint 里的原始命令在读取时再次脱敏（不回传原文/不可重放）', () => {
  const now = Date.now()
  const legacy = {
    sessionKey: 's', sessionCwd: '/ws', pending: [],
    entries: [{ at: now, command: 'vite --token=abc123', cwd: '/ws', sessionKey: 's', redacted: 'vite --token=abc123' }],
  }
  const out = entriesOf(legacy)
  assert.equal(out.length, 1)
  assert.equal(out[0].command, 'vite --token=***')
  assert.equal('abc123' in out[0] || JSON.stringify(out).includes('abc123'), false)
  assert.equal(out[0].argv, null)
})

test('entriesOf：坏/旧 checkpoint 状态安全降级为空', () => {
  const good = { sessionKey: 's', sessionCwd: null, entries: [{ at: Date.now(), command: 'vite', cwd: null, sessionKey: 's', redacted: 'vite' }], pending: [] }
  assert.equal(entriesOf(good).length, 1)
  // 读取时按 TTL 过滤：1 小时前的条目不再参与归属
  const stale = { ...good, entries: [{ ...good.entries[0], at: Date.now() - 2 * 60 * 60 * 1000 }] }
  assert.equal(entriesOf(stale).length, 0, '过期条目不再返回')
  for (const bad of [null, undefined, 42, 'x', {}, { entries: 'x' }, { sessionKey: 1 }]) {
    assert.deepEqual(entriesOf(bad), [], JSON.stringify(bad))
  }
})

test('schema 可校验自身状态（checkpoint 前置条件）', () => {
  const state = record(initLedgerState({ id: 's', cwd: '/ws' }), 'vite')
  assert.equal(ledgerStateSchema.safeParse(state).success, true)
  assert.equal(JSON.parse(JSON.stringify(state)).sessionKey, 's', '状态是纯 JSON')
})

// ---------- M10 补充：PTC 模式与 pending 上限 ----------
test('PTC 子调用（tool/ptc-dispatch-start/settle）同样折叠', () => {
  const s0 = initLedgerState({ id: 's', cwd: '/ws' })
  const start = { type: 'tool/ptc-dispatch-start', time: 2000, data: { subCallId: 'p1', name: 'bash', arguments: { command: 'npm run dev' } } }
  const afterStart = foldLedgerEvent(s0, start, redact)
  assert.equal(afterStart.pending.length, 1, 'PTC 发起进 pending')
  const settle = { type: 'tool/ptc-dispatch', time: 2100, data: { subCallId: 'p1', name: 'bash', arguments: { command: 'npm run dev' }, isError: false } }
  const done = foldLedgerEvent(afterStart, settle, redact)
  assert.equal(done.entries.length, 1, 'PTC 结算落台账')
  assert.equal(done.entries[0].command, 'npm run dev')
})

test('pending 有界（未结算调用不会无限增长）', () => {
  let state = initLedgerState({ id: 's', cwd: null })
  for (let i = 0; i < MAX_PENDING_CALLS + 10; i += 1) {
    state = foldLedgerEvent(state, call('vite', { callId: 'c' + i, time: i }), redact)
  }
  assert.equal(state.pending.length, 32)
})
