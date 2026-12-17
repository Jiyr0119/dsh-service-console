// 插件显示元数据：8 个 locale 的 meta 必须齐全，detail 指向的文档与图片必须存在
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, existsSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const LANGS = ['zh', 'en', 'ja', 'es', 'fr', 'de', 'ru', 'pt']
const TITLES = {
  zh: '服务控制台',
  en: 'Service console',
  ja: 'サービスコンソール',
  es: 'Consola de servicios',
  fr: 'Console des services',
  de: 'Dienstkonsole',
  ru: 'Консоль сервисов',
  pt: 'Console de serviços',
}
/** 面板标签的真实 UI 文案（`src/client/dictionaries.ts` / `locales/*.ts` 的 `panel.title`） */
const PANEL_LABELS = {
  zh: '服务控制台',
  en: 'Service Console',
  ja: 'サービスコンソール',
  es: 'Consola de servicios',
  fr: 'Console des services',
  de: 'Dienstkonsole',
  ru: 'Консоль сервисов',
  pt: 'Console de serviços',
}
/** 本轮新能力在各语言描述里的对应措辞（大列表分页 / 扫描错误提示） */
const NEW_FEATURE_HINTS = {
  zh: ['大列表', '扫描失败'],
  en: ['Large lists', 'scan errors'],
  ja: ['大規模リスト', 'スキャン失敗'],
  es: ['listas grandes', 'errores de exploración'],
  fr: ['grandes listes', 'erreurs d’analyse'],
  de: ['Große Listen', 'Scanfehler'],
  ru: ['Большие списки', 'ошибки сканирования'],
  pt: ['Listas grandes', 'erros de verificação'],
}

test('每个内置语言都有 meta.title / meta.description', () => {
  for (const lang of LANGS) {
    const file = join(ROOT, 'locale', lang + '.json')
    assert.ok(existsSync(file), `缺少 locale/${lang}.json`)
    const meta = JSON.parse(readFileSync(file, 'utf8')).meta
    assert.ok(typeof meta.title === 'string' && meta.title.trim() !== '', `${lang}.meta.title`)
    assert.ok(typeof meta.description === 'string' && meta.description.length > 40, `${lang}.meta.description 太短`)
  }
})

test('8 语言 meta 字段齐全且标题保持已发布值', () => {
  for (const lang of LANGS) {
    const meta = JSON.parse(readFileSync(join(ROOT, 'locale', lang + '.json'), 'utf8')).meta
    assert.deepEqual(Object.keys(meta).sort(), ['description', 'detail', 'title'], `${lang}: meta 字段集`)
    assert.equal(meta.title, TITLES[lang], `${lang}: title 不应改名`)
    assert.ok(meta.description.trim().length > 80, `${lang}: description 过短`)
  }
})

test('描述长度与语义边界：中文 90–200 字、英文 120–260 字符', () => {
  const zh = JSON.parse(readFileSync(join(ROOT, 'locale', 'zh.json'), 'utf8')).meta
  const en = JSON.parse(readFileSync(join(ROOT, 'locale', 'en.json'), 'utf8')).meta
  const zhLen = [...zh.description].length
  const enLen = [...en.description].length
  assert.ok(zhLen >= 90 && zhLen <= 200, `zh.description 长度 ${zhLen} 不在 90–200`)
  assert.ok(enLen >= 120 && enLen <= 260, `en.description 长度 ${enLen} 不在 120–260`)
  // 统一声线：写清入口（真实 UI 标签）与数据/平台边界
  assert.match(en.description, /right sidebar/, '英文需说明右侧栏入口（规范写法 right sidebar）')
  assert.doesNotMatch(en.description, /right-Sidebar/i, '不得使用 right-Sidebar 这类不规范大小写')
  assert.ok(en.description.includes('Service Console'), '英文需引用真实面板标签 Service Console')
  assert.match(en.description, /macOS\/Linux/, '英文需说明平台边界')
  assert.match(zh.description, /右侧栏/, '中文需说明右侧栏入口')
  assert.ok(zh.description.includes('服务控制台'), '中文需引用真实面板标签「服务控制台」')
  assert.match(zh.description, /macOS 与 Linux/, '中文需说明平台边界')
  assert.match(zh.description, /只读/, '中文需说明受保护进程只读')
})

