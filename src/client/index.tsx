/**
 * dsh-service-console — Client 入口（rc.5 右侧栏页面型 tab）
 *
 * 架构（M1 迁移后）:
 * - 控制台是**右侧栏的一个页面型 tab**：静态类型注册（stage one）+
 *   `sidebar.right.pane.tab` / `.title` 的 keyed 注册（stage two）。
 *   面板的边框、拖拽、停靠、焦点、持久化、关闭全部由侧栏拥有——插件只剩内容。
 * - i18n 走 slot 注册项的 `locale:` 选项（框架合成的 `t` seat），
 *   不再需要模块级 bind 与手动订阅。
 * - 设置页仍是全局 `settings.section`（无会话也能改配置）。
 * - API 通过 fetch 直连 webServer JSON 路由（不走 host.call / LLM）。
 */
import type { Context } from '@deepseek-ai/cordis'
import type { ReactNode } from 'react'
import type { IconProps } from '@deepseek-ai/dsh-client-ui-primitives'
import type { TabId } from '@deepseek-ai/dsh-client-ui-dockkit'
import type { ShortcutCommandId } from '@deepseek-ai/dsh-client-shortcuts/client'
import type { PropsLocale } from '@deepseek-ai/dsh-client-ui-slots'
// 平台类型增广（SlotMap / Context.sidebarRight / LocaleNamespaceMap）——type-only，不进 bundle
import type {} from '@deepseek-ai/dsh-client-ui-conversation/client'
import type {} from '@deepseek-ai/dsh-client-ui-layout/client'
import type {} from '@deepseek-ai/dsh-client-ui-renderer/client'
import type {} from '@deepseek-ai/dsh-client-ui-sidebar-right/client'
import type {} from '@deepseek-ai/dsh-client-ui-settings/client'
import type {} from '@deepseek-ai/dsh-client-locale/client'
import {
  ServiceConsoleIcon,
  ServiceConsoleSettings,
  ServiceConsoleTab,
} from './ServiceConsole'
import { ServiceListCard } from './ServiceListCard'
import { ServiceDock } from './ServiceDock'
import { bindTimer, type ClientTimer } from './client-timer'
import { attachLocale, type Translate } from './i18n'
import { PLUGIN_ID, registerSlot } from './register-slot'
import { ZH_DICT, EN_DICT, type ConsoleKey } from './dictionaries'
import { JA_DICT } from './locales/ja'
import { ES_DICT } from './locales/es'
import { FR_DICT } from './locales/fr'
import { DE_DICT } from './locales/de'
import { RU_DICT } from './locales/ru'
import { PT_DICT } from './locales/pt'

/** 词典命名空间（与 LocaleNamespaceMap 合并、各注册项的 `locale:` 一致） */
const NS = 'dsh-service-console'
/** tab 类型的实现身份：全局唯一，同时是 stage-two 三个 seat 的 dispatch key（**不是** kind） */
const TAB_ID = '@jiyr0119/dsh-service-console'
/** 页面类型判别值：`openTab` 用它，tab 记录里存的也是它 */
const TAB_KIND = 'service-console'

/**
 * slot 注册的统一显式 priority = **0**（冲突安全值，依据见下）。
 *
 * 平台规则（ui-slots `SlotCore.register`）：`priority` 是 cell 的遮蔽等级，缺省 0；
 * 「同 cell + 同 priority」再注册必 throw，不同 priority 是遮蔽（低者渲染）。
 * 平台内置条目全部隐式 0；本仓注册的 6 个 cell 都是平台**未占用**的新 cell：
 * - `sidebar.right.pane.tab` / `.title`：key = 本插件包名（平台 15 个 tab 的 key 全是平台包名）；
 * - `settings.section` / `.icon`：id = `dsh-service-console`（平台 5 个 section id 均不同）；
 * - `tool.call.toolview`：key = host 工具 wire 名 `service_list`（平台 70 个工具名中没有它）；
 * - `conversation.input.dock`：id = `dsh-service-console`（平台 6 个 dock id 均不同）。
 *
 * 因此取 0 = 「与平台同层的追加注册」，不是替换；**不取 -1**：-1 是「抢占平台已有
 * cell 让自己渲染」的语义，会被后续维护者误读，也容易和平台未来的遮蔽者互撞。
 * 若平台日后占用同名 cell，注册会 throw，由 `registerSlot` 以 console.error 留痕并
 * 跳过（不再静默），维护者据日志换 key/id 或显式降 priority。
 */
