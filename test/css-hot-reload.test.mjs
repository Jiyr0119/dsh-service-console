// CSS 注入热更新回归（0.16.3）
//
// 根因：tsdown 的 `dsh-css-modules-inline` 只在
//   document.querySelector('style[data-plugin-css=...]') === null
// 时创建并写入 `<style>`。同级插件热更新后旧 `<style>` 仍在文档里，新 bundle 的注入
// 片段判定「已存在」直接跳过，CSS 改动要整页刷新才生效。类名 `[hash]_[local]` 由
// 文件名派生（稳定），所以现象是「旧样式滞留」而非丢样式。
//
// 修复后注入语义：标签存在 → 仅在 textContent 不同时原地替换（保留节点与 dataset）；
// 不存在 → 创建并 append（保留 `data-plugin` / `data-plugin-css` / tagId）。
//
// 本文件覆盖：
//   1. 直接调用 tsdown.config.ts 里 `dsh-css-modules-inline` 的 `load()` 并执行其返回
//      代码（build 插件级回归；修复前先红、修复后转绿）。
//   2. 对真实构建产物 lib/client.js 做静态断言：不得再以 `querySelector(...) === null`
//      包裹 textContent 写入。
//   3. 在带旧 `<style>` 的假 document 里执行真实 lib/client.js 的 factory，断言两个
//      CSS 模块的旧标签都被原地更新、标签唯一、dataset/tagId 保留；缺失时创建；
//      内容相同不重复写。
//
// 运行：npm run build && node --test test/css-hot-reload.test.mjs

import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const PKG = '@jiyr0119/dsh-service-console'
const CSS_FILES = ['service-console.module.css', 'service-list-card.module.css']

// ---------- 假 document：只实现注入片段用到的 DOM 面 ----------
// 记录 textContent 写入次数，用来断言「内容不同才写」。
function createFakeDocument() {
  const styles = []
  const state = { writes: 0 }
  const head = {
    children: styles,
    appendChild(el) {
      styles.push(el)
      return el
    },
  }
  const doc = {
    head,
    createElement(tagName) {
      assert.equal(tagName, 'style', '注入只应创建 <style>')
      return {
        dataset: {},
        _text: '',
        get textContent() {
          return this._text
        },
        set textContent(value) {
          state.writes += 1
          this._text = value
        },
      }
    },
    querySelector(selector) {
      const m = /^style\[data-plugin-css="([^"]*)"\]$/.exec(selector)
      assert.ok(m, '意外的选择器：' + selector)
      return styles.find((el) => el.dataset.pluginCss === m[1]) ?? null
    },
  }
  return { doc, styles, state }
}

/** 预置一个旧 bundle 注入的旧 `<style>`（带旧 CSS 与 dataset），计入 styles 但不计写入。 */
function seedOldTag(doc, state, tagId, css = '/* stale css from previous bundle */') {
  const tag = doc.createElement('style')
  tag.dataset.plugin = PKG
  tag.dataset.pluginCss = tagId
  tag._text = css
  doc.head.appendChild(tag)
  state.writes = 0
  return tag
}

// ---------- 1. build 插件 load() 级回归 ----------
const { default: configs } = await import('../tsdown.config.ts')
const clientConfig = configs.find((c) => c.name === `${PKG}/client`)
assert.ok(clientConfig, 'tsdown 配置应包含 client 构建')
const cssPlugin = clientConfig.plugins.find((p) => p.name === 'dsh-css-modules-inline')
assert.ok(cssPlugin, 'tsdown client 配置应包含 dsh-css-modules-inline 插件')

async function loadInjectionCode(file) {
  const virtualId = cssPlugin.resolveId('./' + file, join(ROOT, 'src/client/index.tsx'))
  assert.ok(virtualId, 'resolveId 应返回虚拟模块 id：' + file)
  const code = await cssPlugin.load.call({ addWatchFile() {} }, virtualId)
  assert.equal(typeof code, 'string', 'load() 应返回注入代码')
  return code
}

