// 设置页 Star 引导（0.16.8 恢复）
//
// 背景：0.15.0 重建设置页时移除了设置页底部的 Star 区块，但 8 语言
// `star.ask` / `star.cta` 词典与 README CTA 一直保留。本文件锁定恢复后的契约：
//   1. 真实 `lib/client.js` 产物渲染出的 ServiceConsoleSettings 底部（`settings.note`
//      之后）有 Star 块；CTA 是普通 `<a>`，指向本仓库 GitHub 主页，
//      `target="_blank"` + `rel="noreferrer"`，无 onClick / 网络副作用；
//   2. 8 语言都使用各自的 `star.ask` / `star.cta` 文案（不回显键名、不漂移），
//      既有文案值保持不变；
//   3. CSS 走既有设计 token，窄宽度可换行，链接有 `:focus-visible` 焦点；
//   4. 构建产物 `lib/client.js` 内联了同一套样式。
//
// 渲染方式：复用仓库已有的 react-dom/server（devDependency，不新增依赖），
// 通过真实 client bundle factory + 捕获 slot 注册拿到 ServiceConsoleSettings；
// 设置页首次渲染先走 `config === null` 的 loading 分支（真实运行由 useEffect
// 拉取配置），这里用 fake React 的 useState 注入已加载配置、useEffect 置空，
// 只替换 hooks 与平台 primitives，其余（JSX runtime / 渲染器 / 组件源码）均为真实实现。
//
// 运行：npm run build && node --test test/star-cta.test.mjs

import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

import { ZH_DICT, EN_DICT } from '../lib/client/dictionaries.js'
import { JA_DICT } from '../lib/client/locales/ja.js'
import { ES_DICT } from '../lib/client/locales/es.js'
import { FR_DICT } from '../lib/client/locales/fr.js'
import { DE_DICT } from '../lib/client/locales/de.js'
import { RU_DICT } from '../lib/client/locales/ru.js'
import { PT_DICT } from '../lib/client/locales/pt.js'

const HERE = dirname(fileURLToPath(import.meta.url))
const ROOT = resolve(HERE, '..')
const REPO_URL = 'https://github.com/Jiyr0119/dsh-service-console'
const STAR_SECTION_SELECTOR = 'data-dsh-sc="star"'

const DICTS = {
  zh: ZH_DICT,
  en: EN_DICT,
  ja: JA_DICT,
  es: ES_DICT,
  fr: FR_DICT,
  de: DE_DICT,
  ru: RU_DICT,
  pt: PT_DICT,
}

/** 既有 8 语言文案（0.16.8 只恢复 UI，不改文案；zh.cta 与 README.zh 既有 CTA 一致） */
const EXPECTED_STAR_COPY = {
  zh: { ask: '⭐ 顺手留颗 Star，作者能高兴一整天', cta: '行，给你一颗 Star' },
  en: { ask: "⭐ Drop a Star if it helped — it makes the author's day", cta: '★ Give a Star' },
  ja: { ask: '⭐ 役に立ったら Star をいただけると励みになります', cta: '★ Star を贈る' },
  es: { ask: '⭐ Si te sirvió, una estrella alegra el día del autor', cta: '★ Dar una estrella' },
  fr: { ask: '⭐ Une étoile fait plaisir à l’auteur', cta: '★ Donner une étoile' },
  de: { ask: '⭐ Ein Stern erfreut den Autor', cta: '★ Stern geben' },
  ru: { ask: '⭐ Поставьте звезду — автору будет приятно', cta: '★ Поставить звезду' },
  pt: { ask: '⭐ Se ajudou, uma estrela alegra o dia do autor', cta: '★ Dar uma estrela' },
}

/** 设置页已加载配置（与 DEFAULT_CONFIG_UI 同形）；fake useState 首次调用即返回它 */
const LOADED_CONFIG = {
  refreshInterval: 5000,
  defaultScope: 'workspace',
  gracefulTimeout: 3000,
  showUnknown: true,
  forceKill: false,
  scanTimeoutMs: 8000,
}

const requireFromRoot = createRequire(join(ROOT, 'lib/client.js'))
const realReact = requireFromRoot('react')
const jsxRuntime = requireFromRoot('react/jsx-runtime')
const { renderToStaticMarkup } = requireFromRoot('react-dom/server')

