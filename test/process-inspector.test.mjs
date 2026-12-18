// 平台输出解析与命令脱敏的单元测试（node:test + 构建产物 lib）
// 运行：npm run build && node --test test/*.test.mjs
import { test } from 'node:test'
import assert from 'node:assert/strict'

const { parseLstart, parseListenRows, parsePsRows, parseAddress, runCommand, displayNameOf } = await import('../lib/host/process-inspector.js')
const { redact } = await import('../lib/host/redaction.js')
const { classifyOwnership } = await import('../lib/host/ownership.js')

test('parseLstart 解析 ps 启动时间', () => {
  const t = parseLstart('Mon Aug 17 19:32:16 2026')
  assert.ok(typeof t === 'number' && t > 0)
  assert.equal(parseLstart('garbage'), null)
})

test('parseListenRows 解析 lsof LISTEN 行', () => {
  const out = [
    'COMMAND PID USER FD TYPE DEVICE SIZE/OFF NODE NAME',
    'node 1234 jonathan 12u IPv4 0x1 0t0 TCP 127.0.0.1:8931 (LISTEN)',
    'python3 5678 jonathan 3u IPv4 0x2 0t0 TCP *:8080 (LISTEN)',
    'ignore this line',
  ].join('\n')
  const rows = parseListenRows(out)
  assert.equal(rows.length, 2)
  assert.equal(rows[0].pid, 1234)
  assert.equal(rows[0].address, '127.0.0.1:8931')
  assert.equal(rows[1].address, '*:8080')
})

test('parsePsRows 解析 pid/ppid/lstart/command', () => {
  const rows = parsePsRows('78583 78582 Mon Aug 17 19:32:16 2026 node server.js --port 3000')
  assert.equal(rows.length, 1)
  assert.equal(rows[0].pid, 78583)
  assert.equal(rows[0].ppid, 78582)
  assert.equal(rows[0].command, 'node server.js --port 3000')
  assert.ok(rows[0].startedAt !== null)
})

test('parseAddress 解析 host:port 与 IPv6', () => {
  assert.deepEqual(parseAddress('127.0.0.1:8931'), { host: '127.0.0.1', port: 8931 })
  assert.deepEqual(parseAddress('*:8080'), { host: '*', port: 8080 })
  assert.deepEqual(parseAddress('[::1]:7000'), { host: '::1', port: 7000 })
})

test('displayNameOf：可执行路径压成可读进程名（App / basename / Windows）', () => {
  assert.equal(
    displayNameOf('/System/Library/CoreServices/ControlCenter.app/Contents/MacOS/ControlCenter'),
    'ControlCenter',
  )
  assert.equal(
    displayNameOf('/Applications/DeepSeek Harness.app/Contents/Resources/app.asar/../MacOS/DeepSeek Harness --expose'),
    'DeepSeek Harness',
    '.app 包内进程取 App 名',
  )
  assert.equal(displayNameOf('/usr/libexec/rapportd'), 'rapportd')
  assert.equal(displayNameOf('/usr/local/Cellar/postgresql@16/16.5/bin/postgres -D /usr/local/var'), 'postgres')
  assert.equal(displayNameOf('node server.js --port 3000'), 'node')
  assert.equal(displayNameOf('node (deleted)'), 'node')
  assert.equal(displayNameOf('"C:\\Program Files\\app\\server.exe" --port 80'), 'server.exe')
  assert.equal(displayNameOf(''), null)
  assert.equal(displayNameOf(null), null)
})

test('redact 脱敏 token/密码/连接串', () => {
  assert.equal(redact('npm run dev --token=abc123'), 'npm run dev --token=***')
  assert.equal(redact('PGPASSWORD=secret123 psql'), 'PGPASSWORD=*** psql')
  assert.equal(redact('postgres://user:pw@localhost/db'), 'postgres://***@localhost/db')
  assert.equal(redact('node server.js'), 'node server.js')
})

