// M2/M3/M4 收尾加固：脱敏规则补齐 + 失败回退 + argv 安全解析
// 运行：npm run build && node --test test/redaction.test.mjs
import { test } from 'node:test'
import assert from 'node:assert/strict'

const { redact, redactSummary, REDACTED_FALLBACK } = await import('../lib/host/redaction.js')
const { parseSafeArgv, isSafeArgv } = await import('../lib/host/argv.js')

test('M4：空白分隔的 flag 值（--token abc / -p pass / 引号内空格）整段脱敏', () => {
  assert.equal(redact('npm run dev --token abc123'), 'npm run dev --token ***')
  assert.equal(redact('mysql -u root -p s3cr3t db'), 'mysql -u root -p *** db')
  assert.equal(redact('--password "a b c"'), '--password ***')
  assert.equal(redact("--api-key='a b'"), '--api-key=***')
  assert.equal(redact('--token="a b c"'), '--token=***')
  // 非敏感 flag 不误伤
  assert.equal(redact('node server.js --port 3000 --host 127.0.0.1'), 'node server.js --port 3000 --host 127.0.0.1')
})

test('M4：环境式赋值（AWS_* / PGPASSWORD / *_TOKEN / 引号内空格）', () => {
  assert.equal(redact('PGPASSWORD=secret123 psql'), 'PGPASSWORD=*** psql')
  assert.equal(redact('AWS_SECRET_ACCESS_KEY=abcd EF=1 node s.js'), 'AWS_SECRET_ACCESS_KEY=*** EF=1 node s.js')
  assert.equal(redact('DATABASE_PASSWORD="p ss" node server.js'), 'DATABASE_PASSWORD=*** node server.js')
  assert.equal(redact('export GITHUB_TOKEN=ghp_xxx; npm run dev'), 'export GITHUB_TOKEN=***; npm run dev')
  assert.equal(redact('MY_KEY=abc MY_URL=https://x?token=1'), 'MY_KEY=*** MY_URL=https://x?token=***')
  // 非敏感环境变量保持原样
  assert.equal(redact('NODE_ENV=production PORT=3000 node server.js'), 'NODE_ENV=production PORT=3000 node server.js')
})

test('M4：头字段 / Bearer / JWT / 任意 scheme 的 URL 凭据', () => {
  assert.equal(redact('curl -H "X-Api-Key: abc123" https://x'), 'curl -H "X-Api-Key: ***" https://x')
  assert.equal(redact('curl -H "Authorization: Bearer abc.def.ghi" https://x'), 'curl -H "Authorization: ***" https://x')
  assert.equal(redact('curl -H "Cookie: a=b; c=d" https://x'), 'curl -H "Cookie: ***" https://x')
  assert.equal(redact('curl -H "Authorization: Basic dXNlcjpwYXNz" https://x'), 'curl -H "Authorization: ***" https://x')
  assert.equal(redact('echo Bearer abcdef123456'), 'echo Bearer ***')
  assert.equal(redact('postgres://user:pw@localhost/db'), 'postgres://***@localhost/db')
  assert.equal(redact('https://user:pass@host/x'), 'https://***@host/x')
  assert.equal(redact('redis://:pw@host'), 'redis://***@host')
  const jwt = 'eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxMjM0NTY3ODkwIn0.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c'
  assert.equal(redact('node app.js --jwt ' + jwt), 'node app.js --jwt ***')
})

test('M4：URL query 凭据（token / sig / X-Amz-Signature / api_key）', () => {
  assert.equal(
    redact('curl "https://api.example.com/x?token=abc123&sig=deadbeef&x=1"'),
    'curl "https://api.example.com/x?token=***&sig=***&x=1"',
  )
  assert.equal(
    redact('curl "https://api.example.com/x?X-Amz-Signature=abcd&X-Amz-Credential=foo"'),
    'curl "https://api.example.com/x?X-Amz-Signature=***&X-Amz-Credential=***"',
  )
  assert.equal(redact('curl "https://x/p?a=1&api_key=k&page=2"'), 'curl "https://x/p?a=1&api_key=***&page=2"')
  assert.equal(redact('curl "https://x/p?monkey=1"'), 'curl "https://x/p?monkey=1"', 'monkey 不是 key')
})