// ---------- 假 platform 环境：只替换 hooks / primitives，其余用真实实现 ----------
/** 设置页只调用 useState / useEffect：前者直接给已加载配置，后者在 SSR 下本就不跑。 */
const fakeReact = {
  ...realReact,
  useState: () => [LOADED_CONFIG, () => {}],
  useEffect: () => {},
}
const primitivesStub = {
  Button: ({ children, variant, _size, ...rest }) => realReact.createElement('button', { type: 'button', ...rest }, children),
  Input: (props) => realReact.createElement('input', props),
  SegmentedControl: () => null,
  StateDot: () => null,
  Switch: ({ checked, label }) => realReact.createElement('span', { 'data-switch': String(checked), 'aria-label': label }),
  Toast: () => null,
  Tooltip: ({ children }) => children ?? null,
  useClipboardCopy: () => ({ copy: () => {}, copied: false }),
}
const pluginRequire = (specifier) => {
  if (specifier === 'react') return fakeReact
  if (specifier === 'react/jsx-runtime') return jsxRuntime
  if (specifier === '@deepseek-ai/dsh-client-ui-primitives') return primitivesStub
  throw new Error('测试未预料的 bundle external: ' + specifier)
}

// ---------- 加载真实 client bundle，through fake ctx 捕获 settings.section 组件 ----------
const windowStub = {
  __ModuleLoader__: { load() {} },
  addEventListener() {},
  removeEventListener() {},
}
globalThis.window = windowStub
let registration
windowStub.__ModuleLoader__.load = (value) => { registration = value }
await import(pathToFileURL(join(ROOT, 'lib/client.js')).href + '?star-cta=' + Date.now())
assert.ok(registration, 'client bundle 未注册（lib/client.js 未构建？）')
const plugin = registration.factory(pluginRequire)
assert.equal(typeof plugin.apply, 'function', 'client bundle 必须导出 apply')

const SLOT_KINDS = {
  'sidebar.right.pane.tab': 'keyed',
  'sidebar.right.pane.tab.title': 'keyed',
  'settings.section': 'list',
  'settings.section.icon': 'list',
  'tool.call.toolview': 'keyed',
  'conversation.input.dock': 'list',
}
const captured = []
const localeStub = { register() {}, bind: () => (key) => key }
const ctx = {
  timer: { timeout: () => () => {}, interval: () => () => {} },
  slots: {
    spec: (name) => (SLOT_KINDS[name] ? { kind: SLOT_KINDS[name] } : undefined),
    entries: () => [],
    register: (options, component) => { captured.push({ options, component }); return () => {} },
    inject: (_name, callback) => { callback(); return () => {} },
  },
  sidebarRight: {
    mounted: { getSnapshot: () => undefined },
    tabsIn: () => [],
    openTab() {},
    openTabFromTarget() {},
    close() {},
    commandTarget: () => undefined,
  },
  sidebarRightTabs: { register: () => () => {} },
  effect(fn) {
    const dispose = fn()
    return typeof dispose === 'function' ? dispose : () => {}
  },
  inject(_dependencies, callback) {
    callback({
      get: (name) => (name === 'locale' ? localeStub : undefined),
      effect(fn) {
        const dispose = fn()
        return typeof dispose === 'function' ? dispose : () => {}
      },
    })
  },
  get: (name) => (name === 'locale' ? localeStub : undefined),
}
assert.doesNotThrow(() => plugin.apply(ctx), 'apply 不应抛错')
const settingsEntry = captured.find((entry) => entry.options.name === 'settings.section')
assert.ok(settingsEntry, 'settings.section 应注册 ServiceConsoleSettings')
const Settings = settingsEntry.component

// ---------- 渲染助手 ----------
function renderSettings(dict) {
  const t = (key, params) => {
    let value = dict[key] ?? key
    if (params) for (const [name, replacement] of Object.entries(params)) value = value.split('{' + name + '}').join(String(replacement))
    return value
  }
  return renderToStaticMarkup(realReact.createElement(Settings, { t, onSaved: () => {} }))
}

function decodeHtml(text) {
  return text
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&')
}

/** React 服务端渲染的文本转义（用于断言本地化文案；英文/法文含撇号） */
function escapeHtml(text) {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;')
}

function parseAttributes(raw) {
  const attrs = {}
  for (const match of raw.matchAll(/([a-zA-Z][\w-]*)="([^"]*)"/g)) attrs[match[1]] = decodeHtml(match[2])
  return attrs
}

/** 从渲染 HTML 里取出 Star 区块、CTA 属性与可见文案 */
function readStar(html) {
  const starIndex = html.indexOf(STAR_SECTION_SELECTOR)
  assert.ok(starIndex > 0, '设置页应渲染 data-dsh-sc="star" 的 Star 块')
  const section = html.slice(starIndex)
  const anchor = /<a\b([^>]*)>([\s\S]*?)<\/a>/.exec(section)
  assert.ok(anchor, 'Star 块内应有 CTA 链接（普通 <a>）')
  const attrs = parseAttributes(anchor[1])
  return {
    starIndex,
    section,
    anchorRaw: anchor[0],
    attrs,
    ctaText: decodeHtml(anchor[2]),
    restAfterAnchor: section.slice(anchor.index + anchor[0].length),
  }
}

