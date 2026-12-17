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
  pageGroups,
  nextGroupLimit,
  GROUP_PAGE_SIZE,
  listeningEndpoints,
  scanErrorHintKey,
  shouldScheduleAutoScan,
  autoScanDelay,
  isDeterministicScanError,
  SCAN_BACKOFF_BASE_MS,
  SCAN_BACKOFF_MAX_MS,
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

// ---------- 大列表分页（M7 残余项：首屏有界渲染） ----------
test('pageGroups：每组首屏只渲染 GROUP_PAGE_SIZE 行，组头总数保持真实值', () => {
  const many = Array.from({ length: 100 }, (_, i) => svc({ name: 's' + String(i).padStart(3, '0'), ownership: 'workspace-inferred' }))
  const groups = groupServices(many, { scope: 'workspace', showUnknown: true, query: '' })
  const paged = pageGroups(groups)
  assert.equal(paged.length, 1)
  assert.equal(paged[0].rows.length, GROUP_PAGE_SIZE)
  assert.equal(paged[0].total, 100)
  assert.equal(paged[0].hidden, 100 - GROUP_PAGE_SIZE)
  // 小分组不受影响
  const small = pageGroups(groupServices([svc()], { scope: 'workspace', showUnknown: true, query: '' }))
  assert.equal(small[0].rows.length, 1)
  assert.equal(small[0].hidden, 0)
})

test('pageGroups：显式上限生效并夹取到合法区间', () => {
  const many = Array.from({ length: 100 }, () => svc({ ownership: 'workspace-inferred' }))
  const groups = groupServices(many, { scope: 'workspace', showUnknown: true, query: '' })
  const paged = pageGroups(groups, { 'workspace-inferred': GROUP_PAGE_SIZE * 2 })
  assert.equal(paged[0].rows.length, GROUP_PAGE_SIZE * 2)
  assert.equal(paged[0].hidden, 100 - GROUP_PAGE_SIZE * 2)
  // 超过总数 → 全部渲染；小于一页 → 夹到一页
  assert.equal(pageGroups(groups, { 'workspace-inferred': 999 })[0].hidden, 0)
  assert.equal(pageGroups(groups, { 'workspace-inferred': 1 })[0].rows.length, GROUP_PAGE_SIZE)
  assert.equal(pageGroups(groups, { 'workspace-inferred': Number.NaN })[0].rows.length, GROUP_PAGE_SIZE)
})

test('nextGroupLimit：每次加一页，非法值回退到一页增量', () => {
  assert.equal(nextGroupLimit(undefined), GROUP_PAGE_SIZE * 2)
  assert.equal(nextGroupLimit(GROUP_PAGE_SIZE), GROUP_PAGE_SIZE * 2)
  assert.equal(nextGroupLimit(GROUP_PAGE_SIZE * 3), GROUP_PAGE_SIZE * 4)
  assert.equal(nextGroupLimit(Number.NaN), GROUP_PAGE_SIZE * 2)
  assert.equal(nextGroupLimit(-5), GROUP_PAGE_SIZE * 2)
})

// ---------- 扫描失败的可操作提示 ----------
test('scanErrorHintKey：只映射有确定建议的错误码', () => {
  assert.equal(scanErrorHintKey('SCAN_TIMEOUT'), 'err.help.SCAN_TIMEOUT')
  assert.equal(scanErrorHintKey('SCAN_FAILED'), 'err.help.SCAN_FAILED')
  assert.equal(scanErrorHintKey('PERMISSION_DENIED'), 'err.help.PERMISSION_DENIED')
  for (const bad of [null, undefined, '', 'INTERNAL', 'NOT_A_CODE', '__proto__', 'toString']) {
    assert.equal(scanErrorHintKey(bad), null, String(bad))
  }
})

// ---------- 检查器：完整监听端点 ----------
test('listeningEndpoints：按端口去重、优先带 URL 的监听、端口排序', () => {
  const endpoints = listeningEndpoints(svc({
    listeners: [
      { host: '::1', port: 5173, protocol: 'tcp6', url: null },
      { host: '127.0.0.1', port: 5173, protocol: 'tcp', url: 'http://localhost:5173' },
      { host: '127.0.0.1', port: 3000, protocol: 'tcp', url: null },
      { host: '*', port: 3000, protocol: 'tcp', url: null },
    ],
  }))
  assert.deepEqual(endpoints.map((e) => e.port), [3000, 5173], '按端口升序')
  assert.deepEqual(endpoints.map((e) => e.url), [null, 'http://localhost:5173'], '同端口优先保留可打开地址')
  assert.equal(endpoints[0].host, '127.0.0.1', '同端口保留首个监听地址')
})