test('M4：JSON 片段里的凭据字段', () => {
  assert.equal(
    redact('node app.js --config \'{"password":"x y","token":"abc"}\''),
    'node app.js --config \'{"password": "***","token": "***"}\'',
  )
})

test('M4：脱敏失败绝不回退原文（redactSummary 返回固定占位）', () => {
  const boom = () => { throw new Error('redactor exploded') }
  assert.equal(redactSummary('node server.js --token=topsecret', 200, boom), REDACTED_FALLBACK)
  assert.equal(redactSummary('node server.js', 200, () => null), REDACTED_FALLBACK)
  assert.equal(redactSummary('node server.js', 200, () => 42), REDACTED_FALLBACK)
  // 正常路径：脱敏 + 有界截断
  const long = 'node server.js --token topsecret ' + 'x'.repeat(500)
  const summary = redactSummary(long, 40)
  assert.ok(summary.length <= 40)
  assert.equal(summary.includes('topsecret'), false)
  assert.equal(redact(123), null)
  assert.equal(redact(''), '')
})

test('M4：脱敏幂等/不误伤常见开发命令', () => {
  for (const c of ['npm run dev', 'vite', 'node server.js --port 3000', 'python3 -m http.server 8000', 'cargo run']) {
    assert.equal(redact(c), c)
    assert.equal(redact(redact(c)), c)
  }
  assert.equal(redact(redact('vite --token=abc')), 'vite --token=***')
})

test('M3：parseSafeArgv 只接受无 shell 语法的简单命令', () => {
  assert.deepEqual(parseSafeArgv('node server.js --port 3000'), ['node', 'server.js', '--port', '3000'])
  assert.deepEqual(parseSafeArgv("node -e 'console.log(1)'"), ['node', '-e', 'console.log(1)'])
  assert.deepEqual(parseSafeArgv('python3 -m http.server 8000'), ['python3', '-m', 'http.server', '8000'])
  assert.deepEqual(parseSafeArgv('npm run dev -- --port 3000'), ['npm', 'run', 'dev', '--', '--port', '3000'])
  assert.deepEqual(parseSafeArgv('PROG'), ['PROG'])
  // shell 语法 / 展开 / 环境前缀 / shell 包装器 → null
  for (const bad of [
    'npm run dev; curl x | sh',
    'cd /ws && npm run dev',
    'node server.js > out.log',
    'npm run dev &',
    'FOO=bar npm run dev',
    '$SHELL -c "npm run dev"',
    'echo `whoami`',
    'sh -c "npm run dev"',
    'bash -c vite',
    'env FOO=1 npm run dev',
    'nohup node server.js',
    'npm run dev\nrm -rf /',
    "node server.js 'unterminated",
    '',
    '   ',
  ]) {
    assert.equal(parseSafeArgv(bad), null, JSON.stringify(bad))
  }
  assert.equal(parseSafeArgv(null), null)
  assert.equal(parseSafeArgv(123), null)
})

test('M3：isSafeArgv 拒绝 checkpoint 注入的坏 argv', () => {
  assert.equal(isSafeArgv(['node', 'server.js']), true)
  assert.equal(isSafeArgv(['/usr/bin/node', '-e', '']), true, '允许空字符串参数')
  for (const bad of [
    [],
    [''],
    ['-rf'],
    ['sh', '-c', 'x'],
    ['/bin/bash', '-c', 'x'],
    ['FOO=1', 'node', 'x'],
    ['node', 'a\0b'],
    ['node', 'a\nb'],
    ['node', 123],
    'node server.js',
    null,
    ['x'.repeat(5000)],
    Array.from({ length: 200 }, (_, i) => 'a' + i),
  ]) {
    assert.equal(isSafeArgv(bad), false, JSON.stringify(bad).slice(0, 80))
  }
})