const ZH_HTML = renderSettings(ZH_DICT)
const ZH_STAR = readStar(ZH_HTML)

// ============================ 用例 ============================

test('设置页底部渲染 Star 块：位于 settings.note 之后、设置页容器末尾', () => {
  const note = ZH_DICT['settings.note']
  const noteIndex = ZH_HTML.indexOf(escapeHtml(note))
  assert.ok(noteIndex > 0, 'settings.note 应正常渲染')
  assert.ok(ZH_STAR.starIndex > noteIndex, 'Star 块必须位于 settings.note 之后')
  assert.ok(ZH_HTML.startsWith('<div class="') && ZH_HTML.includes('data-dsh-sc="settings"'), 'Star 块应在设置页容器内')
  assert.match(ZH_STAR.restAfterAnchor, /^(?:<\/div>)+$/, 'CTA 之后只应收尾 Star 块与设置页容器（位于页面底部）')
  assert.match(ZH_STAR.section, /data-dsh-sc="star">/, 'Star 块带稳定测试钩子')
})

test('CTA 是指向本仓库的普通外链：target=_blank、rel=noreferrer，无脚本/网络副作用', () => {
  const { attrs, anchorRaw } = ZH_STAR
  assert.equal(attrs.href, REPO_URL, 'CTA 必须指向本仓库 GitHub 主页')
  assert.equal(attrs.target, '_blank', 'CTA 必须新窗口打开')
  assert.equal(attrs.rel, 'noreferrer', 'CTA 必须带 rel=noreferrer')
  assert.match(attrs.class ?? '', /starLink/, 'CTA 使用 Star 链接样式类')
  assert.equal(attrs.onclick, undefined, 'CTA 不得绑定 onclick')
  assert.equal(attrs.onmousedown, undefined, 'CTA 不得绑定 onmousedown')
  assert.equal(attrs.onauxclick, undefined, 'CTA 不得绑定 onauxclick')
  assert.equal(/^javascript:/i.test(attrs.href), false, 'CTA 不得是 javascript: 链接')
  assert.equal(/\son[a-z]+=/i.test(anchorRaw.replace(/^<a\b[^>]*>$/i, '')), false, 'CTA 标签不应含任何内联事件属性')
  // 整个设置页只有这一个外链入口，避免出现重复/多目标 CTA
  const links = [...ZH_HTML.matchAll(/<a\b[^>]*href="([^"]+)"/g)].map((m) => m[1])
  assert.deepEqual(links, [REPO_URL], '设置页应恰有一个指向本仓库的 CTA')
})

test('CTA 与提示文案使用本地化的 star.ask / star.cta 键（zh 实测）', () => {
  assert.equal(ZH_STAR.attrs.href, REPO_URL)
  assert.equal(ZH_STAR.ctaText, ZH_DICT['star.cta'], 'CTA 文案应等于 zh:star.cta')
  assert.ok(ZH_STAR.section.includes(escapeHtml(ZH_DICT['star.ask'])), '提示文案应等于 zh:star.ask')
  assert.equal(ZH_STAR.section.includes('star.ask'), false, '不得回显 star.ask 键名')
  assert.equal(ZH_STAR.ctaText.includes('star.cta'), false, '不得回显 star.cta 键名')
})

test('8 语言设置页都渲染各自的 star.ask / star.cta，链接属性一致且不回退键名', () => {
  for (const [lang, dict] of Object.entries(DICTS)) {
    const html = renderSettings(dict)
    const star = readStar(html)
    assert.equal(star.attrs.href, REPO_URL, lang + ': href')
    assert.equal(star.attrs.target, '_blank', lang + ': target')
    assert.equal(star.attrs.rel, 'noreferrer', lang + ': rel')
    assert.equal(star.ctaText, dict['star.cta'], lang + ': CTA 使用本地化 star.cta')
    assert.ok(star.section.includes(escapeHtml(dict['star.ask'])), lang + ': 提示使用本地化 star.ask')
    assert.equal(star.ctaText.trim() === '', false, lang + ': CTA 不得为空')
    assert.equal(star.section.includes('star.ask'), false, lang + ': 不得回显 star.ask')
    assert.equal(star.ctaText.includes('star.cta'), false, lang + ': 不得回显 star.cta')
    // Star 块仍在 settings.note 之后
    assert.ok(star.starIndex > html.indexOf(escapeHtml(dict['settings.note'])), lang + ': Star 块应位于 settings.note 之后')
  }
})

