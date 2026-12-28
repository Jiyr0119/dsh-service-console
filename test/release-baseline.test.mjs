// DSH 0.4.0-rc.1 发布基线：版本、engines.dsh、依赖范围与文档同步的绊线。
// 运行：npm run build && node --test test/release-baseline.test.mjs
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const read = (relative) => readFileSync(join(ROOT, relative), 'utf8')
const pkg = JSON.parse(read('package.json'))

test('package.json：版本 0.16.9、engines.dsh 接受 0.4.0-rc.1、依赖对齐 0.4.0-rc.1', () => {
  assert.equal(pkg.version, '0.16.9')
  assert.equal(pkg.engines.dsh, '^0.4.0-rc.1')
  assert.equal(pkg.engines.node, '>=24.22.3')
  assert.equal(pkg.devDependencies['@deepseek-ai/cordis'], '~4.3.0')
  assert.equal(pkg.peerDependencies['@deepseek-ai/cordis'], '~4.3.0')
  assert.equal(pkg.devDependencies['@deepseek-ai/schemastery'], '~3.21.0')
  assert.equal(pkg.peerDependencies['@deepseek-ai/schemastery'], '~3.21.0')
  assert.equal(pkg.peerDependencies['@deepseek-ai/dsh-tools'], '0.4.0-rc.1')

  const dshDeps = Object.entries(pkg.devDependencies).filter(([name]) => name.startsWith('@deepseek-ai/dsh-'))
  assert.ok(dshDeps.length >= 14, '应保留全部 @deepseek-ai/dsh-* devDependencies')
  for (const [name, spec] of dshDeps) {
    assert.equal(spec, '^0.4.0-rc.1', name + ' 应保留 ^ 风格并升到 0.4.0-rc.1')
  }
})

test('CHANGELOG 顶部为 0.16.9（2026-12-28），记录 0.4.0-rc.1 适配', () => {
  const changelog = read('CHANGELOG.md')
  const firstHeading = changelog.match(/^## (.+)$/m)?.[1]
  assert.equal(firstHeading, '0.16.9 (2026-12-28)')
  const previous = changelog.indexOf('## 0.16.8')
  assert.ok(previous > 0, '应保留 0.16.8 条目')
  const head = changelog.slice(0, previous)
  assert.match(head, /0\.4\.0-rc\.1/)
  assert.match(head, /std:timer/)
  assert.match(head, /workspaceRegistry|mainDirectory/)
})

test('README / README.zh / 兼容矩阵同步 0.4.0-rc.1 基线与 std:timer', () => {
  for (const file of ['README.md', 'README.zh.md']) {
    const text = read(file)
    assert.ok(text.includes('`^0.4.0-rc.1`'), file + ' 必须声明 ^0.4.0-rc.1')
    assert.ok(text.includes('engines.dsh'), file + ' 必须提到 engines.dsh')
    assert.equal(
      text.includes('Requires DSH `^0.3.0-rc.1`') || text.includes('要求 DSH `^0.3.0-rc.1`'),
      false,
      file + ' 不得保留旧 0.3 要求',
    )
  }
  const compat = read('docs/compatibility.zh.md')
  assert.match(compat, /\| DSH \| `\^0\.4\.0-rc\.1` \|/)
  assert.ok(compat.includes('std:timer'), '兼容矩阵需说明 timer 服务键已迁到 std:timer')
  assert.ok(compat.includes('0.4.0-rc.1（0.16.9'), '兼容矩阵需记录 0.4.0-rc.1 实测基线')
})

test('组合边界：cordis.patch.yml 只插入本插件行，不接管 client-commands / input-trigger 组合', () => {
  const patch = read('cordis.patch.yml')
  assert.match(patch, /id: service-console/)
  assert.doesNotMatch(patch, /client-commands|ui-commands|input-trigger/)
  const legal = patch.split('\n').filter((line) => line.trim() !== '' && !line.trim().startsWith('#'))
  assert.ok(legal.some((line) => line.includes('insert:')))
  assert.ok(legal.some((line) => line.includes("name: '@jiyr0119/dsh-service-console'")))
})
