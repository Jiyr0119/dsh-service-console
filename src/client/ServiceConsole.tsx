/**
 * dsh-service-console — 面板组件（原生包 v2）
 *
 * 架构对齐 dsh-service-console 的 rc.5 契约:
 * - i18n: 组件通过 slot 注册项的 `locale:` 选项拿到框架合成的 `t` seat
 *   （`PropsLocale`，按 namespace 联合类型化；语言切换由渲染器按 locale revision
 *   重渲染 outlet，不再需要模块级 bind + 手动订阅）
 * - API: 通过 fetch 直连 webServer JSON 路由（不走 host.call / LLM）
 * - UI: 抽屉式面板 + Tab 栏（服务 / 设置），对标 workspace-explorer 视觉风格
 */
import * as React from 'react'
import { Toast } from '@deepseek-ai/dsh-client-ui-primitives'
import styles from './service-console.module.css'
import type { ConsoleKey } from './dictionaries'
import type { Translate } from './i18n'

/** rc.5 框架注入的 namespace 翻译函数（slot 注册项声明 `locale:` 后出现在 props 上） */
export type ConsoleT = Translate

// ---------- DSH 服务注入 ----------
interface TimerLike {
  timeout(callback: () => void, delay: number): () => void
}

let timerCtx: TimerLike | null = null

export function bindTimer(t: TimerLike): void { timerCtx = t }

/** 动态错误码 → 词典键（err.<CODE>）；未收录的码回退 fallback */
function trError(t: ConsoleT, code: string, fallback: string): string {
  if (!code) return fallback
  const key = ('err.' + code) as ConsoleKey
  const s = t(key)
  return s === key ? fallback : s
}

// ---------- Host API（fetch 直连，不经过 LLM） ----------
async function api<T>(path: string, payload: Record<string, unknown>): Promise<T> {
  const res = await fetch('/dsh-sc/api/' + path, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(payload),
  })
  const text = await res.text().catch(() => '')
  try { return JSON.parse(text || '{}') as T } catch { throw new Error('bad JSON HTTP ' + res.status) }
}
interface Envelope<T> { ok: boolean; data?: T; error?: { code?: string; message?: string } }

// ---------- 共享状态（面板开关 + 当前会话 id） ----------
// sessionId：header 入口是 session 作用域 slot，天然带标准 props `sessionId`；
// 面板（root 作用域 shell.overlay）没有会话身份，因此由入口写入、面板读取，
// 让 Host 的「本次对话」归属按台账 sessionKey 收窄（A3）。
const store: { open: boolean; sessionId: string | null; listeners: Set<(v: boolean) => void> } = {
  open: false,
  sessionId: null,
  listeners: new Set(),
}
function subscribeOpen(fn: (v: boolean) => void): () => void { store.listeners.add(fn); return () => { store.listeners.delete(fn) } }
function setOpen(v: boolean): void { store.open = v; store.listeners.forEach((l) => l(v)) }
function toggleOpen(): void { setOpen(!store.open) }
function closePanel(): void { setOpen(false) }

/**
 * 公开的开合集成点（供快捷键、其他插件与 GUI 冒烟使用）。
 * 面板的可见性只由 store 决定，任何入口都走同一份状态，不会出现两份真相。
 */
export const consolePanel = { open: (): void => setOpen(true), close: closePanel, toggle: toggleOpen }

// ---------- 归属 badge 色彩 ----------
type OwnershipLevel = 'conversation-confirmed' | 'workspace-inferred' | 'other-local' | 'unknown' | 'protected'
const OWNERSHIP_COLOR: Record<OwnershipLevel, string> = {
  'conversation-confirmed': 'var(--dsw-alias-state-success-primary, #4ade80)',
  'workspace-inferred': 'var(--dsw-alias-state-warn-primary, #fbbf24)',
  'other-local': 'var(--dsw-alias-label-secondary, #94a3b8)',
  unknown: 'var(--dsw-alias-state-error-primary, #f87171)',
  protected: 'var(--dsw-alias-state-error-primary, #f87171)',
}
const OWNERSHIP_KEY: Record<OwnershipLevel, ConsoleKey> = {
  'conversation-confirmed': 'own.conversation',
  'workspace-inferred': 'own.workspace',
  'other-local': 'own.other',
  unknown: 'own.unknown',
  protected: 'own.protected',
}
/** API 字符串 → 归属级别（未知值降级为 unknown，不炸 UI） */
function ownershipLevel(v: string): OwnershipLevel {
  return v === 'conversation-confirmed' || v === 'workspace-inferred' || v === 'other-local' || v === 'protected'
    ? v
    : 'unknown'
}