const SLOT_PRIORITY = 0

// 本插件词典并入平台 LocaleNamespaceMap：register(ns, dicts) 与 bind(ns)
// 从此按 ConsoleKey 做键域校验（缺键/多键/拼写错误都是编译错误）。
declare module '@deepseek-ai/dsh-client-ui-slots' {
  interface LocaleNamespaceMap {
    'dsh-service-console': ConsoleKey
  }
}

/**
 * 页面参数（M10 快捷键 / 第三方入口用得上）：
 * 打开已存在的 console tab 时通过 navigation.params 传焦点意图，无需新的打开路径。
 */
declare module '@deepseek-ai/dsh-client-ui-sidebar-right/client' {
  interface SidebarRightTabParamsMap {
    'service-console': { readonly focus?: 'services' | 'settings' } | undefined
  }
}

/**
 * 客户端 ctx：**不再**把 `timer` 声明成静态服务依赖。
 * 静态 `inject: ['timer', …]` 会让没有 timer provider 的组合把整个插件永远卡在
 * PENDING（面板/设置页静默消失，比崩溃更难查）；改为 apply 里可选读取：
 * 0.4 起 timer 服务键迁到 `std:timer`，优先读它，同时保留旧 `timer` 键与全局兜底。
 */
type ClientContext = Context

let labelT: Translate | null = null
function labelFn(key: ConsoleKey): string {
  return labelT ? labelT(key) : key
}

/**
 * 幂等注册：桌面 dshmarket 热更新会把插件装载两次，第二次 `register` 抛
 * `tab type id … already registered`。cordis 会 rethrow effect 建立期的异常并
 * 中止整个 apply——那会让入口、设置页一起消失。这里把重复视为「已由存活实例
 * 注册」跳过并留痕（与 i18n 的幂等一致）。
 *
 * 注意：**slot 注册不要用这个函数**——它兜不住 `slots.inject` 声明晚到路径里的
 * 异常（平台会 `queueMicrotask` 裸抛，catch 无效），统一走 `registerSlot`。
 */
function registerSafely(label: string, register: () => (() => void) | void): () => void {
  try {
    const dispose = register()
    return typeof dispose === 'function' ? dispose : () => {}
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error)
    if (!/already registered|already has/i.test(message)) {
      console.warn(`[dsh-service-console] ${label} failed:`, message)
    }
    return () => {}
  }
}

/** 引导页卡片的图标：`ComponentType<IconProps>`（size/className），与 settings 图标不同型 */
function ConsoleGlyph({ size = 16, className }: IconProps): ReactNode {
  return (
    <svg viewBox="0 0 16 16" width={size} height={size} className={className} aria-hidden="true" fill="none">
      <rect x={2.25} y={3.25} width={11.5} height={8.5} rx={2} stroke="currentColor" strokeWidth={1.3} />
      <path d="M5 6.25 6.9 7.75 5 9.25" stroke="currentColor" strokeWidth={1.3} strokeLinecap="round" strokeLinejoin="round" />
      <path d="M8.4 9.25H11" stroke="currentColor" strokeWidth={1.3} strokeLinecap="round" />
    </svg>
  )
}

type TabBodyProps = PropsLocale<typeof NS> & {
  readonly sessionId: string
  /** 框架注入的 tab 信息读取器（slot 级 inject face，非本注册的 inject） */
  readonly useTabInfo: () => { readonly tab: { readonly visible: boolean } }
}
type TabTitleProps = PropsLocale<typeof NS>

/**
 * tab 内容体：会话 id 由框架的 inject face 注入（不读全局 mounted，后台会话也正确）。
 * `tab.visible` 是平台为「折叠 / 后台会话」提供的信号——不可见时停止扫描与轮询，
 * 否则隐藏的面板仍每 5s 打一次本机 lsof。
 */
function ServiceConsoleBody({ t, sessionId, useTabInfo }: TabBodyProps): ReactNode {
  const { tab } = useTabInfo()
  return <ServiceConsoleTab t={t} sessionId={sessionId} visible={tab.visible} />
}