test('8 语言描述同步：引用各自真实面板标签，且都覆盖大列表分页与扫描错误提示', () => {
  for (const lang of LANGS) {
    const meta = JSON.parse(readFileSync(join(ROOT, 'locale', lang + '.json'), 'utf8')).meta
    assert.ok(
      meta.description.includes(PANEL_LABELS[lang]),
      `${lang}: 描述必须引用真实面板标签 ${PANEL_LABELS[lang]}`,
    )
    for (const hint of NEW_FEATURE_HINTS[lang]) {
      assert.ok(
        meta.description.toLowerCase().includes(hint.toLowerCase()),
        `${lang}: 描述缺少新能力措辞 ${hint}（与 en/zh 不同步）`,
      )
    }
    assert.match(meta.description, /macOS/, `${lang}: 需说明平台边界`)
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
    assert.equal(match[1], 'preview.svg', `${lang}: detail 必须引用 docs/preview.svg`)
    const image = resolve(dirname(doc), match[1])
    assert.ok(image.startsWith(ROOT), `${lang}: 图片必须留在包内`)
    assert.ok(existsSync(image), `${lang}: 图片不存在 ${match[1]}`)
  }
})

test('detail 语言指向正确：zh 用中文文档，其余使用英文文档', () => {
  for (const lang of LANGS) {
    const meta = JSON.parse(readFileSync(join(ROOT, 'locale', lang + '.json'), 'utf8')).meta
    assert.equal(meta.detail, lang === 'zh' ? 'docs/DETAIL.zh.md' : 'docs/DETAIL.md', `${lang}: meta.detail`)
  }
})

test('icon.svg 符合图标家族规范：36×36、家族调色板、圆头圆角 2px、无脚本/文字/位图', () => {
  const icon = readFileSync(join(ROOT, 'icon.svg'), 'utf8')
  assert.match(icon, /^\s*<svg[\s>]/, '根元素必须是 <svg>')
  assert.match(icon, /width="36"/)
  assert.match(icon, /height="36"/)
  assert.match(icon, /viewBox="0 0 36 36"/)
  assert.match(icon, /stroke-width="2"/, '线宽必须为 2')
  assert.match(icon, /stroke-linecap="round"/)
  assert.match(icon, /stroke-linejoin="round"/)
  assert.match(icon, /#7C8698/i, '家族墨色')
  assert.match(icon, /#247BBF/i, '品牌蓝强调')
  assert.match(icon, /#3FBF7F/i, '在线状态绿')
  for (const bad of [/<style[\s>]/i, /<script[\s>]/i, /<text[\s>]/i, /<image[\s>]/i, /<foreignObject[\s>]/i, /<animate[\s>]/i, /\son[a-z]+\s*=/i]) {
    assert.doesNotMatch(icon, bad, '图标不得包含 ' + String(bad))
  }
})

test('docs/preview.svg 符合详情配图规范：640×300、自包含、无文字、≤1 MiB', () => {
  const file = join(ROOT, 'docs', 'preview.svg')
  const preview = readFileSync(file, 'utf8')
  assert.match(preview, /^\s*<svg[\s>]/, '根元素必须是 <svg>')
  assert.match(preview, /width="640"/)
  assert.match(preview, /height="300"/)
  assert.match(preview, /viewBox="0 0 640 300"/)
  assert.ok(Buffer.byteLength(preview) <= 1024 * 1024, 'preview.svg 不得超过 1 MiB')
  for (const bad of [/<style[\s>]/i, /<script[\s>]/i, /<text[\s>]/i, /<image[\s>]/i, /<foreignObject[\s>]/i, /<animate[\s>]/i, /\son[a-z]+\s*=/i]) {
    assert.doesNotMatch(preview, bad, '预览图不得包含 ' + String(bad))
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