// ---------- 数据类型 ----------
interface Listener { host: string; port: number; protocol: string; url?: string | null }
interface Service {
  id: string; name: string; pid: number; ownership: string; restartable: boolean; protected: boolean
  commandSummary?: string | null; cwd?: string | null; listeners: Listener[]
  processGroupId?: number | null; parentPid?: number | null; startedAt?: number | null
  ownershipEvidence: string[]
}
interface ScanData { scannedAt: number; count: number; services: Service[]; partialWarnings: string[]; ledgerCount: number }
type ServiceScope = 'conversation' | 'workspace' | 'machine'
interface ConfigData {
  refreshInterval: number
  defaultScope: ServiceScope
  gracefulTimeout: number
  showUnknown: boolean
  forceKill: boolean
}
const SCOPE_KEY: Record<ServiceScope, ConsoleKey> = {
  conversation: 'scope.conversation',
  workspace: 'scope.workspace',
  machine: 'scope.machine',
}
const DEFAULT_CONFIG_UI: ConfigData = { refreshInterval: 5000, defaultScope: 'workspace', gracefulTimeout: 3000, showUnknown: true, forceKill: false }

// ---------- 测量弹窗位置（header 底部 → composer 顶部） ----------
/**
 * rc.5 起每个 slot 渲染点都是 `[data-slot]` 的 `display: contents` 锚点
 * （`dsh-client-ui-renderer` 的 ANCHOR_STYLE）——它没有布局盒，
 * `getBoundingClientRect()` 全 0。必须量锚点里真正的元素子节点，
 * 否则面板恒落在 `top: 8px` 并压住会话 header。
 */
function realBox(anchor: Element | null): HTMLElement | null {
  if (anchor === null) return null
  const candidate = (anchor.firstElementChild ?? anchor) as HTMLElement
  const rect = candidate.getBoundingClientRect()
  return rect.height > 0 || rect.width > 0 ? candidate : null
}

interface PopupAnchors {
  header: HTMLElement | null
  composer: HTMLElement | null
}

function popupAnchors(): PopupAnchors {
  return {
    header: realBox(document.querySelector('[data-slot="conversation.session.header"]')),
    composer: realBox(document.querySelector('[data-composer-card]')),
  }
}

function measurePopup(): { top: number; height: number } {
  const vh = window.innerHeight
  const { header, composer } = popupAnchors()
  const top = header ? Math.round(header.getBoundingClientRect().bottom) + 8 : 48
  const composerTop = composer ? Math.round(composer.getBoundingClientRect().top) - 8 : vh - 48
  const bottomLimit = composerTop > top ? composerTop : vh - 48
  return { top, height: Math.max(280, bottomLimit - top) }
}

// =====================================================================
//  Header 入口按钮
// =====================================================================
export function ServiceConsoleEntry({ t, sessionId }: { t: ConsoleT; sessionId?: string | null }): React.ReactElement {
  const [on, setOn] = React.useState(store.open)
  React.useEffect(() => subscribeOpen(setOn), [])
  // 会话切换时更新共享 store（面板据此把 sessionId 发给 Host）
  React.useEffect(() => { store.sessionId = sessionId ?? null }, [sessionId])
  return (
    <button type="button" className={styles.headerBtn + (on ? ' ' + styles.headerBtnOn : '')}
      data-dsh-sc="entry" data-dsh-sc-on={on ? 'true' : 'false'}
      onClick={toggleOpen} title={t('entry.tip')} aria-label={t('entry.tip')}>
      <span>{t('entry.label')}</span>
      <svg viewBox="0 0 16 16" width={13} height={13} aria-hidden="true">
        <rect x={2} y={3} width={12} height={10} rx={1.5} fill="none" stroke="currentColor" strokeWidth={1.3} />
        <path d="M5 7h6M5 10h4" stroke="currentColor" strokeWidth={1.2} strokeLinecap="round" />
      </svg>
    </button>
  )
}