test('listeningEndpoints：坏行不抛错、缺省协议回退 tcp', () => {
  const endpoints = listeningEndpoints(svc({
    listeners: [
      { host: '127.0.0.1', port: 8080, protocol: '' },
      { host: '127.0.0.1', port: Number.NaN, protocol: 'tcp' },
      { host: null, port: 9090, protocol: 'tcp' },
    ],
  }))
  assert.deepEqual(endpoints.map((e) => e.port), [8080, 9090])
  assert.equal(endpoints[0].protocol, 'tcp')
  assert.equal(endpoints[1].host, '')
})

// ---------- 自动轮询调度 ----------
test('shouldScheduleAutoScan：页面隐藏 / tab 不可见 / 关闭轮询 / 扫描在途时不武装定时器', () => {
  const base = { tabVisible: true, pageHidden: false, refreshInterval: 5000, phase: 'done' }
  assert.equal(shouldScheduleAutoScan(base), true)
  assert.equal(shouldScheduleAutoScan({ ...base, pageHidden: true }), false, '页面隐藏时暂停')
  assert.equal(shouldScheduleAutoScan({ ...base, tabVisible: false }), false, 'tab 不可见时暂停')
  assert.equal(shouldScheduleAutoScan({ ...base, refreshInterval: 0 }), false, '关闭轮询')
  assert.equal(shouldScheduleAutoScan({ ...base, phase: 'scanning' }), false, '扫描在途不叠加')
  assert.equal(shouldScheduleAutoScan({ ...base, phase: 'error' }), true, '错误态仍可自动重试')
})

// ---------- 失败态降噪：确定性错误停试 + 指数退避 ----------
test('isDeterministicScanError：权限/来源/请求错误不自动重试，超时与未知失败仍可退避重试', () => {
  for (const code of ['PERMISSION_DENIED', 'FORBIDDEN_REMOTE', 'BAD_REQUEST']) {
    assert.equal(isDeterministicScanError(code), true, code)
  }
  for (const code of ['SCAN_TIMEOUT', 'SCAN_FAILED', 'INTERNAL', '', null, undefined]) {
    assert.equal(isDeterministicScanError(code), false, String(code))
  }
})

test('autoScanDelay：正常与不可见场景沿用原调度语义', () => {
  const base = { tabVisible: true, pageHidden: false, refreshInterval: 5000, phase: 'done', errCode: null, failureStreak: 0 }
  assert.equal(autoScanDelay(base), 5000)
  assert.equal(autoScanDelay({ ...base, pageHidden: true }), null, '页面隐藏暂停')
  assert.equal(autoScanDelay({ ...base, tabVisible: false }), null, 'tab 不可见暂停')
  assert.equal(autoScanDelay({ ...base, refreshInterval: 0 }), null, '关闭轮询')
  assert.equal(autoScanDelay({ ...base, phase: 'scanning' }), null, '扫描在途不叠加')
})

test('autoScanDelay：确定性错误停试；其余失败 30s 起重试并指数退避到 5 分钟上限', () => {
  const error = { tabVisible: true, pageHidden: false, refreshInterval: 5000, phase: 'error' }
  assert.equal(autoScanDelay({ ...error, errCode: 'PERMISSION_DENIED', failureStreak: 1 }), null, '权限被拒不会自愈')
  assert.equal(autoScanDelay({ ...error, errCode: 'SCAN_FAILED', failureStreak: 1 }), SCAN_BACKOFF_BASE_MS)
  assert.equal(autoScanDelay({ ...error, errCode: 'SCAN_FAILED', failureStreak: 2 }), SCAN_BACKOFF_BASE_MS * 2)
  assert.equal(autoScanDelay({ ...error, errCode: 'SCAN_FAILED', failureStreak: 3 }), SCAN_BACKOFF_BASE_MS * 4)
  assert.equal(
    autoScanDelay({ ...error, phase: 'timeout', errCode: 'SCAN_TIMEOUT', failureStreak: 99 }),
    SCAN_BACKOFF_MAX_MS,
    '连续失败封顶',
  )
  assert.equal(autoScanDelay({ ...error, errCode: null, failureStreak: 0 }), SCAN_BACKOFF_BASE_MS, '首次失败按 30s 退避')
})
