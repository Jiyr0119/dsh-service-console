#!/usr/bin/env node
/**
 * M15 · GUI 自动烟测（发布门禁）
 *
 * 为什么需要它：0.9.0 之前所有 UI 结论都靠手验，而 v0.8.0 的两个静默 bug
 * （台账读错字段、「重启」按钮从未出现）正是「测试只用自己的假对象自证」的盲区。
 * 本脚本跑真实链路：真实 DSH CLI → 隔离的临时 home + web profile → 真实浏览器 → 真实插件。
 *
 * 覆盖：
 *   1. 插件在 web profile 上激活（无 "did not activate"）
 *   2. 面板可打开（公开集成点 `dsh-service-console:open`）
 *   3. 扫描走真实 Host 路由并结束（done/error/timeout 有明确结论）
 *   4. 服务行渲染（含归属/端口属性）
 *   5. 「设置」tab 渲染设置页
 *   6. Esc 关闭面板
 *   7. 有会话时额外断言 header 入口；无会话时 SKIP 并说明（不静默通过）
 *   8. 页面无 console error / 未捕获异常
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
import { existsSync, mkdirSync, rmSync } from 'node:fs'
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
const DSH = process.env.DSH_BIN || 'dsh'
const CHILD_ENV = { ...process.env, DSH_HOME: HOME_DIR }
const KEEP = process.argv.includes('--keep')
const HEADED = process.argv.includes('--headed')
const EXPLORE = process.argv.includes('--explore')

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const results = []
const pass = (name, detail) => { results.push({ name, ok: true }); console.log(`  \u2713 ${name}${detail ? ' — ' + detail : ''}`) }
const fail = (name, error) => { results.push({ name, ok: false, error: String(error) }); console.error(`  \u2717 ${name} — ${String(error)}`) }
const skip = (name, why) => console.log(`  \u25cb ${name}：SKIP（${why}）`)
function assert(cond, message) { if (!cond) throw new Error(message) }

/** 只允许删临时 home 下的专用 profile，避免误删用户数据 */
function assertSafeHome() {
  assert(resolve(PROFILE_DIR) === resolve(join(HOME_DIR, 'profiles', PROFILE)), `unexpected profile dir ${PROFILE_DIR}`)
  assert(PROFILE.startsWith('dsh-sc-gui-smoke'), `unexpected profile name ${PROFILE}`)
  assert(resolve(HOME_DIR).startsWith(resolve(tmpdir())), `refusing to delete non-temp home ${HOME_DIR}`)
}

/** 关掉首屏引导/选择器模态：Esc 优先，残留的遮罩直接点掉（Modal 的遮罩本身即关闭） */
async function dismissModals(page) {
  for (let i = 0; i < 6; i += 1) {
    const state = await page.evaluate(() => ({
      inert: document.querySelectorAll('[inert]').length,
      mask: document.querySelectorAll('div[role="presentation"] > div[aria-hidden="true"]').length,
    }))
    if (state.inert === 0 && state.mask === 0) return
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
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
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
      return
    }

    // 1) 插件激活：无激活告警
    try {
      assert(!/did not activate/.test(log()), 'composition reports an entry that did not activate')
      pass('插件在 web profile 上激活')
    } catch (e) { fail('插件在 web profile 上激活', e.message) }

    // 2) 打开面板（公开集成点；与未来的快捷键入口共享同一份状态）
    const panel = page.locator('[data-dsh-sc="panel"]')
    try {
      await page.evaluate(() => window.dispatchEvent(new Event('dsh-service-console:open')))
      await panel.waitFor({ state: 'visible', timeout: 20_000 })
      pass('面板打开（dsh-service-console:open）')
    } catch (e) {
      await page.screenshot({ path: join(ARTIFACTS, 'no-panel.png') })
      fail('面板打开（dsh-service-console:open）', e.message)
      throw e
    }

    // 3) 扫描结束（真实 Host 路由 /dsh-sc/api/services/scan）
    try {
      await page.waitForFunction(
        () => {
          const phase = document.querySelector('[data-dsh-sc="panel"]')?.getAttribute('data-dsh-sc-phase')
          return phase === 'done' || phase === 'error' || phase === 'timeout'
        },
        { timeout: 30_000 },
      )
      const phase = await panel.getAttribute('data-dsh-sc-phase')
      assert(phase === 'done', `scan phase=${String(phase)}`)
      const rows = page.locator('[data-dsh-sc="row"]')
      const count = await rows.count()
      const ports = count > 0 ? await rows.first().getAttribute('data-dsh-sc-ports') : ''
      const ownership = count > 0 ? await rows.first().getAttribute('data-dsh-sc-ownership') : ''
      pass('扫描完成（真实 /dsh-sc/api/services/scan）', `services=${count}${ports ? ' · ' + ports + ' · ' + ownership : ''}`)
      await page.screenshot({ path: join(ARTIFACTS, 'panel.png') })
    } catch (e) {
      await page.screenshot({ path: join(ARTIFACTS, 'scan-failed.png') })
      throw e
    }

    // 4) 「设置」tab → 设置页
    try {
      await dismissModals(page)
      await page.locator('[data-dsh-sc-tabbtn="settings"]').click()
      await page.locator('[data-dsh-sc="settings"]').waitFor({ state: 'visible', timeout: 10_000 })
      pass('「设置」tab 渲染设置页')
      await page.screenshot({ path: join(ARTIFACTS, 'settings.png') })
    } catch (e) {
      await page.screenshot({ path: join(ARTIFACTS, 'settings-failed.png') })
      throw e
    }

    // 5) 回到服务 tab + Esc 关闭
    try {
      await page.locator('[data-dsh-sc-tabbtn="services"]').click()
      await page.keyboard.press('Escape')
      await panel.waitFor({ state: 'hidden', timeout: 10_000 })
      pass('Esc 关闭面板')
    } catch (e) {
      await page.screenshot({ path: join(ARTIFACTS, 'esc-failed.png') })
      throw e
    }

    // 6) 会话作用域的 header 入口：launcher 首屏无会话时 SKIP（记录原因，不静默通过）
    if (!probe.headerUtilities) {
      skip('header 入口打开面板', '首屏为 launcher，无会话；入口是 session 作用域 slot')
    } else {
      await page.locator('[data-dsh-sc="entry"]').first().click()
      await panel.waitFor({ state: 'visible', timeout: 10_000 })
      pass('header 入口打开面板')
    }

    // 7) console 无错误（过滤已知噪音）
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
