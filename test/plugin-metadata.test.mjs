// 插件显示元数据：8 个 locale 的 meta 必须齐全，detail 指向的文档与图片必须存在
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, existsSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const LANGS = ['zh', 'en', 'ja', 'es', 'fr', 'de', 'ru', 'pt']

test('每个内置语言都有 meta.title / meta.description', () => {
  for (const lang of LANGS) {
    const file = join(ROOT, 'locale', lang + '.json')
    assert.ok(existsSync(file), `缺少 locale/${lang}.json`)
    const meta = JSON.parse(readFileSync(file, 'utf8')).meta
    assert.ok(typeof meta.title === 'string' && meta.title.trim() !== '', `${lang}.meta.title`)
    assert.ok(typeof meta.description === 'string' && meta.description.length > 40, `${lang}.meta.description 太短`)
  }
})

test('meta.detail 指向的文档存在且只有一行图片，图片也在包内', () => {
  for (const lang of LANGS) {
    const meta = JSON.parse(readFileSync(join(ROOT, 'locale', lang + '.json'), 'utf8')).meta
    if (meta.detail === undefined) continue
    const doc = join(ROOT, meta.detail)
    assert.ok(existsSync(doc), `${lang}: detail 文档不存在 ${meta.detail}`)
    const lines = readFileSync(doc, 'utf8').trim().split('\n').filter(Boolean)
    assert.equal(lines.length, 1, `${lang}: detail 文档必须恰好一行图片`)
    const match = lines[0].match(/^!\[[^\]]+\]\(([^)]+)\)$/)
    assert.ok(match, `${lang}: detail 必须是一行 Markdown 图片`)
    const image = resolve(dirname(doc), match[1])
    assert.ok(image.startsWith(ROOT), `${lang}: 图片必须留在包内`)
    assert.ok(existsSync(image), `${lang}: 图片不存在 ${match[1]}`)
  }
})

test('package.json 导出 locale 与 icon（Plugin Manager 依赖导出解析元数据）', () => {
  const pkg = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8'))
  assert.equal(pkg.exports['./locale/*.json'], './locale/*.json')
  assert.equal(pkg.exports['./icon'], './icon.svg')
  assert.ok(pkg.files.includes('docs'), 'files 必须包含 docs（detail 文档与预览图）')
  assert.ok(pkg.files.includes('locale'))
  assert.ok(pkg.files.includes('icon.svg'))
})
