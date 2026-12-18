#!/usr/bin/env node
/**
 * M15 · GUI 自动烟测（发布门禁）
 *
 * 为什么需要它：0.9.0 之前所有 UI 结论都靠手验，而 v0.8.0 的两个静默 bug
 * （台账读错字段、「重启」按钮从未出现）正是「测试只用自己的假对象自证」的盲区。
 * 本脚本跑真实链路：真实 DSH CLI → 隔离的临时 home + web profile → 真实浏览器 → 真实插件。
 *
 * 覆盖：
 *   1. 插件在 web profile 上激活（无 "did not activate"）+ 台账 projection 注册
 *   2. 会话建立后右侧栏可展开，Start 页列出本插件的卡片
 *   3. 点击 Start 卡片 → 右侧栏 tab 打开（tab 内容体可见）
 *   4. 扫描走真实 Host 路由并结束（done/error/timeout 有明确结论）+ 服务行渲染
 *   5. title seat 渲染标签芯片（`data-dsh-sc-title`）
 *   6. 公开集成点 `dsh-service-console:toggle|close`（侧栏拥有开合，插件只转发意图）
 *   7. 页面无 console error / 未捕获异常
 *
 * 用法：
 *   npm run smoke:gui                 # 无头跑一遍，结束清理临时 home
 *   npm run smoke:gui -- --headed     # 有头调试
 *   npm run smoke:gui -- --keep       # 保留 home 与截图（排查用）
 *   npm run smoke:gui -- --explore    # 只输出可定位的选择器
 *
 * 环境变量：DSH_BIN（默认 dsh）、DSH_SC_SMOKE_PROFILE（默认 dsh-sc-gui-smoke）
 */
import { spawn, spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'

const HERE = dirname(fileURLToPath(import.meta.url))
const REPO = resolve(HERE, '..')
const PROFILE = process.env.DSH_SC_SMOKE_PROFILE || 'dsh-sc-gui-smoke'
// 隔离的 DSH home：会话/配置/插件都不落进用户的 ~/.dsh（避免污染真实会话列表）
const HOME_DIR = process.env.DSH_SC_SMOKE_HOME || join(tmpdir(), 'dsh-sc-gui-smoke-home')
const PROFILE_DIR = join(HOME_DIR, 'profiles', PROFILE)
const ARTIFACTS = join(REPO, 'test-artifacts', 'gui-smoke')
// 视觉样例：用一份贴近真机的多归属快照渲染面板（不参与门禁，只为人工/回归看图）
const VISUAL = join(REPO, 'test-artifacts', 'visual')
const DSH = process.env.DSH_BIN || 'dsh'
const CHILD_ENV = { ...process.env, DSH_HOME: HOME_DIR, DSH_SC_DEBUG: '1' }
const KEEP = process.argv.includes('--keep')
const HEADED = process.argv.includes('--headed')
const EXPLORE = process.argv.includes('--explore')

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const results = []
const pass = (name, detail) => { results.push({ name, ok: true }); console.log(`  \u2713 ${name}${detail ? ' — ' + detail : ''}`) }
const fail = (name, error) => { results.push({ name, ok: false, error: String(error) }); console.error(`  \u2717 ${name} — ${String(error)}`) }
const skip = (name, why) => console.log(`  \u25cb ${name}：SKIP（${why}）`)
function assert(cond, message) { if (!cond) throw new Error(message) }

/**
 * 取消扫描路由拦截并做一次真实扫描，**等待它真正结束**再返回。
 * 否则上一步的真实请求可能在本步注入 fixture 之后才返回，把刚渲染的 fixture 覆盖掉（视觉/确认断言会抖动）。
 */
async function restoreRealScan(page) {
  await page.unroute('**/dsh-sc/api/services/scan').catch(() => {})
  await page.locator('[data-dsh-sc="panel"] button[aria-label="重新扫描"]').first().click().catch(() => {})
  await page.waitForFunction(
    () => {
      const phase = document.querySelector('[data-dsh-sc="panel"]')?.getAttribute('data-dsh-sc-phase')
      return phase === 'done' || phase === 'error' || phase === 'timeout'
    },
    null,
    { timeout: 20_000 },
  ).catch(() => {})
  await page.waitForTimeout(150)
}

/** AA 对比度审计：对面板内所有可见文本节点按实际计算色值/背景合成求对比度（11px 信息文本需 ≥4.5:1） */
async function contrastAudit(page) {
  return page.evaluate(() => {
    const parse = (str) => {
      const m = /rgba?\(([^)]+)\)/.exec(str)
      if (m === null) return null
      const p = m[1].split(/[,\s/]+/).map(Number)
      return { r: p[0], g: p[1], b: p[2], a: p[3] === undefined ? 1 : p[3] }
    }
    const lum = (c) => {
      const f = (v) => { const s = v / 255; return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4 }
      return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b)
    }
    const ratio = (a, b) => {
      const l1 = lum(a), l2 = lum(b)
      return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05)
    }
    const bgOf = (el) => {
      const layers = []
      let e = el
      while (e !== null) {
        const cs = getComputedStyle(e)
        const c = parse(cs.backgroundColor)
        if (c !== null && c.a > 0) {
          layers.push(c)
          if (c.a >= 1) break
        }
        e = e.parentElement
      }
      // 以面板主题实际底色（缺省白）合成
      let out = { r: 255, g: 255, b: 255 }
      for (let i = layers.length - 1; i >= 0; i -= 1) {
        const c = layers[i]
        out = { r: c.r * c.a + out.r * (1 - c.a), g: c.g * c.a + out.g * (1 - c.a), b: c.b * c.a + out.b * (1 - c.a) }
      }
      return out
    }
    const panel = document.querySelector('[data-dsh-sc="panel"]')
    if (panel === null) return { error: 'panel not found' }
    const failures = []
    let checked = 0
    for (const el of panel.querySelectorAll('*')) {
      const text = [...el.childNodes].filter((n) => n.nodeType === Node.TEXT_NODE).map((n) => (n.textContent ?? '').trim()).join(' ').trim()
      if (text === '') continue
      if (el.closest('[aria-hidden="true"]') !== null) continue
      const rect = el.getBoundingClientRect()
      if (rect.width <= 1 || rect.height <= 1) continue
      const cs = getComputedStyle(el)
      if (cs.visibility === 'hidden' || cs.display === 'none') continue
      const fg = parse(cs.color)
      if (fg === null) continue
      const bg = bgOf(el)
      const fgMixed = { r: fg.r * fg.a + bg.r * (1 - fg.a), g: fg.g * fg.a + bg.g * (1 - fg.a), b: fg.b * fg.a + bg.b * (1 - fg.a) }
      const size = parseFloat(cs.fontSize)
      const bold = parseInt(cs.fontWeight, 10) >= 700
      const need = (size >= 24 || (bold && size >= 18.66)) ? 3 : 4.5
      const r = ratio(fgMixed, bg)
      checked += 1
      if (r < need) failures.push({ text: text.slice(0, 40), size, ratio: Number(r.toFixed(2)), need, color: cs.color })
    }
    const bg = bgOf(panel)
    const theme = (bg.r + bg.g + bg.b) / 3 > 128 ? 'light' : 'dark'
    return { checked, theme, failures }
  })
}

