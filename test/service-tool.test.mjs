// P0-2 单元测试：service_list 只读模型工具（defineTool 定义 / 过滤 / 输出 schema / 渲染）
// 运行：npm run build && node --test test/service-tool.test.mjs
import { test } from 'node:test'
import assert from 'node:assert/strict'

const { buildServiceTool } = await import('../lib/host/service-tool.js')
const { validateJsonSchemaValue } = await import('@deepseek-ai/dsh-tools')

function makeSnapshot() {
  return {
    scannedAt: 1791776357975,
    count: 3,
    partialWarnings: [],
    ledgerCount: 0,
    services: [
      {
        id: 'svc_protected',
        status: 'running',
        ownership: 'protected',
        confidence: 'inferred',
        name: '/System/Library/CoreServices/ControlCenter.app/Contents/MacOS/ControlCenter',
        pid: 1594,
        listeners: [{ host: '*', port: 7000, protocol: 'tcp' }],
        restartable: false,
        protected: true,
        ownershipEvidence: ['system binary: /System/Library/CoreServices/ControlCenter.app'],
        fingerprint: 'fp1',
        cwd: '/',
      },
      {
        id: 'svc_vite',
        status: 'running',
        ownership: 'workspace-inferred',
        confidence: 'inferred',
        name: '/opt/homebrew/bin/vite',
        pid: 4242,
        commandSummary: 'vite --port 3000',
        cwd: '/Users/me/project',
        listeners: [{ host: '127.0.0.1', port: 3000, protocol: 'tcp' }],
        restartable: true,
        protected: false,
        ownershipEvidence: ['workspace cwd: /Users/me/project'],
        fingerprint: 'fp2',
      },
      {
        id: 'svc_wechat',
        status: 'running',
        ownership: 'other-local',
        confidence: 'unknown',
        name: '/Applications/WeChat.app/Contents/MacOS/WeChat',
        pid: 1613,
        listeners: [{ host: '*', port: 14013, protocol: 'tcp' }],
        restartable: true,
        protected: false,
        ownershipEvidence: ['local cwd not in workspace: /'],
        fingerprint: 'fp3',
      },
    ],
  }
}

const tool = buildServiceTool({ snapshot: async () => makeSnapshot() })
const baseExec = {}

test('元数据：只读声明 + 并发安全 + 名称', async () => {
  assert.equal(tool.name, 'service_list')
  assert.match(tool.description, /READ-ONLY/)
  assert.equal(tool.isConcurrencySafe({}), true)
  // 参数 schema 合法：合法参数通过、非法 ownership 被拒
  assert.deepEqual(validateJsonSchemaValue(tool.parameters, { query: 'vite', limit: 10 }), [])
  assert.ok(validateJsonSchemaValue(tool.parameters, { ownership: 'root-owned' }).length > 0)
})

test('query 过滤：name / port / pid（不区分大小写）；不再匹配 cwd / 命令', async () => {
  const byPort = await tool.execute({ query: '3000' }, baseExec)
  assert.equal(byPort.count, 1)
  assert.equal(byPort.services[0].id, 'svc_vite')

  const byName = await tool.execute({ query: 'wechat' }, baseExec)
  assert.equal(byName.count, 1)
  assert.equal(byName.services[0].id, 'svc_wechat')

  const byPid = await tool.execute({ query: '1594' }, baseExec)
  assert.equal(byPid.count, 1)
  assert.equal(byPid.services[0].id, 'svc_protected')

  const noMatch = await tool.execute({ query: 'nothing-matches-this' }, baseExec)
  assert.equal(noMatch.count, 0)
  assert.equal(noMatch.total, 0)

  // M4：query 不再是 cwd / 命令的布尔预言机
  assert.equal((await tool.execute({ query: '/Users/me/project' }, baseExec)).count, 0, 'cwd 不再可搜')
  assert.equal((await tool.execute({ query: 'vite --port' }, baseExec)).count, 0, '命令不再可搜')
})

test('ownership 过滤 + limit 截断 + total/count 语义', async () => {
  const prot = await tool.execute({ ownership: 'protected' }, baseExec)
  assert.equal(prot.total, 1)
  assert.equal(prot.count, 1)
  assert.equal(prot.services[0].protected, true)

  const all = await tool.execute({}, baseExec)
  assert.equal(all.total, 3)
  assert.equal(all.count, 3)

  const limited = await tool.execute({ limit: 2 }, baseExec)
  assert.equal(limited.total, 3)
  assert.equal(limited.count, 2)

  const clampedHigh = await tool.execute({ limit: 9999 }, baseExec)
  assert.equal(clampedHigh.count, 3) // MAX_LIMIT=200 不截断本 fixture
  const clampedLow = await tool.execute({ limit: 0 }, baseExec)
  assert.equal(clampedLow.count, 1) // 下限 1
})

