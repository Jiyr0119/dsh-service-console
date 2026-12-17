// M2 纯投影单测：presentationMeta（持久化、不可信）→ 卡片视图模型
// 运行：npm run build && node --test test/service-list-view.test.mjs
import { test } from 'node:test'
import assert from 'node:assert/strict'

const { projectServiceListMeta, serviceListPorts, canControlService, MAX_CARD_ROWS } =
  await import('../lib/client/service-list-view.js')

function meta(overrides = {}) {
  return {
    scannedAt: 1791776357975,
    total: 2,
    count: 2,
    services: [
      { id: 'svc_a', name: 'vite', ports: '3000', ownership: 'workspace-inferred', protected: false, restartable: true },
      { id: 'svc_b', name: 'postgres', ports: '5432, 5433', ownership: 'protected', protected: true, restartable: false },
    ],
    ...overrides,
  }
}

test('正常 meta → 行 + 摘要', () => {
  const model = projectServiceListMeta(meta())
  assert.equal(model.rows.length, 2)
  assert.equal(model.rows[0].ownership, 'workspace-inferred')
  assert.equal(model.rows[1].protected, true)
  assert.equal(serviceListPorts(model), ':3000 :5432 :5433', '语言无关的端口片段')
  assert.equal(model.rows[0].restartable, true)
  assert.equal(model.rows[1].restartable, false)
  assert.equal(canControlService(model.rows[0]), true)
  assert.equal(canControlService(model.rows[1]), false, '受保护目标只读')
})

test('缺失/损坏 meta → null（调用方回退纯文本，绝不抛）', () => {
  for (const bad of [null, undefined, 42, 'x', {}, { services: null }, { services: 'x' }]) {
    assert.equal(projectServiceListMeta(bad), null, JSON.stringify(bad))
  }
})

test('坏行被丢弃：缺 id / 非对象 / 空 id', () => {
  const model = projectServiceListMeta(meta({
    services: [null, 1, 'x', {}, { id: '' }, { id: 'ok', name: 'n' }],
  }))
  assert.equal(model.rows.length, 1)
  assert.equal(model.rows[0].id, 'ok')
  assert.equal(model.rows[0].ports, '')
  assert.equal(model.rows[0].ownership, 'unknown', '未知归属降级 unknown')
})

test('有界：最多 MAX_CARD_ROWS 行，并报告截断', () => {
  const services = Array.from({ length: 200 }, (_, i) => ({
    id: 'svc_' + i, name: 's' + i, ports: String(3000 + i), ownership: 'other-local', protected: false,
  }))
  const model = projectServiceListMeta(meta({ services, total: 200, count: 200 }))
  assert.equal(model.rows.length, MAX_CARD_ROWS)
  assert.equal(model.truncated, 200 - MAX_CARD_ROWS)
})

test('数字字段非法时回退到行数（不出现 NaN/负数）', () => {
  const model = projectServiceListMeta(meta({ total: 'x', count: Number.NaN, scannedAt: 'y' }))
  assert.equal(model.total, 2)
  assert.equal(model.count, 2)
  assert.equal(model.scannedAt, null)
  assert.equal(model.truncated, 0)
})

test('长名称/端口被截断，摘要端口去重', () => {
  const longName = 'x'.repeat(500)
  const model = projectServiceListMeta(meta({
    total: 1, count: 1,
    services: [{ id: 'a', name: longName, ports: '3000,3000,3000', ownership: 'other-local', protected: false, restartable: false }],
  }))
  assert.equal(model.rows[0].name.length, 200)
  assert.equal(serviceListPorts(model), ':3000', '端口去重')
})

test('空列表（本机无监听）也可渲染', () => {
  const model = projectServiceListMeta(meta({ total: 0, count: 0, services: [] }))
  assert.deepEqual(model.rows, [])
  assert.equal(serviceListPorts(model), '', '无端口时返回空串（组件自行本地化）')
})

test('原型链注入的 services 不被当作数据（只认自有属性）', () => {
  const evil = Object.create({ services: [{ id: 'inherited', name: 'x', ports: '1' }] })
  assert.equal(projectServiceListMeta(evil), null)
  // 自有属性正常
  const ok = Object.assign(Object.create({ services: [] }), { services: [{ id: 'a', name: 'a', ports: '1' }] })
  const model = projectServiceListMeta(ok)
  assert.equal(model.rows.length, 1)
  assert.equal(model.rows[0].id, 'a')
})

// ---------- URL 回环白名单（meta 不可信：scheme 白名单不够，必须校验主机名） ----------
test('safeServiceUrl：只放行 http(s) + loopback 主机名', async () => {
  const { safeServiceUrl } = await import('../lib/client/service-list-view.js')
  const allowed = [
    'http://localhost:3000',
    'https://localhost:3000/x',
    'http://127.0.0.1:8080',
    'http://[::1]:8080',
  ]
  for (const url of allowed) assert.equal(safeServiceUrl(url), url, url)
  const denied = [
    'https://evil.example/phish', 'http://evil.example:3000', '//evil.example', 'javascript:alert(1)',
    'data:text/html,<script>', 'file:///etc/passwd', 'http://127.0.0.1.evil.example/', '', null, undefined, 42,
    'http://' + 'a'.repeat(3000),
  ]
  for (const url of denied) assert.equal(safeServiceUrl(url), null, String(url))
})