// =====================================================================
//  设置页导航图标（settings.section.icon，rc.5）
//  shell 按 section id 对齐、保留自己的按钮与无障碍语义，只取图形；
//  props 由 shell 提供 { size, active }，未被注册的 id 永不渲染。
// =====================================================================
export interface SettingsSectionIconProps {
  /** 请求的正方形边长（px）。 */
  size: number
  /** 该 section 当前是否被选中。 */
  active: boolean
}

export function ServiceConsoleIcon({ size }: SettingsSectionIconProps): React.ReactElement {
  return (
    <svg viewBox="0 0 16 16" width={size} height={size} aria-hidden="true" fill="none">
      <rect x={2.25} y={3.25} width={11.5} height={8.5} rx={2} stroke="currentColor" strokeWidth={1.3} />
      <path d="M5 6.25 6.9 7.75 5 9.25" stroke="currentColor" strokeWidth={1.3} strokeLinecap="round" strokeLinejoin="round" />
      <path d="M8.4 9.25H11" stroke="currentColor" strokeWidth={1.3} strokeLinecap="round" />
      <path d="M6 13.4H10" stroke="currentColor" strokeWidth={1.3} strokeLinecap="round" />
    </svg>
  )
}

// =====================================================================
//  设置页（注册到 DSH settings.section；面板设置 tab 复用，onSaved 回传给面板）
// =====================================================================
export interface SettingsProps { onSaved?: (config: ConfigData) => void }
export function ServiceConsoleSettings({ t, onSaved }: SettingsProps & { t: ConsoleT }): React.ReactElement {
  const tr = t
  const [config, setConfig] = React.useState<ConfigData | null>(null)
  React.useEffect(() => {
    api<Envelope<{ config: ConfigData }>>('config', {})
      .then((res) => setConfig(res?.data?.config ?? null))
      .catch(() => {})
  }, [])
  const updateConfig = (patch: Record<string, unknown>): void => {
    api<Envelope<{ config: ConfigData }>>('config', { action: 'update', patch })
      .then((res) => {
        if (res?.data) {
          setConfig(res.data.config)
          onSaved?.(res.data.config)
        }
      })
      .catch(() => {})
  }
  if (!config) return <div className={styles.setPage}><div className={styles.note}>Loading…</div></div>
  return (
    <div className={styles.setPage} data-dsh-sc="settings">
      <div className={styles.setSection}>{tr('settings.general')}</div>
      <div className={styles.setRow}>
        <div className={styles.setInfo}>
          <div className={styles.setLabel}>{tr('settings.refreshInterval')}</div>
          <div className={styles.setCap}>{tr('settings.refresh.desc')}</div>
        </div>
        <select className={styles.setInput + ' ' + styles.setSelect} value={config.refreshInterval}
          onChange={(e) => updateConfig({ refreshInterval: parseInt(e.target.value, 10) })}>
          <option value={0}>{tr('settings.refreshOff')}</option>
          {[2000, 5000, 10000, 30000].map((n) => (
            <option key={n} value={n}>{tr('settings.refreshN', { n: n / 1000 })}</option>
          ))}
        </select>
      </div>
      <div className={styles.setRow}>
        <div className={styles.setInfo}>
          <div className={styles.setLabel}>{tr('settings.defaultScope')}</div>
        </div>
        <select className={styles.setInput + ' ' + styles.setSelect} value={config.defaultScope}
          onChange={(e) => updateConfig({ defaultScope: e.target.value })}>
          {(['conversation', 'workspace', 'machine'] as const).map((s) => (
            <option key={s} value={s}>{tr(SCOPE_KEY[s])}</option>
          ))}
        </select>
      </div>
      <div className={styles.setRow}>
        <div className={styles.setInfo}>
          <div className={styles.setLabel}>{tr('settings.gracefulTimeout')}</div>
        </div>
        <input className={styles.setInput} type="number" defaultValue={config.gracefulTimeout}
          onBlur={(e) => updateConfig({ gracefulTimeout: parseInt(e.target.value, 10) })} />
      </div>
      <div className={styles.setRow}>
        <div className={styles.setInfo}>
          <div className={styles.setLabel}>{tr('settings.showUnknown')}</div>
          <div className={styles.setCap}>{tr('settings.showUnknown.desc')}</div>
        </div>
        <button type="button" role="switch" aria-checked={config.showUnknown}
          className={styles.switch}
          onClick={() => updateConfig({ showUnknown: !config.showUnknown })} />
      </div>
      <div className={styles.setRow}>
        <div className={styles.setInfo}>
          <div className={styles.setLabel}>{tr('settings.forceKill')}</div>
          <div className={styles.setCap}>{tr('settings.forceKill.desc')}</div>
        </div>
        <button type="button" role="switch" aria-checked={config.forceKill}
          className={styles.switch}
          onClick={() => updateConfig({ forceKill: !config.forceKill })} />
      </div>
      <div className={styles.setFooter}>
        <button type="button" className={styles.prevBtn}
          onClick={() => updateConfig({ ...DEFAULT_CONFIG_UI })}>
          {tr('settings.restore')}
        </button>
      </div>
      <div className={styles.setNote}>{tr('settings.note')}</div>
      <div className={styles.starSection}>
        <div className={styles.starRow}>
          <div className={styles.starInfo}>
            <div className={styles.starLabel}>{tr('star.ask')}</div>
          </div>
          <a className={styles.starLink}
            href="https://github.com/Jiyr0119/dsh-service-console"
            target="_blank" rel="noreferrer">
            {tr('star.cta')}
          </a>
        </div>
      </div>
    </div>
  )
}