/** 标签标题：注册后语言切换即时生效（未注册则用开 tab 时捕获的文案） */
function ServiceConsoleTitle({ t }: TabTitleProps): ReactNode {
  // data 属性是 GUI 冒烟（M15）的稳定断言点：菜单/芯片的内部标记由平台拥有
  return <span data-dsh-sc-title>{t('panel.title')}</span>
}

export default {
  // 注意：`timer` / `std:timer` **刻意不在静态 inject 里**。它是可选能力（cordis-plugin-timer
  // 的 host 服务，客户端组合不保证有 provider）：静态声明会让插件在缺它的组合里
  // 永远 PENDING、全部 UI 静默消失。apply 里可选获取，拿不到就用浏览器全局定时器。
  inject: ['slots', 'locale', 'sidebarRight', 'sidebarRightTabs'],
  apply(ctx: ClientContext) {
    // 平台 timer 是可选依赖：拿到就用（回调归属调用方 fiber），拿不到退回全局定时器，
    // 保证面板的扫描预算/轮询与会话 dock 的轮询在任意组合里都能工作。
    // DSH 0.4 的服务键是 `std:timer`；旧键 `timer` 仅作为兼容回退（0.3 组合/测试替身）。
    let platformTimer: ClientTimer | undefined
    try {
      platformTimer = (ctx.get('std:timer') ?? ctx.get('timer')) as ClientTimer | undefined
    } catch {
      platformTimer = undefined
    }
    bindTimer(platformTimer)

    // ---------- i18n：词典注册（桌面 locale 晚到 / 双装载安全） ----------
    // 组件文案由 rc.5 框架合成的 `t` seat 提供（下面每个注册项声明 `locale: NS`），
    // 语言切换由渲染器按 locale revision 重渲染 outlet——不再需要模块级 bind 与订阅。
    // DSH 0.2.2-rc.5 内置 8 种语言；全部注册，缺语言时按 DSH 的 fallback 链回退英文
    attachLocale(ctx, NS, {
      zh: ZH_DICT,
      en: EN_DICT,
      ja: JA_DICT,
      es: ES_DICT,
      fr: FR_DICT,
      de: DE_DICT,
      ru: RU_DICT,
      pt: PT_DICT,
    }, (t) => {
      labelT = t
    })

    // ---------- 公开集成点：打开 / 关闭控制台 ----------
    // 一个 DOM 事件既是给未来快捷键（M10）与第三方入口的契约，也是 GUI 冒烟
    // （M15）里不依赖组件层级的稳定入口。
    // 注意：侧栏没有「全局页面」——无会话时 `openTab` 会抛错，必须先判 mounted。
    ctx.effect(() => {
      /** 当前屏幕上的 tab（无会话 / store 未 adopted 时返回 undefined，绝不抛） */
      const openTab = (): { id: TabId } | undefined => {
        try {
          const sessionId = ctx.sidebarRight.mounted.getSnapshot()
          if (sessionId === undefined) return undefined
          const existing = ctx.sidebarRight.tabsIn(sessionId).find((tab) => tab.kind === TAB_KIND)
          return existing === undefined ? undefined : { id: existing.id }
        } catch {
          return undefined
        }
      }
      const open = (): void => {
        try {
          if (ctx.sidebarRight.mounted.getSnapshot() === undefined) return
          // 页面类型按 (kind, contentId) 在 pane 内去重：已存在时 openTab 会展开并 reveal
          // 既有 tab（不新建）。因此这里不能再提前 return——否则 pill 点击在 tab 已存在时
          // 变成死点击（评审 M1）。
          ctx.sidebarRight.openTab(TAB_KIND)
        } catch (error) {
          console.warn('[dsh-service-console] open failed:', String(error))
        }
      }
      const toggle = (): void => {
        const existing = openTab()
        if (existing !== undefined) {
          try { ctx.sidebarRight.close(existing.id) } catch { /* 已关闭 */ }
          return
        }
        open()
      }
      const close = (): void => {
        const existing = openTab()
        if (existing === undefined) return
        try { ctx.sidebarRight.close(existing.id) } catch { /* 已关闭 */ }
      }
      window.addEventListener('dsh-service-console:open', open)
      window.addEventListener('dsh-service-console:close', close)
      window.addEventListener('dsh-service-console:toggle', toggle)
      return () => {
        window.removeEventListener('dsh-service-console:open', open)
        window.removeEventListener('dsh-service-console:close', close)
        window.removeEventListener('dsh-service-console:toggle', toggle)
      }
    })

    // ---------- stage one：tab 类型（静态声明） ----------
    ctx.effect(
      () => registerSafely('tab type', () => ctx.sidebarRightTabs.register({
        id: TAB_ID,
        kind: TAB_KIND,
        priority: 'extension',
        title: () => labelFn('panel.title'),
        guide: [
          {
            id: 'open',
            order: 90,
            title: () => labelFn('panel.title'),
            description: () => labelFn('panel.subtitle'),
            icon: ConsoleGlyph,
          },
        ],
      })),
      'service-console: tab type',
    )

    // ---------- stage two：body / title（keyed by TAB_ID，不是 kind） ----------
    // 全部注册点走 registerSlot：显式 priority + 逐点隔离 + 重复 apply 幂等，
    // 单点失败不会中止后续注册（也不会在「owner 声明晚到」时变成 boot 崩溃）。
    registerSlot(ctx, {
      label: 'tab body',
      cell: { name: 'sidebar.right.pane.tab', key: TAB_ID },
      priority: SLOT_PRIORITY,
      component: ServiceConsoleBody,
      register: () => ctx.slots.register(
        {
          name: 'sidebar.right.pane.tab',
          key: TAB_ID,
          priority: SLOT_PRIORITY,
          registrant: PLUGIN_ID,
          locale: NS,
          inject: (sessionId) => ({ sessionId: String(sessionId) }),
        },
        ServiceConsoleBody,
      ),
    })

    registerSlot(ctx, {
      label: 'tab title',
      cell: { name: 'sidebar.right.pane.tab.title', key: TAB_ID },
      priority: SLOT_PRIORITY,
      component: ServiceConsoleTitle,
      register: () => ctx.slots.register(
        {
          name: 'sidebar.right.pane.tab.title',
          key: TAB_ID,
          priority: SLOT_PRIORITY,
          registrant: PLUGIN_ID,
          locale: NS,
        },
        ServiceConsoleTitle,
      ),
    })

    // ---------- 快捷键：⌘⇧S / Ctrl+Shift+S 打开控制台 ----------
    // 0.12.0 起移除了会话头部的常驻入口（与官方插件挤在同一行、且右侧栏 tab 已由
    // 侧栏 Start 卡片、composer pill 与聊天卡片三个入口覆盖）。键盘入口保留一次
    // 按键可达，且用户可在 DSH 快捷键设置里改键。
    ctx.inject(['shortcuts'], (sub) => {
      interface ShortcutsLike {
        register(command: {
          id: ShortcutCommandId
          label: () => string
          aliases: readonly string[]
          defaults: Readonly<Record<string, { code: string; modifiers: readonly ('primary' | 'control' | 'alt' | 'shift' | 'meta')[] }>>
          regions: readonly ('page' | 'editable' | 'terminal')[]
          modals: readonly string[]
          resolve: (context: { target: Element | null }) => { status: 'handled'; run(): void } | { status: 'blocked'; reason: string } | { status: 'pass' }
        }): () => void
      }
      const shortcuts = sub.get('shortcuts') as ShortcutsLike | undefined
      if (shortcuts === undefined) return
      const registerShortcut = (): (() => void) => {
        try {
          return shortcuts.register({
            id: 'service-console.open' as ShortcutCommandId,
            label: () => labelFn('plugin.name'),
            aliases: ['service console', 'services'],
            defaults: {
              // Web + Linux 只允许 ⌘/Ctrl+Slash|Comma|Period 等少数组合（platform 规则），
              // 自定义组合会被 registry 拒绝并让整条注册失败——因此不声明默认值，
              // Linux Web 用户可在 DSH 快捷键设置里自行绑定。
              'web:macos': { code: 'KeyS', modifiers: ['meta', 'shift'] },
              'web:windows': { code: 'KeyS', modifiers: ['control', 'shift'] },
              'desktop:macos': { code: 'KeyS', modifiers: ['meta', 'shift'] },
              'desktop:windows': { code: 'KeyS', modifiers: ['control', 'shift'] },
              'desktop:linux': { code: 'KeyS', modifiers: ['control', 'shift'] },
            },
            regions: ['page'],
            modals: [],
            resolve: ({ target }) => {
              console.log('[sc] shortcut resolve, mounted=' + String(ctx.sidebarRight.mounted.getSnapshot()))
              // 没有会话就没有页面（侧栏是 session 作用域），明确 blocked 而不是静默失败
              if (ctx.sidebarRight.mounted.getSnapshot() === undefined) {
                return { status: 'blocked', reason: labelFn('shortcut.noSession') }
              }
              const sidebarTarget = ctx.sidebarRight.commandTarget(target)
              return {
                status: 'handled',
                run: () => {
                  try {
                    // 侧栏已展开且目标有效时按它的位置打开；折叠时直接 openTab 会展开侧栏
                    if (sidebarTarget === undefined) ctx.sidebarRight.openTab(TAB_KIND)
                    else ctx.sidebarRight.openTabFromTarget(TAB_KIND, sidebarTarget)
                  } catch (error) {
                    console.warn('[dsh-service-console] shortcut open failed:', String(error))
                  }
                },
              }
            },
          })
        } catch (error) {
          console.warn('[dsh-service-console] shortcut registration failed:', String((error as Error)?.message ?? error))
          return () => {}
        }
      }
      sub.effect(registerShortcut, 'service-console: shortcut')
    })

    // ---------- 设置页（全局：无会话也能改配置） ----------
    registerSlot(ctx, {
      label: 'settings section',
      cell: { name: 'settings.section', id: 'dsh-service-console' },
      priority: SLOT_PRIORITY,
      component: ServiceConsoleSettings,
      register: () => ctx.slots.register(
        {
          name: 'settings.section',
          id: 'dsh-service-console',
          order: 35,
          priority: SLOT_PRIORITY,
          registrant: PLUGIN_ID,
          locale: NS,
          label: () => labelFn('plugin.name'),
        },
        ServiceConsoleSettings,
      ),
    })

    // ---------- service_list 聊天卡片（tool.call.toolview，key = wire 工具名） ----------
    // 行内动作与面板同一语义（受保护只读、二次确认、在途去重）；
    // meta 缺失（旧会话）时卡片回退为纯文本，不抛错。
    // key 必须与 host 工具的 wire 名严格一致（src/host/service-tool.ts 的 `name`），
    // 平台按 wire 名 dispatch；写错不会报错，只会永远退回通用行（静默失效）。
    registerSlot(ctx, {
      label: 'service_list card',
      cell: { name: 'tool.call.toolview', key: 'service_list' },
      priority: SLOT_PRIORITY,
      component: ServiceListCard,
      register: () => ctx.slots.register(
        {
          name: 'tool.call.toolview',
          key: 'service_list',
          priority: SLOT_PRIORITY,
          registrant: PLUGIN_ID,
          locale: NS,
          inject: (sessionId) => ({ sessionId: String(sessionId) }),
        },
        ServiceListCard,
      ),
    })

    // ---------- 会话「后台服务」dock（conversation.input.dock） ----------
    // 输入框正上方的会话级面板：列出本会话启动的服务，行内停止/重启直连 Host
    // 路由（不产生模型回合、不消耗 token）。无本会话服务时渲染 null，不占位。
    registerSlot(ctx, {
      label: 'service dock',
      cell: { name: 'conversation.input.dock', id: 'dsh-service-console' },
      priority: SLOT_PRIORITY,
      component: ServiceDock,
      register: () => ctx.slots.register(
        {
          name: 'conversation.input.dock',
          id: 'dsh-service-console',
          order: 10,
          priority: SLOT_PRIORITY,
          registrant: PLUGIN_ID,
          locale: NS,
          inject: (sessionId) => ({ sessionId: String(sessionId) }),
        },
        ServiceDock,
      ),
    })

    // ---------- 设置页导航图标（rc.5 settings.section.icon：按 section id 对齐） ----------
    // icon 的 id 必须与 settings.section 的 id 对齐，平台据此把图标配到同一个导航项。
    registerSlot(ctx, {
      label: 'settings icon',
      cell: { name: 'settings.section.icon', id: 'dsh-service-console' },
      priority: SLOT_PRIORITY,
      component: ServiceConsoleIcon,
      register: () => ctx.slots.register(
        {
          name: 'settings.section.icon',
          id: 'dsh-service-console',
          priority: SLOT_PRIORITY,
          registrant: PLUGIN_ID,
        },
        ServiceConsoleIcon,
      ),
    })
  },
}