test('既有 8 语言 star.ask / star.cta 文案保持不变（本次只恢复 UI，不改文案）', () => {
  for (const [lang, expected] of Object.entries(EXPECTED_STAR_COPY)) {
    assert.equal(DICTS[lang]['star.ask'], expected.ask, lang + ': star.ask 文案漂移')
    assert.equal(DICTS[lang]['star.cta'], expected.cta, lang + ': star.cta 文案漂移')
  }
  // README.zh 既有 CTA 与 zh 词典一致（README 不动）
  const readmeZh = readFileSync(join(ROOT, 'README.zh.md'), 'utf8')
  assert.ok(readmeZh.includes(REPO_URL), 'README.zh 的 Star CTA 应保留')
  assert.ok(readmeZh.includes(EXPECTED_STAR_COPY.zh.cta), 'README.zh CTA 文案应与 zh:star.cta 一致')
  const readmeEn = readFileSync(join(ROOT, 'README.md'), 'utf8')
  assert.ok(readmeEn.includes(REPO_URL), 'README.md 的 Star CTA 应保留')
  assert.ok(readmeEn.includes(EXPECTED_STAR_COPY.en.cta), 'README.md CTA 文案应与 en:star.cta 一致')
})

test('Star 引导无网络副作用：设置页源码里的 Star 块不含 onClick / fetch / api 调用', () => {
  const source = readFileSync(join(ROOT, 'src/client/ServiceConsole.tsx'), 'utf8')
  const start = source.indexOf('Star 引导')
  assert.ok(start > 0, 'ServiceConsole.tsx 应有 Star 引导块')
  const end = source.indexOf('</div>', source.indexOf('</a>', start))
  assert.ok(end > start, '应能定位 Star 块结尾')
  const block = source.slice(start, end)
  assert.match(block, /href="https:\/\/github\.com\/Jiyr0119\/dsh-service-console"/)
  assert.match(block, /target="_blank" rel="noreferrer"/, 'CTA 需同时声明 target 与 rel')
  assert.equal(/\bonClick\b|\bonMouseDown\b|\bfetch\s*\(|\bapi\s*\(|\bwindow\.open\b|\bdispatchEvent\b/.test(block), false, 'Star 块不得触发网络/插件 Remote/脚本')
})

test('Star 样式：设计 token、窄宽度可换行、链接有 :focus-visible 可见焦点', () => {
  const css = readFileSync(join(ROOT, 'src/client/service-console.module.css'), 'utf8')
  const rule = (selector) => {
    const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    const match = new RegExp('(?:^|\\n)' + escaped + '\\s*\\{([^}]*)\\}').exec(css)
    assert.ok(match, '缺少样式规则 ' + selector)
    return match[1]
  }
  const section = rule('.starSection')
  assert.match(section, /var\(--dsw-alias-border-l3/, '.starSection 边框走设计 token')
  assert.match(section, /var\(--dsw-alias-bg-layer-1/, '.starSection 背景走设计 token')
  assert.match(section, /--dsh-sc-link:\s*color-mix\(in srgb, var\(--dsw-alias-state-business-primary/, '链接蓝走现有 AA 自适应混色 token')

  const row = rule('.starRow')
  assert.match(row, /flex-wrap:\s*wrap/, '窄宽度时提示与 CTA 可换行')
  const link = rule('.starLink')
  assert.match(link, /color:\s*var\(--dsh-sc-link/, '链接颜色使用自适应 AA 链接 token')
  assert.doesNotMatch(link, /white-space:\s*nowrap/, '链接不得强制不换行（窄宽度会横向溢出）')
  assert.match(link, /overflow-wrap:\s*anywhere/, '长文案可在任意位置折行')

  const focus = rule('.starLink:focus-visible')
  assert.match(focus, /outline:\s*2px solid var\(--dsw-alias-state-business-primary/, '键盘聚焦需 2px 可见轮廓')
  assert.match(focus, /outline-offset:/, '聚焦轮廓需留偏移，避免贴住文字')
})

test('构建产物 lib/client.js 内联了 Star 样式与 CTA（tracked 产物与源码一致）', () => {
  const bundle = readFileSync(join(ROOT, 'lib/client.js'), 'utf8')
  assert.match(bundle, /_starSection\{[^}]*border:1px solid var\(--dsw-alias-border-l3/, '构建 CSS 应含 .starSection token 样式')
  assert.match(bundle, /_starRow\{[^}]*flex-wrap:wrap/, '构建 CSS 应含可换行的 .starRow')
  assert.match(bundle, /_starLink:focus-visible\{[^}]*outline:2px solid var\(--dsw-alias-state-business-primary/, '构建 CSS 应含 .starLink:focus-visible')
  assert.ok(bundle.includes(REPO_URL), '构建产物应含本仓库 Star 链接')
  assert.ok(bundle.includes('star.ask') && bundle.includes('star.cta'), '构建产物应引用 star.ask / star.cta 词典键')
})