test('classifyOwnership 五级归属', () => {
  const ledgers = [{ at: Date.now() - 1000, command: 'npm run dev', cwd: '/ws/app', sessionKey: 's1', redacted: 'npm run dev' }]
  const workspaces = [{ id: 'w1', path: '/ws/app' }]
  const proc = { cwd: '/ws/app', command: 'node server.js', startedAt: Date.now() - 2000 }
  const confirmed = classifyOwnership(proc, ledgers, [])
  assert.equal(confirmed.ownership, 'conversation-confirmed')
  const inferred = classifyOwnership({ ...proc, startedAt: Date.now() - 60 * 60 * 1000 }, [], workspaces)
  assert.equal(inferred.ownership, 'workspace-inferred')
  const other = classifyOwnership({ cwd: '/home/me/proj', command: 'x', startedAt: null }, [], [])
  assert.equal(other.ownership, 'other-local')
  const unknown = classifyOwnership({ cwd: null, command: null, startedAt: null }, [], [])
  assert.equal(unknown.ownership, 'unknown')
})

test('runCommand 原生执行：真实命令返回 stdout 与 code', async () => {
  const res = await runCommand('echo hi')
  assert.equal(res.stdout.trim(), 'hi')
  assert.equal(res.code, 0)
  const missing = await runCommand('nonexistent_cmd_xyz 2>/dev/null; exit 3')
  assert.equal(missing.code, 3)
})

// ---------- M7：机器可读格式解析 ----------
const { parseLsofFieldOutput, parsePsCombined, protocolOfAddress, runCommandAsync, scanRaw } =
  await import('../lib/host/process-inspector.js')

test('parseLsofFieldOutput：p/c/f/n 分组解析（含 cwd 与多地址）', () => {
  const rows = parseLsofFieldOutput([
    'p111', 'cnode', 'f12', 'n127.0.0.1:9001', 'f13', 'n[::1]:9002',
    'p222', 'credis-server', 'fcwd', 'n/usr/local/var', 'f14', 'n*:6379',
  ].join('\n'))
  assert.equal(rows.length, 2)
  assert.deepEqual(rows[0].names, ['127.0.0.1:9001', '[::1]:9002'])
  assert.equal(rows[0].command, 'node')
  assert.equal(rows[1].cwd, '/usr/local/var', 'fcwd 的 n 是路径而非地址')
  assert.deepEqual(rows[1].names, ['*:6379'])
  // 坏输入不抛
  assert.deepEqual(parseLsofFieldOutput(''), [])
  assert.deepEqual(parseLsofFieldOutput('x\nnfoo\n'), [])
})

test('M2：parseLsofFieldOutput 读取 lsof u 字段（数值 uid）', () => {
  const rows = parseLsofFieldOutput('p111\ncnode\nu501\nf12\nn127.0.0.1:3000\n')
  assert.equal(rows.length, 1)
  assert.equal(rows[0].uid, 501)
  assert.equal(parseLsofFieldOutput('p111\ncnode\nf12\nn127.0.0.1:3000\n')[0].uid, null, '缺 u 字段时为 null')
})

test('M2：parsePsIdentity 解析 pid/ppid/pgid/uid/user/lstart/command（身份复核三元组）', async () => {
  const { parsePsIdentity } = await import('../lib/host/process-inspector.js')
  const out = [
    '4242 1 4242 501 jonathan Mon Aug 17 19:32:16 2026 node server.js --port 3000',
    '1 0 1 0 root Thu Jan 1 08:01:17 1970 /sbin/launchd',
    'garbage line',
    '10 1 10 501 me Mon Aug 17 2026 x',
  ].join('\n')
  const rows = parsePsIdentity(out)
  assert.equal(rows.length, 2, '不完整/垃圾行跳过')
  assert.equal(rows[0].pid, 4242)
  assert.equal(rows[0].ppid, 1)
  assert.equal(rows[0].pgid, 4242)
  assert.equal(rows[0].uid, 501)
  assert.equal(rows[0].user, 'jonathan')
  assert.equal(rows[0].command, 'node server.js --port 3000')
  assert.equal(rows[0].startedAt, parseLstart('Mon Aug 17 19:32:16 2026'))
  assert.equal(rows[1].uid, 0)
  assert.equal(rows[1].user, 'root')
  assert.equal(rows[1].pgid, 1)
  assert.deepEqual(parsePsIdentity(''), [])
})