test('投影：非回环 url 被清成 null', () => {
  const model = projectServiceListMeta(meta({
    services: [{ id: 'a', name: 'n', ports: '1', ownership: 'other-local', protected: false, url: 'https://evil.example/x' }],
  }))
  assert.equal(model.rows[0].url, null)
})

// ---------- M3：本会话服务选择（composer pill） ----------
test('selectSessionServices：只保留 conversation-confirmed，坏行丢弃', async () => {
  const { selectSessionServices } = await import('../lib/client/service-list-view.js')
  const rows = selectSessionServices([
    { id: 'a', name: 'vite', ownership: 'conversation-confirmed', protected: false, listeners: [{ port: 5173 }, { port: 5174 }] },
    { id: 'b', name: 'other', ownership: 'workspace-inferred', protected: false, listeners: [{ port: 3000 }] },
    null, 1, {}, { id: '' },
    { id: 'c', name: '', ownership: 'conversation-confirmed', protected: true, listeners: 'x' },
  ])
  assert.deepEqual(rows.map((r) => r.id), ['a', 'c'])
  assert.equal(rows[0].ports, '5173, 5174')
  assert.equal(rows[1].name, 'c', '缺 name 时回退 id')
  assert.equal(rows[1].ports, '', 'listeners 非数组 → 空端口')
})

test('selectSessionServices：dock 行携带 pid / restartable / 本地 URL', async () => {
  const { selectSessionServices } = await import('../lib/client/service-list-view.js')
  const [row] = selectSessionServices([
    {
      id: 's1', name: 'vite', pid: 4321, ownership: 'conversation-confirmed',
      protected: false, restartable: true,
      listeners: [{ port: 5173 }, { port: 5174 }],
    },
  ])
  assert.equal(row.pid, 4321)
  assert.equal(row.restartable, true)
  assert.equal(row.url, 'http://localhost:5173', '取第一个端口生成可点地址')
  assert.equal(row.ports, '5173, 5174')

  const [bad] = selectSessionServices([
    { id: 's2', name: 'x', ownership: 'conversation-confirmed', listeners: [] },
  ])
  assert.equal(bad.restartable, false, '缺 restartable 保守为 false')
  assert.equal(bad.url, null, '无端口不生成 URL')
  assert.equal(bad.pid, 0)
})

test('selectSessionServices：行数有上限（防止超大快照撑爆输入区）', async () => {
  const { selectSessionServices, MAX_DOCK_ROWS } = await import('../lib/client/service-list-view.js')
  const many = Array.from({ length: 50 }, (_, i) => ({
    id: 's' + i, name: 'n' + i, ownership: 'conversation-confirmed', listeners: [{ port: 6000 + i }],
  }))
  assert.equal(selectSessionServices(many).length, MAX_DOCK_ROWS)
  assert.ok(MAX_DOCK_ROWS <= 20)
})

test('selectSessionServices：fail-closed 的 protectionUnknown 透传到 dock 行（仍不可操作）', async () => {
  const { selectSessionServices } = await import('../lib/client/service-list-view.js')
  const [row] = selectSessionServices([{
    id: 'u1', name: 'vite', pid: 99, ownership: 'conversation-confirmed',
    protected: true, protectionUnknown: true, restartable: true,
    listeners: [{ port: 5173 }],
  }])
  assert.equal(row.protected, true)
  assert.equal(row.protectionUnknown, true, 'UI 需要区分「受保护」与「无法判定」')
  assert.equal(row.restartable, true, 'restartable 原样透传；是否可操作由 UI/宿主门禁决定')
})

test('projectServiceListMeta：protectionUnknown 透传到卡片行且仍不可操作', async () => {
  const { projectServiceListMeta, canControlService } = await import('../lib/client/service-list-view.js')
  const model = projectServiceListMeta(meta({
    services: [{
      id: 's3', name: 'unknown-prot', ports: '8080', ownership: 'workspace-inferred',
      protected: true, protectionUnknown: true, restartable: false,
    }],
  }))
  assert.equal(model.rows.length, 1)
  assert.equal(model.rows[0].protectionUnknown, true)
  assert.equal(model.rows[0].protected, true)
  assert.equal(canControlService(model.rows[0]), false, '无法判定 → 不可操作')
})

test('summarizeSessionServices：计数 + 端口去重（≤4）+ 无会话服务时为 0', async () => {
  const { summarizeSessionServices } = await import('../lib/client/service-list-view.js')
  assert.deepEqual(summarizeSessionServices([]), { count: 0, ports: '' })
  const model = summarizeSessionServices([
    { id: 'a', name: 'a', ownership: 'conversation-confirmed', protected: false, ports: '5173, 5174' },
    { id: 'b', name: 'b', ownership: 'conversation-confirmed', protected: false, ports: '5174, 3000, 4000, 5000' },
  ])
  assert.equal(model.count, 2)
  assert.equal(model.ports, ':5173 :5174 :3000 :4000', '去重且最多 4 个')
})
