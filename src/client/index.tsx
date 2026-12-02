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
  bindTimer,
} from './ServiceConsole'
import { ServiceListCard } from './ServiceListCard'
import { ServiceDock, bindDockTimer } from './ServiceDock'
import { attachLocale, type Translate } from './i18n'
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

/** cordis-plugin-timer 的最小结构化面（客户端只用 timeout） */
interface TimerLike {
  timeout(callback: () => void, delay: number): () => void
}

type ClientContext = Context & { timer: TimerLike }

let labelT: Translate | null = null
function labelFn(key: ConsoleKey): string {
  return labelT ? labelT(key) : key
}

/**
 * 幂等注册：桌面 dshmarket 热更新会把插件装载两次，第二次 `register` 抛
 * `tab type id … already registered` / `slot … already registered`。
 * cordis 会 rethrow effect 建立期的异常并中止整个 apply——那会让入口、设置页
 * 一起消失。这里把重复视为「已由存活实例注册」跳过并留痕（与 i18n 的幂等一致）。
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
  inject: ['slots', 'timer', 'locale', 'sidebarRight', 'sidebarRightTabs'],
  apply(ctx: ClientContext) {
    bindTimer(ctx.timer)
    bindDockTimer(ctx.timer as unknown as { interval(callback: () => void, delay: number): () => void })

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
    ctx.effect(
      () => registerSafely('tab body', () =>
        ctx.slots.inject('sidebar.right.pane.tab', () =>
          ctx.slots.register(
            {
              name: 'sidebar.right.pane.tab',
              key: TAB_ID,
              locale: NS,
              inject: (sessionId) => ({ sessionId: String(sessionId) }),
            },
            ServiceConsoleBody,
          ),
        ),
      ),
      'service-console: tab body',
    )

    ctx.effect(
      () => registerSafely('tab title', () =>
        ctx.slots.inject('sidebar.right.pane.tab.title', () =>
          ctx.slots.register({ name: 'sidebar.right.pane.tab.title', key: TAB_ID, locale: NS }, ServiceConsoleTitle),
        ),
      ),
      'service-console: tab title',
    )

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
    ctx.effect(
      () => registerSafely('settings section', () =>
        ctx.slots.inject('settings.section', () =>
          ctx.slots.register(
            {
              name: 'settings.section',
              id: 'dsh-service-console',
              order: 35,
              locale: NS,
              label: () => labelFn('plugin.name'),
            },
            ServiceConsoleSettings,
          ),
        ),
      ),
      'service-console: settings section',
    )

    // ---------- service_list 聊天卡片（tool.call.toolview，key = wire 工具名） ----------
    // 行内动作与面板同一语义（受保护只读、二次确认、在途去重）；
    // meta 缺失（旧会话）时卡片回退为纯文本，不抛错。
    ctx.effect(
      () => registerSafely('service_list card', () =>
        ctx.slots.inject('tool.call.toolview', () =>
          ctx.slots.register(
            { name: 'tool.call.toolview', key: 'service_list', locale: NS },
            ServiceListCard,
          ),
        ),
      ),
      'service-console: service_list card',
    )

    // ---------- 会话「后台服务」dock（conversation.input.dock） ----------
    // 输入框正上方的会话级面板：列出本会话启动的服务，行内停止/重启直连 Host
    // 路由（不产生模型回合、不消耗 token）。无本会话服务时渲染 null，不占位。
    ctx.effect(
      () => registerSafely('service dock', () =>
        ctx.slots.inject('conversation.input.dock', () =>
          ctx.slots.register(
            {
              name: 'conversation.input.dock',
              id: 'dsh-service-console',
              order: 10,
              locale: NS,
              inject: (sessionId) => ({ sessionId: String(sessionId) }),
            },
            ServiceDock,
          ),
        ),
      ),
      'service-console: service dock',
    )

    // ---------- 设置页导航图标（rc.5 settings.section.icon：按 section id 对齐） ----------
    ctx.effect(
      () => registerSafely('settings icon', () =>
        ctx.slots.inject('settings.section.icon', () =>
          ctx.slots.register({ name: 'settings.section.icon', id: 'dsh-service-console' }, ServiceConsoleIcon),
        ),
      ),
      'service-console: settings icon',
    )
  },
}