test('parsePsCombined：pid/ppid/pgid/user/lstart/command（command 含空格）', () => {
  const rows = parsePsCombined('4321 1 4321 jonathan Mon Aug 17 10:00:00 2026 node server.js --port 3000\n')
  assert.equal(rows.length, 1)
  assert.equal(rows[0].pid, 4321)
  assert.equal(rows[0].ppid, 1)
  assert.equal(rows[0].pgid, 4321)
  assert.equal(rows[0].user, 'jonathan')
  assert.equal(rows[0].command, 'node server.js --port 3000')
  assert.ok(typeof rows[0].startedAt === 'number')
  // 列不足或坏行被丢弃
  assert.deepEqual(parsePsCombined('1 2\n'), [])
})

test('protocolOfAddress：方括号地址判 tcp6，其余 tcp', () => {
  assert.equal(protocolOfAddress('[::1]:8080'), 'tcp6')
  assert.equal(protocolOfAddress('127.0.0.1:8080'), 'tcp')
  assert.equal(protocolOfAddress('*:8080'), 'tcp')
})

test('runCommandAsync：AbortSignal 中止子进程（返回 125，不阻塞）', async () => {
  const controller = new AbortController()
  const startedAt = Date.now()
  setTimeout(() => controller.abort(), 40)
  const res = await runCommandAsync('sleep 5', 10_000, controller.signal)
  const elapsed = Date.now() - startedAt
  assert.equal(res.code, 125, '取消/超时统一记为 125（输出不完整）')
  assert.ok(elapsed < 2000, `应在取消后立即返回，实际 ${elapsed}ms`)
})

test('runCommandAsync：正常命令返回 stdout 与 code 0', async () => {
  const res = await runCommandAsync('printf hello', 5000)
  assert.equal(res.code, 0)
  assert.equal(res.stdout, 'hello')
})

test('scanRaw：真实命令链（lsof -Fpcn + ps 合并）能返回结构', async () => {
  const scan = await scanRaw(runCommandAsync)
  assert.ok(Array.isArray(scan.listeners))
  assert.ok(scan.procs instanceof Map)
  assert.ok(Array.isArray(scan.partialWarnings))
  // 每个 listener 的 pid 都应有对应进程记录（ps 查询成功时）
  for (const l of scan.listeners) assert.ok(typeof l.pid === 'number')
})

// ---------- M1：ps 扫描不完整 → unverifiedPids（fail-closed 的上游证据） ----------
const { scanRunner } = await import('./scan-fixtures.mjs')

const oneProc = [{
  pid: 6001, command: 'node dev.js', ppid: 1, pgid: 6001, user: 'me',
  cwd: '/ws/app', listeners: [{ host: '127.0.0.1', port: 7001 }],
}]

/** 只替换 ps 那一次调用，其余命令仍走 fixture */
function runnerWithPs(ps) {
  const base = scanRunner(oneProc)
  return (command) => command.startsWith('ps -ww') ? ps : base(command)
}

test('scanRaw：ps 权限失败 → 该 PID 进入 unverifiedPids（不当作「不受保护」）', async () => {
  const scan = await scanRaw(runnerWithPs({ stdout: '', stderr: 'ps: Operation not permitted', code: 1 }))
  assert.equal(scan.listeners.length, 1)
  assert.equal(scan.unverifiedPids.size, 1)
  assert.match(scan.unverifiedPids.get(6001), /permission/i)
})

test('scanRaw：ps 超时（code 125）→ unverifiedPids 标注超时', async () => {
  const scan = await scanRaw(runnerWithPs({ stdout: '', stderr: '', code: 125 }))
  assert.equal(scan.unverifiedPids.size, 1)
  assert.match(scan.unverifiedPids.get(6001), /timed out/i)
})

test('scanRaw：ps 空输出（exit 0 / stdout 空）→ unverifiedPids 标注无输出', async () => {
  const scan = await scanRaw(runnerWithPs({ stdout: '', stderr: '', code: 0 }))
  assert.equal(scan.unverifiedPids.size, 1)
  assert.match(scan.unverifiedPids.get(6001), /no output/i)
})

test('scanRaw：ps 正常输出 → unverifiedPids 为空（不会误伤可操作服务）', async () => {
  const scan = await scanRaw(scanRunner(oneProc))
  assert.equal(scan.listeners.length, 1)
  assert.equal(scan.unverifiedPids.size, 0)
})