/** 从注入代码里取出本次构建的 CSS 字符串（`const css = <JSON>;`）。 */
function cssLiteral(code) {
  const m = /^const css = (.*);$/m.exec(code)
  assert.ok(m, '注入代码应含 `const css = <json>;`')
  return JSON.parse(m[1])
}

/** 执行 load() 返回的模块代码：把 `export default` 换成 `return`，document 作为参数注入。 */
function runInjection(code, doc) {
  const body = code.replace(/^export default /m, 'return ')
  return new Function('document', body)(doc)
}

for (const file of CSS_FILES) {
  const tagId = `${PKG}/${file}`

  test(`build 插件 load()（${file}）：已有旧 <style> 时原地替换 textContent，标签唯一`, async () => {
    const code = await loadInjectionCode(file)
    const expectedCss = cssLiteral(code)
    const { doc, styles, state } = createFakeDocument()
    const old = seedOldTag(doc, state, tagId)

    const classMap = runInjection(code, doc)

    assert.equal(typeof classMap, 'object', '仍应导出 classMap')
    assert.equal(styles.length, 1, '旧标签已存在时不得再 append 第二个 <style>')
    assert.equal(styles[0], old, '应原地替换旧节点而不是新建')
    assert.equal(old.textContent, expectedCss, 'textContent 必须更新为本次构建的 CSS')
    assert.notEqual(old.textContent, '/* stale css from previous bundle */')
    assert.equal(old.dataset.plugin, PKG, '保留 data-plugin')
    assert.equal(old.dataset.pluginCss, tagId, '保留 data-plugin-css/tagId')
    assert.equal(styles.filter((el) => el.dataset.pluginCss === tagId).length, 1, '同一 tagId 标签唯一')
    assert.equal(state.writes, 1, '内容不同 → 恰好写入一次')
  })

  test(`build 插件 load()（${file}）：内容相同时不重写 textContent`, async () => {
    const code = await loadInjectionCode(file)
    const expectedCss = cssLiteral(code)
    const { doc, styles, state } = createFakeDocument()
    const old = seedOldTag(doc, state, tagId, expectedCss)

    runInjection(code, doc)

    assert.equal(styles.length, 1, '不得新增标签')
    assert.equal(old.textContent, expectedCss)
    assert.equal(state.writes, 0, '内容相同 → 不写 textContent')
  })

  test(`build 插件 load()（${file}）：无 <style> 时创建并 append，保留 dataset/tagId`, async () => {
    const code = await loadInjectionCode(file)
    const expectedCss = cssLiteral(code)
    const { doc, styles, state } = createFakeDocument()

    runInjection(code, doc)

    assert.equal(styles.length, 1, '缺失时应创建一个 <style>')
    const tag = styles[0]
    assert.equal(tag.textContent, expectedCss)
    assert.equal(tag.dataset.plugin, PKG)
    assert.equal(tag.dataset.pluginCss, tagId)
    assert.equal(state.writes, 1)
  })
}

test('build 插件 load()：document 不存在时注入安全跳过（SSR/Node 不炸）', async () => {
  for (const file of CSS_FILES) {
    const code = await loadInjectionCode(file)
    assert.doesNotThrow(() => runInjection(code, undefined), 'document undefined 时不应抛错：' + file)
  }
})

// ---------- 2. 构建产物静态断言 ----------
const bundle = readFileSync(join(ROOT, 'lib/client.js'), 'utf8')

test('静态断言：产物不再以 querySelector(...) === null 包裹 textContent 写入', () => {
  // 旧守卫：if (typeof document !== "undefined" && document.querySelector("style[data-plugin-css=" + ... + "]") === null) { ... tag.textContent = css; ... }
  const oldGuard = /document\.querySelector\([^\n]*data-plugin-css[^\n]*\)\s*===\s*null/.exec(bundle)
  assert.equal(oldGuard, null, oldGuard ? '旧守卫 querySelector(...) === null 仍在产物中：' + oldGuard[0].slice(0, 160) : '')
  const guardedWrite = /if \([^\n]*querySelector[^\n]*===\s*null[^\n]*\)\s*\{[^}]*textContent\s*=\s*css/s.exec(bundle)
  assert.equal(
    guardedWrite,
    null,
    guardedWrite ? 'textContent 写入仍被「标签不存在」守卫包裹：' + guardedWrite[0].slice(0, 160) : '',
  )
  // 新语义：两个 CSS 模块都必须有「内容不同才替换」的写入分支。
  assert.equal(
    (bundle.match(/textContent !== /g) ?? []).length,
    2,
    '两个 CSS 模块各应有一处内容差异判断',
  )
  for (const file of CSS_FILES) {
    assert.ok(bundle.includes(`${PKG}/${file}`), '产物应保留 tagId：' + file)
  }
})

