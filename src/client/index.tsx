/**
 * dsh-service-console — Client 入口（原生包 v2）
 *
 * 架构对齐 dsh-workspace-explorer:
 * - 通过 locale.register + locale.bind 实现国际化（词典键编译期校验）
 * - 通过 webServer JSON 路由调用 Host（fetch 直连，不走 host.call / LLM）
 * - 注册 DSH 设置壳的 settings.section 页
 * - 注册 shell.overlay 抽屉面板 + header 入口按钮
 *
 * 类型化（P0-5）：ctx 来自 @deepseek-ai/cordis，ctx.slots / ctx.locale /
 * SlotMap 键均由平台类型包增广；平台包仅 type-only 导入，构建时擦除。
 */
import type { Context } from '@deepseek-ai/cordis'
// 平台类型增广（SlotMap / Context.slots / Context.locale）——type-only，不进 bundle
import type {} from '@deepseek-ai/dsh-client-ui-conversation/client'
import type {} from '@deepseek-ai/dsh-client-ui-layout/client'
import type {} from '@deepseek-ai/dsh-client-ui-renderer/client'
import type {} from '@deepseek-ai/dsh-client-ui-settings/client'
import type {} from '@deepseek-ai/dsh-client-locale/client'
import {
  ServiceConsoleEntry,
  ServiceConsoleIcon,
  ServiceConsolePanel,
  ServiceConsoleSettings,
  bindTimer,
  consolePanel,
} from './ServiceConsole'
import { attachLocale, type Translate } from './i18n'
import { ZH_DICT, EN_DICT, type ConsoleKey } from './dictionaries'

// 把本插件词典并入平台 LocaleNamespaceMap：register(ns, dicts) 与 bind(ns)
// 从此按 ConsoleKey 做键域校验（缺键/多键/拼写错误都是编译错误）。
declare module '@deepseek-ai/dsh-client-ui-slots' {
  interface LocaleNamespaceMap {
    'dsh-service-console': ConsoleKey
  }
}

const NS = 'dsh-service-console'

/** cordis-plugin-timer 未随本包安装类型；客户端只用 timeout 一种能力，结构化声明 */
interface TimerLike {
  timeout(callback: () => void, delay: number): () => void
}

type ClientContext = Context & { timer: TimerLike }

let labelT: Translate | null = null
function labelFn(key: ConsoleKey): string {
  return labelT ? labelT(key) : key
}

export default {
  inject: ['slots', 'timer'],
  apply(ctx: ClientContext) {
    bindTimer(ctx.timer)

    // ---------- i18n：词典注册（桌面 locale 晚到 / 双装载安全） ----------
    // 组件文案由 rc.5 框架合成的 `t` seat 提供（下面每个注册项声明 `locale: NS`），
    // 语言切换由渲染器按 locale revision 重渲染 outlet——不再需要模块级 bind 与订阅。
    // 这里只负责：等 locale 服务真正可用后做**类型化对象式**词典注册，并保留一个
    // 绑定给 slot 的 `label` thunk（列表标签在每次投影时重新读取）。
    attachLocale(ctx, NS, { zh: ZH_DICT, en: EN_DICT }, (t) => {
      labelT = t
    })

    // ---------- 公开集成点：打开/关闭控制台 ----------
    // 一个 DOM 事件既是给未来快捷键（M10）与第三方入口的契约，也是 GUI 冒烟
    // （M15）里不依赖会话上下文就能打开面板的稳定入口。
    ctx.effect(() => {
      const open = (): void => consolePanel.open()
      const close = (): void => consolePanel.close()
      const toggle = (): void => consolePanel.toggle()
      window.addEventListener('dsh-service-console:open', open)
      window.addEventListener('dsh-service-console:close', close)
      window.addEventListener('dsh-service-console:toggle', toggle)
      return () => {
        window.removeEventListener('dsh-service-console:open', open)
        window.removeEventListener('dsh-service-console:close', close)
        window.removeEventListener('dsh-service-console:toggle', toggle)
      }
    })

    // ---------- Header 入口按钮 ----------
    ctx.effect(() =>
      ctx.slots.inject('conversation.session.header.utilities', () =>
        ctx.slots.register(
          {
            name: 'conversation.session.header.utilities',
            id: 'dsh-service-console',
            order: 25,
            locale: NS,
            label: () => labelFn('plugin.name'),
          },
          ServiceConsoleEntry,
        ),
      ),
    )

    // ---------- Shell overlay 抽屉面板 ----------
    ctx.effect(() =>
      ctx.slots.inject('shell.overlay', () =>
        ctx.slots.register(
          { name: 'shell.overlay', id: 'dsh-service-console-panel', locale: NS },
          ServiceConsolePanel,
        ),
      ),
    )

    // ---------- 设置页 ----------
    ctx.effect(() =>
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
    )

    // ---------- 设置页导航图标（rc.5 settings.section.icon：按 section id 对齐） ----------
    ctx.effect(() =>
      ctx.slots.inject('settings.section.icon', () =>
        ctx.slots.register(
          { name: 'settings.section.icon', id: 'dsh-service-console' },
          ServiceConsoleIcon,
        ),
      ),
    )
  },
}