/** 只允许删临时 home 下的专用 profile，避免误删用户数据 */
function assertSafeHome() {
  assert(resolve(PROFILE_DIR) === resolve(join(HOME_DIR, 'profiles', PROFILE)), `unexpected profile dir ${PROFILE_DIR}`)
  assert(PROFILE.startsWith('dsh-sc-gui-smoke'), `unexpected profile name ${PROFILE}`)
  const tempRoot = resolve(tmpdir())
  const inTemp = resolve(HOME_DIR).startsWith(tempRoot) || resolve(HOME_DIR).startsWith('/tmp/') || resolve(HOME_DIR).startsWith('/private/tmp/')
  assert(inTemp, `refusing to delete non-temp home ${HOME_DIR}`)
}

/**
 * 关掉首屏引导/选择器模态：Esc 优先，带「继续/Continue」的预览版说明直接确认，
 * 残留的遮罩再点掉。预览版说明出现得比首屏 Continue 晚，必须在每次交互前再清一遍。
 */
async function dismissModals(page) {
  for (let i = 0; i < 6; i += 1) {
    const state = await page.evaluate(() => ({
      inert: document.querySelectorAll('[inert]').length,
      mask: document.querySelectorAll('div[role="presentation"] > div[aria-hidden="true"]').length,
    }))
    if (state.inert === 0 && state.mask === 0) return
    const proceed = page.getByRole('button', { name: /^(继续|Continue)$/ }).first()
    if (await proceed.count()) {
      await proceed.click().catch(() => {})
      await page.waitForTimeout(300)
      continue
    }
    await page.keyboard.press('Escape').catch(() => {})
    await page.waitForTimeout(300)
    const mask = page.locator('div[role="presentation"] > div[aria-hidden="true"]').first()
    if (await mask.count()) await mask.click({ force: true }).catch(() => {})
    await page.waitForTimeout(300)
  }
}

function killGroup(child) {
  if (child?.pid === undefined) return
  try { process.kill(-child.pid, 'SIGKILL') } catch {
    try { child.kill('SIGKILL') } catch { /* 已退出 */ }
  }
}

/** 用 web 模板创建临时 profile：--from-default-profile 会顺带启动 app，等清单落盘后杀掉 */
function createProfile() {
  if (existsSync(PROFILE_DIR)) {
    assertSafeHome()
    rmSync(PROFILE_DIR, { recursive: true, force: true })
  }
  const child = spawn(DSH, ['--profile', PROFILE, '--from-default-profile', 'web'], {
    detached: true,
    stdio: 'ignore',
    env: CHILD_ENV,
  })
  try {
    const deadline = Date.now() + 90_000
    while (Date.now() < deadline) {
      if (existsSync(join(PROFILE_DIR, 'package.json'))) return
      spawnSync('sleep', ['0.5'])
    }
    throw new Error('profile creation timed out (90s)')
  } finally {
    killGroup(child)
  }
}

/**
 * 装**打包产物**而不是 link 目录：link 会跳过 peer 解析（pnpm 明确警告
 * "linked dependency will not resolve the peer dependencies"），而插件唯一的
 * 运行时 `@deepseek-ai` import 正是 peer（dsh-tools）。打 tarball 安装既解决
 * peers，又验证了用户真正装到的东西。
 */
function installPlugin() {
  const tarballDir = join(HOME_DIR, 'tarball')
  mkdirSync(tarballDir, { recursive: true })
  const pack = spawnSync('npm', ['pack', '--pack-destination', tarballDir, '--silent'], {
    cwd: REPO,
    env: CHILD_ENV,
    encoding: 'utf8',
  })
  assert(pack.status === 0, `npm pack failed: ${pack.stderr || ''}`)
  const lines = (pack.stdout || '').trim().split('\n')
  const tarball = join(tarballDir, lines[lines.length - 1])
  assert(existsSync(tarball), `packed tarball missing: ${tarball}`)
  const r = spawnSync(DSH, ['plugin', '--profile', PROFILE, 'add', '-w', tarball], { stdio: 'inherit', env: CHILD_ENV })
  assert(r.status === 0, `dsh plugin add failed with exit ${String(r.status)}`)
}

async function bootServer() {
  const child = spawn(DSH, ['--profile', PROFILE, '--no-open'], {
    detached: true,
    stdio: ['ignore', 'pipe', 'pipe'],
    env: CHILD_ENV,
  })
  let out = ''
  child.stdout.on('data', (d) => { out += String(d) })
  child.stderr.on('data', (d) => { out += String(d) })
  const deadline = Date.now() + 120_000
  while (Date.now() < deadline) {
    const m = out.match(/dsh web: (http:\/\/\S+)/)
    if (m) return { child, url: m[1], log: () => out }
    await sleep(500)
  }
  killGroup(child)
  throw new Error('web server did not report a URL in 120s:\n' + out.slice(-2000))
}