// =====================================================================
//  主面板（抽屉式，对标 workspace-explorer）
// =====================================================================
export function ServiceConsolePanel({ t }: { t: ConsoleT }): React.ReactElement | null {
  const tr = t
  const [on, setOn] = React.useState(store.open)
  const [shown, setShown] = React.useState(false)
  const [closing, setClosing] = React.useState(false)
  const [rect, setRect] = React.useState({ top: 48, height: 480 })
  const [tab, setTab] = React.useState<'services' | 'settings'>('services')
  const [query, setQuery] = React.useState('')
  const [view, setView] = React.useState<{ phase: string; at: string | null; data: ScanData | null; err: string | null }>({
    phase: 'idle', at: null, data: null, err: null,
  })
  const [confirming, setConfirming] = React.useState<{ id: string; action: string } | null>(null)
  const [opResult, setOpResult] = React.useState<{ id: string; ok: boolean; text: string } | null>(null)
  // P0-3 平台 Toast：操作结果横幅（seq 驱动重挂载，重复文案也会重播）
  const [toast, setToast] = React.useState<{ seq: number; text: string; tone?: 'success' } | null>(null)
  const toastSeq = React.useRef(0)
  const showToast = (text: string, tone?: 'success'): void =>
    setToast({ seq: ++toastSeq.current, text, tone })
  const [expanded, setExpanded] = React.useState<string | null>(null)
  const [config, setConfig] = React.useState<ConfigData | null>(null)
  // FR-05 范围：默认取配置 defaultScope，用户手动切换后不再被配置覆盖
  const [scope, setScope] = React.useState<ServiceScope>('workspace')
  const scopeTouched = React.useRef(false)
  // 并发 action 去重（T1-10）：操作在途时忽略新的确认/触发
  const [pending, setPending] = React.useState(false)
  const timeoutRef = React.useRef<(() => void) | null>(null)

  // 语言切换无需手动订阅：rc.5 渲染器按 locale revision 重渲染每个 outlet，
  // 条目体在新区 revision 上重新派生 `t` seat（旧实现的 setLangTick 已删除）。
  React.useEffect(() => subscribeOpen(setOn), [])

  // 打开/收起动画
  React.useEffect(() => {
    if (on) {
      setClosing(false)
      setShown(false)
      const raf = requestAnimationFrame(() => setShown(true))
      return () => cancelAnimationFrame(raf)
    }
    setShown(false)
    setClosing(true)
    const t = setTimeout(() => setClosing(false), 200)
    return () => clearTimeout(t)
  }, [on])

  // Esc 关闭
  React.useEffect(() => {
    const onKey = (e: KeyboardEvent): void => { if (e.key === 'Escape') closePanel() }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [])

  // 动态测量弹窗位置
  React.useEffect(() => {
    const update = (): void => setRect(measurePopup())
    update()
    const ro = new ResizeObserver(update)
    const { header, composer } = popupAnchors()
    if (header) ro.observe(header)
    if (composer) ro.observe(composer)
    window.addEventListener('resize', update)
    return () => { ro.disconnect(); window.removeEventListener('resize', update) }
  }, [])

  // 定时器清理
  React.useEffect(() => () => { timeoutRef.current?.() }, [])

  // 加载配置（每次打开面板刷新；defaultScope 仅在用户未手动切换时生效）
  React.useEffect(() => {
    if (!on) return
    api<Envelope<{ config: ConfigData }>>('config', {})
      .then((res) => {
        const c = res?.data?.config ?? null
        if (!c) return
        setConfig(c)
        if (!scopeTouched.current) setScope(c.defaultScope)
      })
      .catch(() => {})
  }, [on])

  // ---------- 扫描 ----------
  const scan = React.useCallback(() => {
    const at = new Date().toLocaleTimeString()
    setView((v) => ({ phase: 'scanning', at, data: v.data, err: null }))
    timeoutRef.current?.()
    timeoutRef.current = timerCtx?.timeout(() => {
      setView((v) => (v.phase === 'scanning' ? { phase: 'timeout', at, data: v.data, err: 'timeout' } : v))
    }, 8000) ?? null
    api<Envelope<ScanData>>('services/scan', { sessionId: store.sessionId ?? undefined })
      .then((res) => { timeoutRef.current?.(); timeoutRef.current = null; setView({ phase: 'done', at, data: res?.data ?? null, err: null }) })
      .catch((e: Error) => { timeoutRef.current?.(); timeoutRef.current = null; setView({ phase: 'error', at, data: null, err: String(e?.message || e) }) })
  }, [])

  React.useEffect(() => { if (on && view.phase === 'idle') scan() }, [on, scan, view.phase])

  // 自动轮询（FR-07）：按 refreshInterval 重扫；面板关闭/切到设置 tab 即取消，
  // 扫描进行中不叠新定时器（scan 结束 phase 变化后重新武装）
  React.useEffect(() => {
    if (!on || tab !== 'services' || !config) return
    if (!config.refreshInterval || view.phase === 'scanning') return
    const cancel = timerCtx?.timeout(() => scan(), config.refreshInterval)
    return () => { cancel?.() }
  }, [on, tab, config, view.phase, scan])

  if (!on && !closing) return null

  // ---------- 操作 ----------
  const runAction = (svc: Service, action: string): void => {
    if (pending) return
    setConfirming({ id: svc.id, action }); setOpResult(null)
  }
  const confirmAction = (svc: Service, action: string): void => {
    if (pending) return
    setPending(true)
    setConfirming(null)
    api<Envelope<{ result?: string }>>('services/' + action, { serviceId: svc.id })
      .then((res) => {
        let ok: boolean
        let text: string
        if (res?.ok) {
          ok = true
          text = action === 'stop' ? tr('result.stopped') : tr('result.restarted')
        } else {
          ok = false
          const code = res?.error?.code ?? ''
          text = trError(tr, code, res?.error?.message || tr('result.error'))
        }
        setOpResult({ id: svc.id, ok, text })
        showToast(text, ok ? 'success' : undefined)
        scan()
      })
      .catch(() => {
        setOpResult({ id: svc.id, ok: false, text: 'RPC error' })
        showToast('RPC error')
      })
      .finally(() => setPending(false))
  }

  // ---------- 过滤（FR-05 范围 → FR-07 未知显示 → 搜索） ----------
  let rows = view.data?.services ?? []
  rows = rows.filter((s) => {
    const l = ownershipLevel(s.ownership)
    if (l === 'protected') return true // 受保护目标与范围无关，始终可见
    if (scope === 'conversation') return l === 'conversation-confirmed'
    if (scope === 'workspace') return l === 'conversation-confirmed' || l === 'workspace-inferred'
    return true
  })
  if (config && !config.showUnknown) rows = rows.filter((s) => ownershipLevel(s.ownership) !== 'unknown')
  if (query) {
    const q = query.toLowerCase()
    rows = rows.filter((s) =>
      s.name.toLowerCase().includes(q) || String(s.pid).includes(q) ||
      (s.commandSummary ?? '').toLowerCase().includes(q) ||
      (s.cwd ?? '').toLowerCase().includes(q) ||
      s.listeners.some((l) => String(l.port).includes(q)),
    )
  }

  // ---------- 服务列表 body ----------
  const servicesBody = (
    <>
      <div className={styles.filterRow}>
        <div className={styles.segGroup} role="group" aria-label={tr('settings.defaultScope')}>
          {(['conversation', 'workspace', 'machine'] as const).map((s) => (
            <button key={s} type="button"
              className={styles.segBtn + (scope === s ? ' ' + styles.segBtnOn : '')}
              aria-pressed={scope === s}
              onClick={() => { scopeTouched.current = true; setScope(s) }}>
              {tr(SCOPE_KEY[s])}
            </button>
          ))}
        </div>
        <input className={styles.filter} type="text" value={query}
          placeholder={tr('search.ph')} onChange={(e) => setQuery(e.target.value)} />
        {query !== '' ? (
          <button type="button" className={styles.filterClear} onClick={() => setQuery('')}
            title={tr('action.cancel')} aria-label={tr('action.cancel')}>
            <svg viewBox="0 0 16 16" width={12} height={12}><path d="M4 4l8 8M12 4l-8 8" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" /></svg>
          </button>
        ) : null}
      </div>
      <div className={styles.hintLine}>
        <span className={styles.liveDot} />
        <span className={scope === 'machine' ? styles.hintWarn : undefined}>
          {scope === 'machine' ? '⚠ ' + tr('scope.machineWarn') : tr('panel.subtitle')}
        </span>
      </div>
      {view.phase === 'scanning' ? (
        <div className={styles.note}><span className={styles.spin} />{tr('status.scanning')}</div>
      ) : view.phase === 'error' || view.phase === 'timeout' ? (
        <div className={styles.noteErr}>{tr('status.error')}: {view.err}</div>
      ) : null}
      {(view.data?.partialWarnings ?? []).map((w, i) => (
        <div key={`w${i}`} className={styles.noteWarn}>⚠ {w}</div>
      ))}
      {rows.length === 0 && view.phase === 'done' ? (
        <div className={styles.empty}>{tr('svc.noSvc')}</div>
      ) : (
        rows.map((svc) => {
          const level = ownershipLevel(svc.ownership)
          const badgeColor = OWNERSHIP_COLOR[level]
          const badgeKey = OWNERSHIP_KEY[level]
          const ports = svc.listeners.map((l) => String(l.port)).join(', ')
          const url = svc.listeners.map((l) => l.url).filter(Boolean)[0] ?? null
          const canControl = !svc.protected
          const isConfirming = confirming?.id === svc.id
          const result = opResult?.id === svc.id ? opResult : null
          return (
            <div key={svc.id} className={styles.row} data-dsh-sc="row" data-dsh-sc-ownership={level} data-dsh-sc-ports={ports}>
              <div className={styles.rowMain}>
                <span className={styles.rowDot} style={{ color: badgeColor }}>●</span>
                <span className={styles.rowName}>{svc.name}</span>
                <span className={styles.rowMeta}>:{ports} · pid {svc.pid}</span>
                <span className={styles.badge} style={{ color: badgeColor }}>{tr(badgeKey)}</span>
                {svc.restartable ? <span className={styles.badge} style={{ color: 'var(--dsw-alias-state-success-primary, #4ade80)' }}>↻</span> : null}
                {url ? (
                  <a className={styles.rowAct} href={url} target="_blank" rel="noreferrer"
                    title={url} onClick={(e) => e.stopPropagation()}>
                    <svg viewBox="0 0 16 16" width={12} height={12}><path d="M6.5 3.5h-3a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1v-3M9 2.5h4.5V7M13.5 2.5L7.5 8.5" fill="none" stroke="currentColor" strokeWidth={1.3} strokeLinecap="round" strokeLinejoin="round" /></svg>
                  </a>
                ) : null}
                <span className={styles.spacer} />
                {canControl ? (
                  <button type="button" className={styles.rowBtn}
                    onClick={(e) => { e.stopPropagation(); runAction(svc, 'stop') }}>
                    {isConfirming && confirming!.action === 'stop' ? tr('confirm.stop') : tr('action.stop')}
                  </button>
                ) : null}
                {svc.restartable && canControl ? (
                  <button type="button" className={styles.rowBtn}
                    onClick={(e) => { e.stopPropagation(); runAction(svc, 'restart') }}>
                    {isConfirming && confirming!.action === 'restart' ? tr('confirm.restart') : tr('action.restart')}
                  </button>
                ) : null}
                <button type="button" className={styles.rowBtn}
                  onClick={(e) => { e.stopPropagation(); setExpanded(expanded === svc.id ? null : svc.id) }}>
                  {expanded === svc.id ? '▾' : tr('action.detail')}
                </button>
              </div>
              <div className={styles.rowSub}>
                {(svc.commandSummary ? svc.commandSummary.slice(0, 100) : '(?)') +
                  (svc.commandSummary && svc.commandSummary.length > 100 ? '…' : '')}
              </div>
              {svc.cwd ? <div className={styles.rowSub}>{svc.cwd}</div> : null}
              {result ? (
                <div className={result.ok ? styles.okText : styles.errText}>
                  {result.ok ? '✅ ' : '⛔ '}{result.text}
                </div>
              ) : null}
              {isConfirming ? (
                <div className={styles.confirmRow}>
                  <span className={styles.confirmTxt}>
                    {tr('confirm.txt', { name: svc.name, pid: String(svc.pid), action: confirming!.action === 'stop' ? tr('action.stop') : tr('action.restart') })}
                  </span>
                  <button type="button" className={styles.confirmOk} disabled={pending}
                    onClick={() => confirmAction(svc, confirming!.action)}>
                    {pending ? tr('action.pending') : tr('action.confirm')}
                  </button>
                  <button type="button" className={styles.confirmCancel}
                    onClick={() => setConfirming(null)}>{tr('action.cancel')}</button>
                </div>
              ) : null}
              {expanded === svc.id ? (
                <div className={styles.detailBox} role="region" aria-label={tr('detail.title')}>
                  <div className={styles.detailHead}>
                    <span>{tr('detail.title')}</span>
                    <span className={styles.detailAccent}>{tr('detail.serviceRecord')}</span>
                  </div>
                  <div className={styles.detailGrid}>
                    <div><span className={styles.detailLabel}>{tr('detail.serviceId')}</span><code>{svc.id}</code></div>
                    <div><span className={styles.detailLabel}>{tr('detail.process')}</span><code>PID {svc.pid} · PGID {String(svc.processGroupId ?? '-')}</code></div>
                    <div><span className={styles.detailLabel}>{tr('detail.parent')}</span><code>PPID {String(svc.parentPid ?? '-')}</code></div>
                    <div><span className={styles.detailLabel}>{tr('detail.started')}</span><code>{String(svc.startedAt ?? '-')}</code></div>
                  </div>
                  <div className={styles.evidenceBlock}>
                    <span className={styles.detailLabel}>{tr('detail.evidence')}</span>
                    {svc.ownershipEvidence.length
                      ? svc.ownershipEvidence.map((ev, i) => <div key={i} className={styles.evidenceItem}><span className={styles.evidenceArrow}>↳</span>{ev}</div>)
                      : <div className={styles.rowSub}>—</div>}
                  </div>
                </div>
              ) : null}
            </div>
          )
        })
      )}
    </>
  )

  // ---------- 设置 body ----------
  const settingsBody = <ServiceConsoleSettings t={tr} onSaved={setConfig} />

  return (
    <div className={styles.layer}>
      {toast ? (
        <Toast key={toast.seq} text={toast.text} tone={toast.tone} onDone={() => setToast(null)} />
      ) : null}
      {/* data-window-drag-exclude：rc.5 起 macOS Desktop 只对 data-window-drag 行内
          的控件自动 no-drag；浮层覆盖拖拽行（会话 header）时必须自己声明排除区，
          否则在面板上按下会拖动窗口。放在可见交互盒（.popup）上，不是 click-through 的 .layer。 */}
      <div className={styles.popup + (shown ? ' ' + styles.popupOn : '')}
        data-window-drag-exclude
        data-dsh-sc="panel"
        data-dsh-sc-phase={view.phase}
        data-dsh-sc-tab={tab}
        style={{ top: rect.top, height: rect.height }}>
        {/* Head */}
        <div className={styles.head}>
          <span className={styles.headIco}>
            <svg viewBox="0 0 16 16" width={17} height={17} aria-hidden="true">
              <rect x={2} y={3} width={12} height={10} rx={1.5} fill="none" stroke="currentColor" strokeWidth={1.3} />
              <path d="M5 7h6M5 10h4" stroke="currentColor" strokeWidth={1.2} strokeLinecap="round" />
            </svg>
          </span>
          <div className={styles.headTitle}>{tr('panel.title')}</div>
          <button type="button" className={styles.icoBtn} onClick={scan} title={tr('status.lastScan')} aria-label={tr('status.lastScan')}>
            <svg viewBox="0 0 16 16" width={14} height={14}><path d="M13.5 8a5.5 5.5 0 1 1-1.61-3.89M13.5 1.5v3h-3" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" /></svg>
          </button>
          <button type="button" className={styles.icoBtn} onClick={closePanel} title={tr('action.cancel')} aria-label={tr('action.cancel')}>
            <svg viewBox="0 0 16 16" width={14} height={14}><path d="M4 4l8 8M12 4l-8 8" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" /></svg>
          </button>
        </div>
        {/* Tab 栏 */}
        <div className={styles.tabs} role="tablist">
          <button type="button" role="tab" data-dsh-sc-tabbtn="services" aria-selected={tab === 'services'}
            className={styles.tab + (tab === 'services' ? ' ' + styles.tabOn : '')}
            onClick={() => setTab('services')}>
            <svg viewBox="0 0 16 16" width={13} height={13} aria-hidden="true">
              <rect x={2} y={3} width={12} height={10} rx={1.5} fill="none" stroke="currentColor" strokeWidth={1.3} />
              <path d="M5 7h6M5 10h4" stroke="currentColor" strokeWidth={1.2} strokeLinecap="round" />
            </svg>
            <span>{tr('tab.services')}</span>
            <span className={styles.tabInd} />
          </button>
          <button type="button" role="tab" data-dsh-sc-tabbtn="settings" aria-selected={tab === 'settings'}
            className={styles.tab + (tab === 'settings' ? ' ' + styles.tabOn : '')}
            onClick={() => setTab('settings')}>
            <svg viewBox="0 0 16 16" width={13} height={13} aria-hidden="true">
              <circle cx={8} cy={8} r={2.5} fill="none" stroke="currentColor" strokeWidth={1.3} />
              <path d="M8 4.3V2.9M8 13.1v-1.4M4.3 8H2.9M13.1 8h-1.4M5.2 5.2L4.1 4.1M11.9 11.9l-1.1-1.1M5.2 10.8L4.1 11.9M11.9 4.1l-1.1 1.1" fill="none" stroke="currentColor" strokeWidth={1.2} strokeLinecap="round" />
            </svg>
            <span>{tr('tab.settings')}</span>
            <span className={styles.tabInd} />
          </button>
        </div>
        {/* Body */}
        <div className={styles.tabBody}>
          {tab === 'services' ? servicesBody : settingsBody}
        </div>
      </div>
    </div>
  )
}
