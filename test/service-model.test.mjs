// 面板数据层：范围过滤 / 归属分组 / 路径与端口投影（纯函数）
// 运行：npm run build && node --test test/service-model.test.mjs
import { test } from 'node:test'
import assert from 'node:assert/strict'

const {
  groupServices,
  scopeIncludes,
  matchesQuery,
  uniquePorts,
  primaryUrl,
  shortPath,
  serviceSubtitle,
  countRows,
} = await import('../lib/client/service-model.js')

const svc = (over = {}) => ({
  id: 'svc_' + (over.id ?? Math.random().toString(36).slice(2)),
  name: 'api-server',
  pid: 4000,
  ownership: 'workspace-inferred',
  restartable: false,
  protected: false,
  commandSummary: 'node server.js',
  cwd: '/Users/me/proj/api',
  listeners: [{ host: '127.0.0.1', port: 3000, protocol: 'tcp', url: 'http://localhost:3000' }],
  ownershipEvidence: [],
  ...over,
})

test('scopeIncludes：对话 ⊂ 工作区 ⊂ 本机，受保护在每个范围都保留', () => {
  assert.equal(scopeIncludes('conversation-confirmed', 'conversation'), true)
  assert.equal(scopeIncludes('workspace-inferred', 'conversation'), false)
  assert.equal(scopeIncludes('workspace-inferred', 'workspace'), true)
  assert.equal(scopeIncludes('other-local', 'workspace'), false)
  assert.equal(scopeIncludes('other-local', 'machine'), true)
  assert.equal(scopeIncludes('unknown', 'machine'), true)
  assert.equal(scopeIncludes('protected', 'conversation'), true)
  assert.equal(scopeIncludes('protected', 'workspace'), true)
})

test('matchesQuery：名称 / pid / 命令 / cwd / 端口，大小写不敏感', () => {
  const s = svc({ name: 'Vite Dev' })
  assert.equal(matchesQuery(s, ''), true)
  assert.equal(matchesQuery(s, 'vite'), true)
  assert.equal(matchesQuery(s, '4000'), true)
  assert.equal(matchesQuery(s, 'server.js'), true)
  assert.equal(matchesQuery(s, 'proj/api'), true)
  assert.equal(matchesQuery(s, '3000'), true)
  assert.equal(matchesQuery(s, 'nomatch'), false)
})

test('groupServices：按归属顺序分组、组内按名字排序、受保护始终保留', () => {
  const services = [
    svc({ name: 'zeta', ownership: 'workspace-inferred', pid: 3 }),
    svc({ name: 'alpha', ownership: 'workspace-inferred', pid: 1 }),
    svc({ name: 'chat', ownership: 'conversation-confirmed', pid: 9 }),
    svc({ name: 'system', ownership: 'protected', protected: true, pid: 8 }),
    svc({ name: 'stranger', ownership: 'other-local', pid: 7 }),
    svc({ name: 'mystery', ownership: 'unknown', pid: 6 }),
  ]
  const groups = groupServices(services, { scope: 'workspace', showUnknown: true, query: '' })
  assert.deepEqual(groups.map((g) => g.level), ['conversation-confirmed', 'workspace-inferred', 'protected'])
  assert.deepEqual(groups[1].rows.map((s) => s.name), ['alpha', 'zeta'])
  assert.equal(countRows(groups), 4, '工作区范围不包含 other-local / unknown，但保留 protected')

  const machine = groupServices(services, { scope: 'machine', showUnknown: true, query: '' })
  assert.deepEqual(machine.map((g) => g.level), [
    'conversation-confirmed', 'workspace-inferred', 'other-local', 'unknown', 'protected',
  ])
})

test('groupServices：showUnknown=false 只隐藏 unknown；query 过滤后空组消失', () => {
  const services = [
    svc({ ownership: 'unknown' }),
    svc({ name: 'web', ownership: 'workspace-inferred' }),
  ]
  const hidden = groupServices(services, { scope: 'machine', showUnknown: false, query: '' })
  assert.deepEqual(hidden.map((g) => g.level), ['workspace-inferred'])

  const filtered = groupServices(services, { scope: 'machine', showUnknown: true, query: 'web' })
  assert.deepEqual(filtered.map((g) => g.level), ['workspace-inferred'])
  assert.equal(filtered[0].rows.length, 1)
})

test('uniquePorts：去重并保持监听顺序；primaryUrl 只取第一个可打开地址', () => {
  const s = svc({
    listeners: [
      { host: '::1', port: 5173, protocol: 'tcp6', url: null },
      { host: '127.0.0.1', port: 5173, protocol: 'tcp', url: 'http://localhost:5173' },
      { host: '127.0.0.1', port: 5174, protocol: 'tcp', url: 'http://localhost:5174' },
    ],
  })
  assert.deepEqual(uniquePorts(s), [5173, 5174])
  assert.equal(primaryUrl(s), 'http://localhost:5173')
  assert.equal(primaryUrl(svc({ listeners: [] })), null)
})

test('shortPath：macOS / Linux / Windows 主目录压缩为 ~；其余路径不变', () => {
  assert.equal(shortPath('/Users/jonathan/proj/api'), '~/proj/api')
  assert.equal(shortPath('/home/me/proj'), '~/proj')
  assert.equal(shortPath('C:\\Users\\me\\proj'), '~\\proj')
  assert.equal(shortPath('/Users'), '/Users')
  assert.equal(shortPath('/opt/homebrew/var'), '/opt/homebrew/var')
  assert.equal(shortPath(''), '')
  assert.equal(shortPath(null), '')
})

test('serviceSubtitle：根目录 cwd 退回命令，避免只显示 "/"', () => {
  assert.equal(serviceSubtitle(svc()), '~/proj/api')
  assert.equal(serviceSubtitle(svc({ cwd: '/' })), 'node server.js')
  assert.equal(serviceSubtitle(svc({ cwd: null, commandSummary: null })), '—')
})