async function main() {
  mkdirSync(ARTIFACTS, { recursive: true })
  console.log(`[gui-smoke] home=${HOME_DIR}\n[gui-smoke] profile=${PROFILE}\n[gui-smoke] repo=${REPO}`)

  console.log('[gui-smoke] 1/4 创建临时 web profile')
  createProfile()
  console.log('[gui-smoke] 2/4 打包并安装插件')
  installPlugin()
  console.log('[gui-smoke] 3/4 启动 web 服务')
  const { child: server, url, log } = await bootServer()
  console.log(`[gui-smoke]     ${url.replace(/token=[^&]+/, 'token=***')}`)

  let browser
  try {
    console.log('[gui-smoke] 4/4 浏览器验证')
    browser = await chromium.launch({ headless: !HEADED })
    // zh-CN：GUI 门禁同时验证插件 i18n（词典注册 + 标题/面板中文化）
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, locale: 'zh-CN' })
    const consoleErrors = []
    page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text()) })
    page.on('pageerror', (e) => consoleErrors.push('pageerror: ' + e.message))

    await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 90_000 })
    await page.waitForTimeout(5000)
    // 首屏可能有引导 dialog / 工作区选择器（页面 inert 且遮罩拦截点击）：先清理干净
    const continueBtn = page.getByRole('button', { name: /^Continue$|^继续$/ }).first()
    if (await continueBtn.count()) await continueBtn.click().catch(() => {})
    await page.waitForTimeout(800)
    await dismissModals(page)
    await page.screenshot({ path: join(ARTIFACTS, 'page.png') })

    const probe = await page.evaluate(() => ({
      title: document.title,
      entry: Boolean(document.querySelector('[data-dsh-sc="entry"]')),
      headerUtilities: Boolean(document.querySelector('[data-slot="conversation.session.header.utilities"]')),
      slots: [...document.querySelectorAll('[data-slot]')].map((e) => e.getAttribute('data-slot')),
    }))
    if (EXPLORE) {
      console.log('\n[gui-smoke] 探针输出:\n' + JSON.stringify(probe, null, 2))
      // 探针：尝试新建会话后看 DOM 变化
      const ns = page.locator('button[aria-label="New session"]').first()
      console.log('[gui-smoke] New session count=' + (await page.locator('button[aria-label="New session"]').count()))
      await ns.click({ timeout: 15000 }).catch((e) => console.log('[gui-smoke] 点击失败: ' + e.message.slice(0, 150)))
      await page.waitForTimeout(6000)
      // 探针 2：在 composer 里发一条消息（提交即建会话）
      const composer = page.locator('[data-composer-card] textarea, [data-composer-card] [contenteditable="true"]').first()
      console.log('[gui-smoke] composer count=' + (await page.locator('[data-composer-card] textarea, [data-composer-card] [contenteditable="true"]').count()))
      if (await composer.count()) {
        await composer.click({ timeout: 10000 }).catch(() => {})
        await page.keyboard.type('hello', { delay: 20 }).catch(() => {})
        await page.keyboard.press('Enter').catch(() => {})
        await page.waitForTimeout(8000)
        const st = await page.evaluate(() => ({
          url: location.href,
          utilities: Boolean(document.querySelector('[data-slot="conversation.session.header.utilities"]')),
          entry: Boolean(document.querySelector('[data-dsh-sc="entry"]')),
          dialogs: [...document.querySelectorAll('[role="dialog"]')].map((d) => (d.getAttribute('aria-label') || '').slice(0, 40)),
          text: document.body.innerText.slice(0, 160),
        }))
        console.log('[gui-smoke] 提交后:\n' + JSON.stringify(st, null, 2))
        await page.screenshot({ path: join(ARTIFACTS, 'explore-submit.png') })
      }
      const after = await page.evaluate(() => ({
        inert: document.querySelectorAll('[inert]').length,
        dialogs: [...document.querySelectorAll('[role="dialog"]')].map((d) => (d.getAttribute('aria-label') || '').slice(0, 40)),
        slots: [...document.querySelectorAll('[data-slot]')].map((e) => e.getAttribute('data-slot')).filter((k) => k && (k.includes('header') || k.includes('overlay') || k.includes('right'))),
        body: document.body.innerText.slice(0, 200),
      }))
      console.log('[gui-smoke] 新建会话后:\n' + JSON.stringify(after, null, 2))
      await page.screenshot({ path: join(ARTIFACTS, 'explore-session.png') })
      return
    }

    // 1) 插件激活：无激活告警 + M10 台账 projection 真的注册上了（不是静默降级）
    try {
      const activationLines = log().split('\n')
      const activationIndex = activationLines.findIndex((line) => /did not activate/.test(line))
      if (activationIndex >= 0) {
        // 激活告警覆盖整份 profile（含默认 profile 自带的官方插件）。本机安装的
        // dsh-cua-macos 缺签名 helper（与插件无关），只允许这一类已知环境告警；
        // 其余任何条目未激活（尤其本插件）仍然失败。
        const failedEntries = activationLines
          .slice(activationIndex + 1)
          .filter((line) => /^\S+ \([^)]+\): Error:/.test(line))
        const onlyKnownCua = failedEntries.length > 0
          && failedEntries.every((line) => /\(@deepseek-ai\/dsh-cua-macos\)/.test(line))
        if (!onlyKnownCua) {
          writeFileSync(join(ARTIFACTS, 'activation-log.txt'), activationLines.join('\n'))
          const context = activationLines
            .slice(Math.max(0, activationIndex - 12), activationIndex + 12)
            .join('\n')
          assert(false, 'composition entry did not activate:\n' + context)
        }
        console.log(`  \u25cb 已知环境告警（不计入门禁）：cua-macos 缺少签名 helper（${failedEntries.length} 条，与本插件无关）`)
      }
      assert(!/ledger projection unavailable/.test(log()), 'ledger projection failed to register')
      assert(/ledger projection registered/.test(log()), 'ledger projection did not register (silent fallback)')
      // 模型工具也必须真的进了 rc.1 的 tools 注册表：注册失败在插件里只是
      // 告警（热更新双装载幂等），不写死这条断言就会静默失去 service_list。
      assert(/service_list registered: true/.test(log()), 'service_list did not register into the tool registry')
      pass('插件激活 + 台账 projection + service_list 注册')
    } catch (e) { fail('插件激活 + 台账 projection 注册', e.message) }

    // 2) 新建会话（侧栏与插件面板都是 session 作用域，launcher 首屏不渲染）
    const body = page.locator('[data-dsh-sc="panel"]')
    try {
      if (!probe.headerUtilities) {
        // launcher 的「New Session」按钮在引导态下不可靠；提交一条 composer 消息
        // 是产品里最确定建会话的路径（隔离 home 无模型凭据，turn 失败无妨——
        // 本门禁断言的是会话/侧栏/插件，不是模型）。
        const composer = page
          .locator('[data-composer-card] textarea, [data-composer-card] [contenteditable="true"]')
          .first()
        assert((await composer.count()) > 0, 'launcher composer not found')
        // 晚到的「预览版说明」会让 composer 处于 inert：交互前再清一次
        await dismissModals(page)
        await composer.click({ timeout: 20_000 })
        await page.keyboard.type('service console smoke', { delay: 10 })
        await page.keyboard.press('Enter')
        await page.waitForTimeout(6000)
        await dismissModals(page)
      }
      await page.waitForSelector('[data-sidebar-right-expand]', { timeout: 30_000 })
      pass('新建会话后右侧栏可展开')
    } catch (e) {
      await page.screenshot({ path: join(ARTIFACTS, 'no-session.png') })
      fail('新建会话后右侧栏可展开', e.message)
      throw e
    }

    // 3) 侧栏 Start 卡片 → 打开控制台 tab（0.12.0 移除了头部常驻入口）
    try {
      await page.locator('[data-sidebar-right-expand]').first().click()
      await page.waitForTimeout(2500)
      // rc.5 的 guide 卡片按钮带 data-sidebar-right-guide-entry="<kind>" 稳定标记
      const card = page.locator('[data-sidebar-right-guide-entry="service-console"]').first()
      await card.waitFor({ state: 'visible', timeout: 15_000 })
      await card.click()
      await body.waitFor({ state: 'visible', timeout: 20_000 })
      pass('侧栏 Start 卡片打开控制台 tab')
    } catch (e) {
      await page.screenshot({ path: join(ARTIFACTS, 'no-tab.png') })
      fail('侧栏 Start 卡片打开控制台 tab', e.message)
      throw e
    }

    // 4) 扫描结束（真实 Host 路由 /dsh-sc/api/services/scan）
    try {
      await page.waitForFunction(
        () => {
          const phase = document.querySelector('[data-dsh-sc="panel"]')?.getAttribute('data-dsh-sc-phase')
          return phase === 'done' || phase === 'error' || phase === 'timeout'
        },
        { timeout: 30_000 },
      )
      const phase = await body.getAttribute('data-dsh-sc-phase')
      assert(phase === 'done', `scan phase=${String(phase)}`)
      const rows = page.locator('[data-dsh-sc="row"]')
      const count = await rows.count()
      const ports = count > 0 ? await rows.first().getAttribute('data-dsh-sc-ports') : ''
      const ownership = count > 0 ? await rows.first().getAttribute('data-dsh-sc-ownership') : ''
      assert(count >= 1, `scan returned no service rows (the DSH web server itself listens)`)
      assert((ports ?? '') !== '', 'first row has no port attribute')
      pass('扫描完成（真实 /dsh-sc/api/services/scan）', `services=${count} · ${ports} · ${ownership}`)
      await page.screenshot({ path: join(ARTIFACTS, 'panel.png') })
    } catch (e) {
      await page.screenshot({ path: join(ARTIFACTS, 'scan-failed.png') })
      throw e
    }

    // 4b) M4：范围分段控件是平台 SegmentedControl（tablist 语义 + roving tabindex）
    try {
      const tablist = page.locator('[data-dsh-sc="panel"] [role="tablist"]').first()
      await tablist.waitFor({ state: 'visible', timeout: 10_000 })
      const tabs = await tablist.locator('[role="tab"]').count()
      const selected = await tablist.locator('[role="tab"][aria-selected="true"]').count()
      assert(tabs === 3, `expected 3 scope tabs, got ${tabs}`)
      assert(selected === 1, `expected exactly one selected scope tab, got ${selected}`)
      const panelRole = await page.locator('[data-dsh-sc="panel"] [role="tabpanel"]:not([hidden])').count()
      assert(panelRole === 1, `expected one visible tabpanel, got ${panelRole}`)
      // A1：活动 tab 的 aria-controls 必须指向可见面板；aria-labelledby 指向活动 tab；无空隐藏面板
      const activeTab = tablist.locator('[role="tab"][aria-selected="true"]').first()
      const activeTabId = await activeTab.getAttribute('id')
      const activeControls = await activeTab.getAttribute('aria-controls')
      const visiblePanel = page.locator('[data-dsh-sc="panel"] [role="tabpanel"]:not([hidden])').first()
      const visiblePanelId = await visiblePanel.getAttribute('id')
      const labelledBy = await visiblePanel.getAttribute('aria-labelledby')
      assert(activeControls === visiblePanelId, `active tab aria-controls=${String(activeControls)} must equal visible tabpanel id=${String(visiblePanelId)}`)
      assert(labelledBy === activeTabId, `tabpanel aria-labelledby=${String(labelledBy)} must reference active tab=${String(activeTabId)}`)
      const hiddenPanels = await page.locator('[data-dsh-sc="panel"] [role="tabpanel"][hidden]').count()
      assert(hiddenPanels === 0, `empty hidden tabpanels should be gone, got ${hiddenPanels}`)
      // A2：面板必须有 h2 标题层级
      const panelHeading = page.locator('[data-dsh-sc="panel"] h2').first()
      const headingText = (await panelHeading.textContent()) ?? ''
      assert(headingText.includes('服务控制台'), `panel h2 missing/localized: ${headingText}`)
      pass('范围分段控件具备 tablist/tabpanel 语义', `tabs=${tabs}`)
      pass('面板语义：aria-controls/labelledby 对齐 + h2 标题', `panel=${visiblePanelId}`)
    } catch (e) {
      await page.screenshot({ path: join(ARTIFACTS, 'a11y-failed.png') })
      fail('范围分段控件具备 tablist/tabpanel 语义', e.message)
      throw e
    }

    // 4b-1b) AA 对比度：面板内可见文本（含 11px 信息文本）实际计算色值 ≥ 4.5:1
    try {
      const audit = await contrastAudit(page)
      assert(audit !== null && !audit.error, 'contrast audit failed to run: ' + JSON.stringify(audit))
      assert(audit.checked >= 5, 'contrast audit found too few text nodes: ' + String(audit.checked))
      assert(audit.failures.length === 0, 'low contrast text: ' + JSON.stringify(audit.failures.slice(0, 6)))
      pass('面板文本对比度 AA（11px 信息文本 ≥4.5:1）', `theme=${audit.theme} checked=${audit.checked}`)
    } catch (e) {
      await page.screenshot({ path: join(ARTIFACTS, 'contrast-failed.png') }).catch(() => {})
      fail('面板文本对比度 AA', e.message)
    }

    // 4b-2) 大列表分页：300 条同组服务只渲染首屏一页，点「还有 N 项」再加载一页
    try {
      const bulk = Array.from({ length: 300 }, (_, i) => ({
        id: 'bulk_' + i,
        status: 'running',
        ownership: 'workspace-inferred',
        confidence: 'inferred',
        name: 'bulk-' + String(i).padStart(3, '0'),
        pid: 50000 + i,
        processGroupId: 50000 + i,
        parentPid: 1,
        commandSummary: 'node bulk.js --port ' + String(9000 + (i % 100)),
        cwd: '/tmp/bulk-' + i,
        startedAt: Date.now() - 60_000,
        listeners: [{ host: '127.0.0.1', port: 9000 + (i % 100), protocol: 'tcp', url: 'http://localhost:' + String(9000 + (i % 100)) }],
        restartable: false,
        protected: false,
        ownershipEvidence: ['cwd under workspace'],
        fingerprint: 'sha256:bulk' + i,
      }))
      await page.route('**/dsh-sc/api/services/scan', async (route) => {
        await route.fulfill({
          contentType: 'application/json',
          body: JSON.stringify({ ok: true, data: { scannedAt: Date.now(), count: bulk.length, services: bulk, partialWarnings: [], ledgerCount: 0 } }),
        })
      })
      await page.locator('[data-dsh-sc="panel"] button[aria-label="重新扫描"]').first().click()
      await page.waitForFunction(
        () => document.querySelectorAll('[data-dsh-sc="row"]').length === 40,
        null,
        { timeout: 15_000 },
      )
      const more = page.locator('[data-dsh-sc="group-more"]').first()
      await more.waitFor({ state: 'visible', timeout: 10_000 })
      await more.click()
      await page.waitForFunction(
        () => document.querySelectorAll('[data-dsh-sc="row"]').length === 80,
        null,
        { timeout: 10_000 },
      )
      pass('大列表分组分页（300 条：首屏 40 → 加载更多 80）')
    } catch (e) {
      await page.screenshot({ path: join(ARTIFACTS, 'bulk-failed.png') })
      fail('大列表分组分页', e.message)
    } finally {
      // 恢复真实扫描结果并等它结束，避免把注入快照/在途请求带进下一步
      await restoreRealScan(page)
    }

    // 4b-3) fail-closed：保护状态无法判定的行必须显式标记，且不提供停止/重启入口
    try {
      const now = Date.now()
      const services = [
        {
          id: 'fc-unknown', status: 'running', ownership: 'workspace-inferred', confidence: 'unknown',
          name: 'unverifiable-dev', pid: 52001, processGroupId: 52001, parentPid: 1,
          commandSummary: 'node dev.js', cwd: '/tmp/fc', startedAt: now - 60_000,
          listeners: [{ host: '127.0.0.1', port: 9201, protocol: 'tcp', url: 'http://localhost:9201' }],
          restartable: true, protected: true, protectionUnknown: true,
          ownershipEvidence: ['protection unknown: process detail scan timed out — lifecycle actions disabled (fail-closed)'],
          fingerprint: 'sha256:fc1',
        },
        {
          id: 'fc-normal', status: 'running', ownership: 'workspace-inferred', confidence: 'inferred',
          name: 'normal-dev', pid: 52002, processGroupId: 52002, parentPid: 1,
          commandSummary: 'node dev.js', cwd: '/tmp/fc', startedAt: now - 60_000,
          listeners: [{ host: '127.0.0.1', port: 9202, protocol: 'tcp', url: 'http://localhost:9202' }],
          restartable: false, protected: false,
          ownershipEvidence: ['cwd under workspace'], fingerprint: 'sha256:fc2',
        },
      ]
      await page.route('**/dsh-sc/api/services/scan', async (route) => {
        await route.fulfill({
          contentType: 'application/json',
          body: JSON.stringify({ ok: true, data: { scannedAt: Date.now(), count: services.length, services, partialWarnings: [], ledgerCount: 0 } }),
        })
      })
      await page.locator('[data-dsh-sc="panel"] button[aria-label="重新扫描"]').first().click()
      const badge = page.locator('[data-dsh-sc="protection-unknown"]').first()
      await badge.waitFor({ state: 'visible', timeout: 15_000 })
      const badgeText = (await badge.innerText()) ?? ''
      assert(badgeText.includes('无法判定'), `protection-unknown badge not localized: ${badgeText}`)
      const blockedRow = page.locator('[data-dsh-sc="row"]').filter({ has: badge }).first()
      const stopButtons = await blockedRow.getByRole('button', { name: /停止/ }).count()
      assert(stopButtons === 0, `fail-closed row must not offer stop, got ${stopButtons}`)
      pass('保护状态无法判定：显式标记且禁止操作', badgeText.trim().slice(0, 30))
    } catch (e) {
      await page.screenshot({ path: join(ARTIFACTS, 'protection-unknown-failed.png') })
      fail('保护状态无法判定：显式标记且禁止操作', e.message)
    } finally {
      await restoreRealScan(page)
    }

    // 4b-4) M3：二次确认框展示完整命令（重启与停止），取消后焦点回到触发按钮
    try {
      const now = Date.now()
      const restartCmd = 'node node_modules/.bin/vite --port 5173 --host 127.0.0.1 --mode development'
      const stopCmd = 'python3 -m http.server 8000'
      const confirmServices = [
        {
          id: 'confirm-restart', status: 'running', ownership: 'conversation-confirmed', confidence: 'confirmed',
          name: 'restart-me', pid: 53001, processGroupId: 53001, parentPid: 1, commandSummary: restartCmd,
          commandDigest: 'sha256:confirm-r', cwd: '/tmp/confirm', startedAt: now - 60_000,
          listeners: [{ host: '127.0.0.1', port: 5173, protocol: 'tcp', url: 'http://localhost:5173' }],
          restartable: true, protected: false, ownershipEvidence: [], fingerprint: 'sha256:cr',
        },
        {
          id: 'confirm-stop', status: 'running', ownership: 'conversation-confirmed', confidence: 'confirmed',
          name: 'stop-me', pid: 53002, processGroupId: 53002, parentPid: 1, commandSummary: stopCmd,
          commandDigest: 'sha256:confirm-s', cwd: '/tmp/confirm', startedAt: now - 60_000,
          listeners: [{ host: '127.0.0.1', port: 8000, protocol: 'tcp', url: 'http://localhost:8000' }],
          restartable: false, protected: false, ownershipEvidence: [], fingerprint: 'sha256:cs',
        },
      ]
      await page.route('**/dsh-sc/api/services/scan', async (route) => {
        await route.fulfill({
          contentType: 'application/json',
          body: JSON.stringify({ ok: true, data: { scannedAt: Date.now(), count: confirmServices.length, services: confirmServices, partialWarnings: [], ledgerCount: 2 } }),
        })
      })
      await page.locator('[data-dsh-sc="panel"] button[aria-label="重新扫描"]').first().click()
      const restartRow = page.locator('[data-dsh-sc="row"]').filter({ hasText: 'restart-me' }).first()
      await restartRow.waitFor({ state: 'visible', timeout: 15_000 })
      const restartBtn = restartRow.getByRole('button', { name: '重启 restart-me', exact: true })
      await restartBtn.click()
      const cmdNode = restartRow.locator('[data-dsh-sc="confirm-command"]')
      await cmdNode.waitFor({ state: 'visible', timeout: 5_000 })
      const shown = (await cmdNode.innerText()) ?? ''
      assert(shown.includes(restartCmd), `restart confirm must show full command, got: ${shown}`)
      const groupLabel = await restartRow.locator('[role="group"]').first().getAttribute('aria-label')
      assert((groupLabel ?? '').includes(restartCmd), '确认组 aria-label 应包含完整命令（读屏可核对）')
      const confirmAudit = await contrastAudit(page)
      assert(confirmAudit.failures.length === 0, '确认条/告警面低对比度文本: ' + JSON.stringify(confirmAudit.failures.slice(0, 6)))
      pass('确认条文本对比度 AA（含 11px 命令）', `theme=${confirmAudit.theme} checked=${confirmAudit.checked}`)
      await restartRow.getByRole('button', { name: '取消', exact: true }).click()
      await page.waitForTimeout(120)
      assert(await restartBtn.evaluate((el) => el === document.activeElement), '取消后焦点应回到触发按钮')

      const stopRow = page.locator('[data-dsh-sc="row"]').filter({ hasText: 'stop-me' }).first()
      await stopRow.getByRole('button', { name: '停止 stop-me', exact: true }).click()
      const stopCmdNode = stopRow.locator('[data-dsh-sc="confirm-command"]')
      await stopCmdNode.waitFor({ state: 'visible', timeout: 5_000 })
      assert(((await stopCmdNode.innerText()) ?? '').includes(stopCmd), '停止确认框同样展示完整命令')
      await stopRow.getByRole('button', { name: '取消', exact: true }).click()
      pass('确认框展示完整命令（重启 / 停止）', restartCmd.slice(0, 42) + '…')
    } catch (e) {
      await page.screenshot({ path: join(ARTIFACTS, 'confirm-command-failed.png') }).catch(() => {})
      fail('确认框展示完整命令（重启 / 停止）', e.message)
    } finally {
      await restoreRealScan(page)
    }

    // 4c) 视觉样例（不参与门禁）：注入五级归属的真实形状快照，截取列表 / 详情 / 确认 / 受保护组
    try {
      mkdirSync(VISUAL, { recursive: true })
      const now = Date.now()
      const fixtures = [
        { id: 'svc_vite', status: 'running', ownership: 'conversation-confirmed', confidence: 'confirmed', name: 'vite-dev', pid: 48213, processGroupId: 48200, parentPid: 48200, commandSummary: 'node node_modules/.bin/vite --port 5173', cwd: '/Users/jonathan/workspaceforme/dsh-service-console', startedAt: now - 420_000, listeners: [{ host: '127.0.0.1', port: 5173, protocol: 'tcp', url: 'http://localhost:5173' }], restartable: true, protected: false, ownershipEvidence: ['matched session launch ledger: npm run dev'], fingerprint: 'sha256:aaa' },
        { id: 'svc_api', status: 'running', ownership: 'workspace-inferred', confidence: 'inferred', name: 'api-server', pid: 4343, processGroupId: 4343, parentPid: 1201, commandSummary: 'node server.js', cwd: '/Users/jonathan/workspaceforme/acme/api', startedAt: now - 3_600_000, listeners: [{ host: '127.0.0.1', port: 3000, protocol: 'tcp', url: 'http://localhost:3000' }], restartable: false, protected: false, ownershipEvidence: ['cwd under workspace: /Users/jonathan/workspaceforme/acme'], fingerprint: 'sha256:bbb' },
        { id: 'svc_pg', status: 'running', ownership: 'other-local', confidence: 'inferred', name: 'postgres', pid: 37074, processGroupId: 37074, parentPid: 1, commandSummary: 'postgres -D /usr/local/var/postgresql@16', cwd: '/usr/local/var/postgresql@16', startedAt: now - 86_400_000, listeners: [{ host: '127.0.0.1', port: 5432, protocol: 'tcp', url: 'http://localhost:5432' }], restartable: false, protected: false, ownershipEvidence: ['local cwd not in workspace: /usr/local/var/postgresql@16'], fingerprint: 'sha256:ccc' },
        { id: 'svc_dsh', status: 'running', ownership: 'protected', confidence: 'unknown', name: 'DeepSeek Harness', pid: 49044, processGroupId: 49044, parentPid: 900, commandSummary: '/Applications/DeepSeek Harness.app/Contents/Resources/app.asar/…/dsh web', cwd: '/Users/jonathan/workspaceforme/dsh-service-console', startedAt: now - 7_200_000, listeners: [{ host: '127.0.0.1', port: 3080, protocol: 'tcp', url: null }], restartable: false, protected: true, ownershipEvidence: ['DSH Web console listens on :3080 (stopping it would disconnect this UI)'], fingerprint: 'sha256:ddd' },
        { id: 'svc_unknown', status: 'running', ownership: 'unknown', confidence: 'unknown', name: 'rapportd', pid: 662, processGroupId: 662, parentPid: 1, commandSummary: '/usr/libexec/rapportd', cwd: null, startedAt: now - 172_800_000, listeners: [{ host: '*', port: 9999, protocol: 'tcp', url: null }], restartable: false, protected: true, ownershipEvidence: ['system binary: /usr/libexec/rapportd'], fingerprint: 'sha256:eee' },
      ]
      await page.route('**/dsh-sc/api/services/scan', async (route) => {
        await route.fulfill({
          contentType: 'application/json',
          body: JSON.stringify({ ok: true, data: { scannedAt: Date.now(), count: fixtures.length, services: fixtures, partialWarnings: [], ledgerCount: 1 } }),
        })
      })
      await page.locator('[data-dsh-sc="panel"] button[aria-label="重新扫描"]').first().click()
      // 工作区范围：本次对话 + 工作区 + 折叠的受保护 = 3 行（other-local/unknown 只在「本机」出现）。
      // 必须等到**注入的 fixture**（vite-dev）出现再截图：真实扫描同样可能恰好 3 行，只等数量会截到旧列表。
      await page.waitForFunction(
        () => {
          const rows = [...document.querySelectorAll('[data-dsh-sc="row"]')]
          return rows.length === 3 && rows.some((row) => (row.textContent ?? '').includes('vite-dev'))
        },
        null,
        { timeout: 15_000 },
      )
      await page.waitForTimeout(400)
      await page.screenshot({ path: join(VISUAL, 'panel-fixture.png') })
      // README 用图：只截右侧栏（含 shell 的 tab 头），不带对话区的模型报错
      const panelBox = await page.locator('[data-dsh-sc="panel"]').boundingBox()
      if (panelBox !== null) {
        const top = Math.max(0, panelBox.y - 46)
        await page.screenshot({
          path: join(VISUAL, 'panel-crop.png'),
          clip: { x: panelBox.x, y: top, width: panelBox.width, height: Math.min(900 - top, panelBox.height + 46) },
        })
      }

      // 搜索无匹配：空状态的下一步（清空搜索）
      const search = page.locator('[data-dsh-sc="panel"] input[type="text"]').first()
      await search.fill('no-such-service')
      await page.waitForTimeout(250)
      await page.screenshot({ path: join(VISUAL, 'panel-empty-filter.png') })
      await search.fill('')
      await page.waitForTimeout(250)

      const firstRow = page.locator('[data-dsh-sc="row"]').first()
      await firstRow.locator('button[aria-expanded]').last().click()
      await page.waitForTimeout(250)
      await page.screenshot({ path: join(VISUAL, 'panel-detail.png') })

      await firstRow.getByRole('button', { name: /停止/ }).click()
      await page.waitForTimeout(250)
      await page.screenshot({ path: join(VISUAL, 'panel-confirm.png') })
      await firstRow.getByRole('button', { name: '取消', exact: true }).click()

      // 本机范围：五级归属全量展示，受保护分组可展开
      await page.locator('[data-dsh-sc="panel"] [role="tab"]', { hasText: '本机' }).first().click()
      await page.waitForTimeout(600)
      await page.screenshot({ path: join(VISUAL, 'panel-machine.png') })
      const machineRows = await page.locator('[data-dsh-sc="row"]').count()
      console.log('  \u25cb 本机范围行数=' + String(machineRows))

      const protectedHead = page.locator('[data-dsh-sc-group="protected"] > button').first()
      await protectedHead.click()
      await page.waitForTimeout(250)
      await page.screenshot({ path: join(VISUAL, 'panel-protected.png') })
      await protectedHead.click()
      console.log('  \u25cb 视觉样例已更新：test-artifacts/visual/*.png')
    } catch (e) {
      console.log('  \u25cb 视觉样例跳过：' + e.message.split('\n')[0])
      await page.screenshot({ path: join(VISUAL, 'panel-fixture-failed.png') }).catch(() => {})
    } finally {
      await restoreRealScan(page)
    }

    // 5) 标签标题芯片：必须由 title seat（ServiceConsoleTitle）渲染出 data-dsh-sc-title。
    //    仅凭「文案相同」无法证明注册生效——记录标题与 seat 标题是同一个字符串，所以必须断言属性。
    try {
      const title = page.locator('[data-dsh-sc-title]').first()
      await title.waitFor({ state: 'visible', timeout: 10_000 })
      const titleText = (await title.textContent()) ?? ''
      assert(titleText.trim().length > 0, 'title seat rendered empty text')
      // i18n 门禁：zh-CN 下标题必须是中文，不能回显键名、也不能退回英文
      assert(titleText.includes('服务控制台'), `title seat not localized: ${titleText}`)
      pass('title seat 渲染标签芯片（zh：服务控制台）', titleText.trim().slice(0, 40))
    } catch (e) {
      await page.screenshot({ path: join(ARTIFACTS, 'title-failed.png') })
      fail('title seat 渲染标签芯片', e.message)
      throw e
    }

    // 6) 公开集成点：toggle 关 → toggle 开（幂等打开：不会开第二个 tab）→ close
    try {
      await page.evaluate(() => window.dispatchEvent(new Event('dsh-service-console:toggle')))
      await body.waitFor({ state: 'detached', timeout: 10_000 })
      await page.evaluate(() => window.dispatchEvent(new Event('dsh-service-console:toggle')))
      await body.waitFor({ state: 'visible', timeout: 15_000 })
      const tabs = await page.evaluate(() =>
        [...document.querySelectorAll('[data-dsh-sc-title]')].filter((el) => (el.textContent ?? '').trim().length > 0).length,
      )
      assert(tabs === 1, `expected exactly one console tab title, got ${tabs}`)
      pass('dsh-service-console:toggle 关/开（幂等）')

      await page.evaluate(() => window.dispatchEvent(new Event('dsh-service-console:close')))
      await body.waitFor({ state: 'detached', timeout: 10_000 })
      pass('dsh-service-console:close 关闭 tab')

      // 快捷键：⌘⇧S（macOS Web）打开控制台
      await page.keyboard.press('Meta+Shift+KeyS')
      await body.waitFor({ state: 'visible', timeout: 10_000 })
      pass('⌘⇧S 快捷键打开控制台')
      await page.screenshot({ path: join(ARTIFACTS, 'closed.png') })
    } catch (e) {
      await page.screenshot({ path: join(ARTIFACTS, 'toggle-failed.png') })
      throw e
    }

    // 7) 会话「后台服务」dock：注入假扫描结果，验证「对话内直接停服务」链路
    //    真机里这些行来自台账（本会话启动的服务）；隔离 home 没有模型凭据，
    //    因此这里拦截 Host 路由，只验证 UI/交互/i18n，不验证归属推断（单测覆盖）。
    try {
      let stopped = false
      const fake = [
        { id: 'smoke-1', name: 'vite-dev', pid: 4242, ownership: 'conversation-confirmed', protected: false, restartable: true, listeners: [{ host: '127.0.0.1', port: 5173, protocol: 'tcp', url: 'http://localhost:5173' }], ownershipEvidence: [] },
        { id: 'smoke-2', name: 'api-server', pid: 4343, ownership: 'conversation-confirmed', protected: false, restartable: false, listeners: [{ host: '127.0.0.1', port: 3000, protocol: 'tcp', url: 'http://localhost:3000' }], ownershipEvidence: [] },
        { id: 'smoke-3', name: 'other', pid: 4444, ownership: 'workspace-inferred', protected: false, restartable: false, listeners: [{ host: '127.0.0.1', port: 8080, protocol: 'tcp', url: 'http://localhost:8080' }], ownershipEvidence: [] },
      ]
      await page.route('**/dsh-sc/api/services/scan', async (route) => {
        const services = fake.filter((svc) => !(stopped && svc.id === 'smoke-1'))
        await route.fulfill({
          contentType: 'application/json',
          body: JSON.stringify({ ok: true, data: { scannedAt: Date.now(), count: services.length, services, partialWarnings: [], ledgerCount: services.length } }),
        })
      })
      await page.route('**/dsh-sc/api/services/stop', async (route) => {
        stopped = true
        await route.fulfill({ contentType: 'application/json', body: JSON.stringify({ ok: true, data: { result: 'stopped' } }) })
      })

      // dock 自身的定时器不等人：触发一次 visibilitychange 让它立即重扫
      await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')))
      const dock = page.locator('[data-dsh-sc="dock"]').first()
      await dock.waitFor({ state: 'visible', timeout: 20_000 })
      const dockText = (await dock.innerText()) ?? ''
      assert(dockText.includes('后台服务'), `dock not localized: ${dockText.slice(0, 60)}`)
      assert((await page.locator('[data-dsh-sc="dock-row"]').count()) === 0, 'collapsed dock should not render rows')

      await dock.locator('button[aria-expanded]').first().click()
      const rows = page.locator('[data-dsh-sc="dock-row"]')
      await page.waitForFunction(() => document.querySelectorAll('[data-dsh-sc="dock-row"]').length === 2, { timeout: 10_000 })
      assert((await rows.count()) === 2, 'dock should list only conversation-confirmed services')

      await rows.first().getByRole('button', { name: /停止/ }).click()
      await page.locator('[data-dsh-sc="dock"] [role="group"]').getByRole('button', { name: '确认', exact: true }).click()
      await page.waitForFunction(() => document.querySelectorAll('[data-dsh-sc="dock-row"]').length === 1, { timeout: 15_000 })
      pass('会话后台服务 dock：展开 / 停止（不经模型）', 'rows 2 → 1')
      await page.screenshot({ path: join(ARTIFACTS, 'service-dock.png') })
    } catch (e) {
      await page.screenshot({ path: join(ARTIFACTS, 'dock-failed.png') })
      fail('会话后台服务 dock', e.message)
      throw e
    }

    // 8) console 无错误（过滤已知噪音）
    const NOISE = [/favicon/i, /ResizeObserver loop/i, /Download the React DevTools/i, /Failed to load resource/i]
    const critical = consoleErrors.filter((t) => !NOISE.some((re) => re.test(t)))
    if (critical.length === 0) pass('无 console error / 未捕获异常')
    else fail('无 console error / 未捕获异常', critical.slice(0, 5).join(' | '))
  } finally {
    try { await browser?.close() } catch { /* ignore */ }
    killGroup(server)
    await sleep(500)
    if (!KEEP) {
      assertSafeHome()
      rmSync(HOME_DIR, { recursive: true, force: true })
    } else {
      console.log(`[gui-smoke] 保留 home: ${HOME_DIR}`)
    }
  }
}

main()
  .then(() => {
    const failed = results.filter((r) => !r.ok)
    console.log(`\n[gui-smoke] ${results.length - failed.length}/${results.length} 通过`)
    if (failed.length > 0) {
      console.error('[gui-smoke] 失败项:\n' + failed.map((f) => ` - ${f.name}: ${f.error}`).join('\n'))
      process.exit(1)
    }
    console.log('[gui-smoke] PASS')
  })
  .catch((error) => {
    console.error('\n[gui-smoke] FAIL:', error?.stack || error)
    process.exit(1)
  })
