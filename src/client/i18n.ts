/**
 * i18n 注册/绑定（0.8.0：对齐 DSH 0.2.2-rc.5 的 locale 契约）
 *
 * rc.5 的 `ctx.locale.register(ns, { zh, en, … })` 是**类型化对象式**重载：一次注册
 * 全部语种，词典键按 `LocaleNamespaceMap` 的 namespace 联合校验（缺键/多键/拼写错误
 * 都是编译错误）。3 参逐语种式是给「不在 merge 表里的 namespace」用的降级路径，
 * 用它会绕过类型校验，因此不再使用。
 *
 * 两个真实事故口（0.7.1/0.7.2 已修，这里保留对应机制）：
 * 1. 桌面竞态：`dsh-client-locale` 的 apply 要先 `await __DSH_LOCALE__.read()`
 *    （Electron IPC）才 `ctx.provide('locale')`；本插件 apply 先跑，一次性
 *    `ctx.get('locale')` 取到 undefined 即整体跳过 i18n，UI 永久回显原始键。
 * 2. 热更新双装载：dshmarket 更新会把插件装载两次，第二次 `register` 抛
 *    `already has locale`；旧实例卸载时不得撤走词典。
 *
 * 对策：`ctx.inject(['locale'], …)` 等 provider fiber 就绪后进入；词典注册幂等且
 * 有意不随实例卸载撤销。组件文案改由 rc.5 框架合成的 `t` seat 提供
 * （slot 注册项的 `locale:` 选项），本模块只保留 `label` thunk 需要的绑定。
 */
import type { TranslateNS } from '@deepseek-ai/dsh-client-ui-slots'
import type { ConsoleKey } from './dictionaries'

/** 平台 locale 服务的最小兼容面（rc.5：对象式注册 + namespace 绑定） */
export interface LocaleCompat {
  register(ns: string, dicts: Record<string, Record<string, string>>): unknown
  bind(ns: string): (key: string, params?: Record<string, unknown>) => string
}

/** 词典键域翻译函数（namespace 联合 + 公共词表兜底） */
export type Translate = TranslateNS<'dsh-service-console'>

/** 语言 id → 词典 */
export type DictionaryMap = Record<string, Record<string, string>>

/**
 * 幂等注册词典：单次对象式注册；已由先前装载注册（`already has locale`）视为
 * 成功，其余错误留一条告警而不是静默吞成「UI 回显原始键」。
 */
export function registerDictionaries(locale: LocaleCompat, ns: string, dicts: DictionaryMap): void {
  try {
    locale.register(ns, dicts)
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error)
    if (!/already has locale/.test(message)) {
      console.warn('[dsh-service-console] locale.register(' + ns + ') failed:', message)
    }
  }
}

/**
 * 绑定翻译函数：rc.5 的 bound 原生支持 `{param}` 插值；这里仍保留兜底替换，
 * 以便旧版/桩实现忽略 params 时标签不出现裸占位符。
 */
export function bindTranslator(locale: LocaleCompat, ns: string): Translate {
  let bound: (key: string, params?: Record<string, unknown>) => string
  try {
    bound = locale.bind(ns)
  } catch {
    return ((key: string) => key) as Translate
  }
  return ((key: string, params?: Record<string, unknown>) => {
    let s: string
    try {
      s = bound(key, params)
    } catch {
      s = key
    }
    if (typeof s !== 'string' || s === '') s = key
    if (params && s.includes('{')) {
      for (const k of Object.keys(params)) s = s.split('{' + k + '}').join(String(params[k]))
    }
    return s
  }) as Translate
}

/** 宿主上下文最小面：本模块只用到 get / inject（真实 ctx 来自 @deepseek-ai/cordis） */
export interface PluginContextCompat {
  get(name: string, strict?: boolean): unknown
  inject(deps: string[], callback: (ctx: PluginContextCompat) => void): unknown
}

/**
 * 反应式 i18n 挂载：等 locale 服务真正可用（provider fiber 就绪）后注册词典，
 * 并把绑定好的翻译函数交给调用方（用于 slot 注册项的 `label` thunk——它在每次
 * 投影时被重新读取，因此语言切换无需重新注册）。
 */
export function attachLocale(
  ctx: PluginContextCompat,
  ns: string,
  dicts: DictionaryMap,
  onReady: (t: Translate) => void,
): void {
  ctx.inject(['locale'], (sub) => {
    const locale = sub.get('locale') as LocaleCompat | undefined
    if (locale === undefined) return
    // 幂等注册；disposer 有意丢弃——先装实例卸载不得撤走词典（双装载安全）
    registerDictionaries(locale, ns, dicts)
    onReady(bindTranslator(locale, ns))
  })
}

/** 动态错误码 → 词典键（`err.<CODE>`）；未收录的码回退 fallback */
export function errorText(t: Translate, code: string, fallback: string): string {
  if (!code) return fallback
  const key = ('err.' + code) as ConsoleKey
  const s = t(key)
  return s === key ? fallback : s
}