test('输出符合声明的 output.schema（含 additionalProperties:false）', async () => {
  const value = await tool.execute({}, baseExec)
  assert.deepEqual(validateJsonSchemaValue(tool.output.schema, value), [])
  // 受保护条目带**固定**证据标签（不含原始证据/路径/命令）
  const prot = value.services.find((s) => s.id === 'svc_protected')
  assert.ok(prot.evidence.length > 0)
  assert.deepEqual(prot.evidence, ['protected on host; lifecycle actions refused'])
  // M4：不向模型回传 cwd / 命令 / 原始证据
  const serialized = JSON.stringify(value)
  assert.equal('cwd' in prot, false, '不得回传 cwd 字段')
  assert.equal(serialized.includes('/Users/me/project'), false, '不得泄露 cwd 文本')
  assert.equal(serialized.includes('/Users/me'), false, '不得泄露用户主目录路径')
  assert.equal(serialized.includes('vite --port'), false, '不得泄露命令文本')
  assert.equal(serialized.includes('system binary'), false, '不得回传原始证据')
  assert.equal(/commandSummary|command:/.test(serialized), false, '不得回传命令字段')
  // 不允许夹带声明外字段
  assert.ok(validateJsonSchemaValue(tool.output.schema, { ...value, smuggled: true }).length > 0)
})

test('render：文本行含受保护标记 / 端口 / pid / 固定证据标签（无原始证据）', async () => {
  const value = await tool.execute({}, baseExec)
  const blocks = tool.output.render({}, value)
  assert.equal(blocks.length, 1)
  assert.equal(blocks[0].type, 'text')
  assert.match(blocks[0].text, /\[protected\].*ControlCenter.*pid 1594.*protected on host/)
  assert.match(blocks[0].text, /:3000 · pid 4242/)
  assert.match(blocks[0].text, /^services 3\/3 \(scanned /)
  assert.equal(blocks[0].text.includes('/Users/me/project'), false, 'render 不含 cwd')
  assert.equal(blocks[0].text.includes('system binary'), false, 'render 不含原始证据')
})

// ---------- rc.5 呈现层：presentCall / presentResult / presentationMeta ----------
test('presentationMeta：有界的结构化 meta（随会话日志持久化，最多 20 条）', () => {
  const tool = buildServiceTool({ snapshot: async () => makeSnapshot() })
  const meta = tool.output.presentationMeta({}, {
    scannedAt: 1791776357975,
    total: 40,
    count: 40,
    services: Array.from({ length: 40 }, (_, i) => ({
      id: 'svc_' + i,
      name: 'service-' + i,
      pid: 1000 + i,
      status: 'running',
      ownership: 'other-local',
      protected: false,
      restartable: false,
      ports: String(3000 + i),
      cwd: '',
      evidence: [],
    })),
  })
  assert.equal(meta.services.length, 20, 'meta 必须限长，避免撑大会话日志')
  assert.equal(meta.total, 40)
  assert.deepEqual(meta.services[0], {
    id: 'svc_0', name: 'service-0', ports: '3000', ownership: 'other-local', protected: false,
    protectionUnknown: false, restartable: false, url: null,
  })
  // 必须可 lossless JSON 序列化（否则持久化会丢字段）
  assert.deepEqual(JSON.parse(JSON.stringify(meta)), meta)
})

test('presentationMeta：url 只在 loopback 监听时给出，否则 null', () => {
  const tool = buildServiceTool({ snapshot: async () => makeSnapshot() })
  const base = { scannedAt: 1, total: 2, count: 2 }
  const meta = tool.output.presentationMeta({}, {
    ...base,
    services: [
      { id: 'a', name: 'vite', pid: 1, status: 'running', ownership: 'other-local', protected: false, restartable: true, ports: '3000', url: 'http://localhost:3000', cwd: '', evidence: [] },
      { id: 'b', name: 'pg', pid: 2, status: 'running', ownership: 'protected', protected: true, restartable: false, ports: '5432', url: '', cwd: '', evidence: [] },
    ],
  })
  assert.equal(meta.services[0].url, 'http://localhost:3000')
  assert.equal(meta.services[1].url, null, '非 loopback 监听 → 不可点')
})

test('presentCall / presentResult：卡片意图形状（card 判别 + 标题）', () => {
  const tool = buildServiceTool({ snapshot: async () => makeSnapshot() })
  const call = tool.presentCall({})
  assert.equal(call.card, 'generic')
  assert.equal(call.kind, 'execute')
  assert.ok(call.title.length > 0)

  const result = tool.presentResult({}, { content: [{ type: 'text', text: 'services 3/3 (scanned …)' }], isError: false })
  assert.equal(result.card, 'generic')
  assert.match(result.title, /services 3\/3/)
})