// ---------- 3. 真实构建产物 factory 行为回归 ----------
const require = createRequire(join(ROOT, 'lib/client.js'))

test('真实构建产物：旧 <style> 文档上执行 factory 原地更新、标签唯一，重复热更新不重复写', async () => {
  const windowStub = {
    __ModuleLoader__: { load() {} },
    addEventListener() {},
    removeEventListener() {},
  }
  globalThis.window = windowStub
  let registration
  windowStub.__ModuleLoader__.load = (r) => {
    registration = r
  }
  await import(pathToFileURL(join(ROOT, 'lib/client.js')).href + '?css-hot-reload=' + Date.now())
  assert.ok(registration, 'client bundle 应通过 __ModuleLoader__.load 注册')

  // 空文档先跑一遍，取得本次构建里两个 CSS 模块应写入的真实 CSS。
  const clean = createFakeDocument()
  globalThis.document = clean.doc
  const plugin = registration.factory((spec) => require(spec))
  assert.equal(typeof plugin.apply, 'function', 'factory 应返回带 apply 的插件')
  assert.equal(clean.styles.length, CSS_FILES.length, '空文档应各创建一个 <style>')
  const expected = new Map(clean.styles.map((tag) => [tag.dataset.pluginCss, tag.textContent]))
  for (const file of CSS_FILES) {
    const tagId = `${PKG}/${file}`
    assert.ok(expected.has(tagId), '空文档应注入 ' + tagId)
    assert.ok((expected.get(tagId) ?? '').length > 100, '注入 CSS 不应为空：' + file)
  }
  for (const tag of clean.styles) {
    assert.equal(tag.dataset.plugin, PKG)
  }

  // 模拟热更新前页面上残留的旧 <style> 标签：两个 CSS 模块各一枚。
  const oldDoc = createFakeDocument()
  const seeded = new Map(
    CSS_FILES.map((file) => {
      const tagId = `${PKG}/${file}`
      return [tagId, seedOldTag(oldDoc.doc, oldDoc.state, tagId)]
    }),
  )
  globalThis.document = oldDoc.doc
  const plugin2 = registration.factory((spec) => require(spec))
  assert.equal(typeof plugin2.apply, 'function')

  assert.equal(oldDoc.styles.length, CSS_FILES.length, '不得追加重复 <style> 标签')
  assert.equal(oldDoc.state.writes, CSS_FILES.length, '两个旧标签各更新一次')
  for (const file of CSS_FILES) {
    const tagId = `${PKG}/${file}`
    const tag = oldDoc.styles.find((el) => el.dataset.pluginCss === tagId)
    assert.ok(tag, '应保留 ' + tagId)
    assert.equal(tag, seeded.get(tagId), '应原地复用旧节点')
    assert.equal(tag.textContent, expected.get(tagId), 'textContent 必须更新为本次构建 CSS：' + file)
    assert.equal(tag.dataset.plugin, PKG, '保留 data-plugin')
    assert.equal(tag.dataset.pluginCss, tagId, '保留 data-plugin-css/tagId')
    assert.equal(
      oldDoc.styles.filter((el) => el.dataset.pluginCss === tagId).length,
      1,
      '同一 tagId 标签唯一：' + file,
    )
  }

  // 同一页面再次热更新（CSS 内容未变）：不重复写 textContent、不新增标签。
  oldDoc.state.writes = 0
  registration.factory((spec) => require(spec))
  assert.equal(oldDoc.state.writes, 0, '内容相同 → 热更新不重复写 textContent')
  assert.equal(oldDoc.styles.length, CSS_FILES.length, '标签数保持唯一')
})
