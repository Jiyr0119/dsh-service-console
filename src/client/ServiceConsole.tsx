/**
 * dsh-service-console — 控制台内容组件（rc.5 右侧栏 tab 版）
 *
 * 信息架构（0.15.0 重做）：
 * - 顶部：范围切换 + 搜索 + 扫描状态；列表按归属分组（本次对话 / 工作区 / 本机其他 / 未知 / 受保护），
 *   受保护分组默认折叠，系统进程不再淹没用户自己的开发服务。
 * - 每个服务是一条紧凑三行结构：名称 + 端口（端口即可点击打开） / pid + 工作目录 / 展开后的进程详情。
 * - 生命周期动作（停止 / 重启）保持既有安全语义：受保护只读、二次确认、在途去重。
 * - 设置页与状态页同为全局 `settings.section`。
 *
 * 入口不再注册在会话头部；打开方式见 `index.tsx`（右侧栏 Start 卡片、
 * composer dock、聊天卡片、⌘⇧S 快捷键）。
 */
import * as React from 'react'
import {
  Button, Input, SegmentedControl, StateDot, Switch, Toast, Tooltip, useClipboardCopy,
} from '@deepseek-ai/dsh-client-ui-primitives'
import styles from './service-console.module.css'
import type { ConsoleKey } from './dictionaries'
import type { Translate } from './i18n'
import type { Ownership } from '../host/types'
import { api, type Envelope } from './api'
import { schedulePanelTimeout } from './client-timer'
import { OWNERSHIP_COLOR, OWNERSHIP_KEY, ownershipLevel } from './service-list-view'
import {
  SCOPE_VALUES,
  autoScanDelay,
  countRows,
  groupServices,
  listeningEndpoints,
  nextGroupLimit,
  pageGroups,
  primaryUrl,
  scanErrorHintKey,
  serviceSubtitle,
  uniquePorts,
  type GroupLimits,
  type ScanData,
  type Service,
  type ServiceScope,
} from './service-model'

/** rc.5 框架注入的 namespace 翻译函数（注册项声明 `locale:` 后出现在 props 上） */
export type ConsoleT = Translate

/** 动态错误码 → 词典键（err.<CODE>）；未收录的码回退 fallback */
function trError(t: ConsoleT, code: string, fallback: string): string {
  if (!code) return fallback
  const key = ('err.' + code) as ConsoleKey
  const s = t(key)
  return s === key ? fallback : s
}

interface ConfigData {
  refreshInterval: number
  defaultScope: ServiceScope
  gracefulTimeout: number
  showUnknown: boolean
  forceKill: boolean
  /** 宿主扫描预算（毫秒）：客户端可见超时与之一致 */
  scanTimeoutMs: number
}
const DEFAULT_CONFIG_UI: ConfigData = { refreshInterval: 5000, defaultScope: 'workspace', gracefulTimeout: 3000, showUnknown: true, forceKill: false, scanTimeoutMs: 8000 }

const SCOPE_KEY: Record<ServiceScope, ConsoleKey> = {
  conversation: 'scope.conversation',
  workspace: 'scope.workspace',
  machine: 'scope.machine',
}

/** 展开详情时的时间展示；非法值保持 `—`，不让 UI 出现 NaN */
function formatStartedAt(value: number | null | undefined): string {
  if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0) return '—'
  try {
    return new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value))
  } catch {
    return new Date(value).toLocaleString()
  }
}

// =====================================================================
//  图标（同一套 16px 线性图形语言；装饰性，全部 aria-hidden）
// =====================================================================
function Glyph({ children }: { children: React.ReactNode }): React.ReactElement {
  return (
    <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" fill="none">
      {children}
    </svg>
  )
}

function SearchIcon(): React.ReactElement {
  return (
    <Glyph>
      <circle cx="7" cy="7" r="4.25" stroke="currentColor" strokeWidth="1.4" />
      <path d="m10.4 10.4 2.7 2.7" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
    </Glyph>
  )
}

function RefreshIcon({ busy }: { busy: boolean }): React.ReactElement {
  return (
    <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" fill="none"
      className={busy ? styles.refreshing : undefined}>
      <path d="M13 8a5 5 0 1 1-1.46-3.54M13 2.75v3h-3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function Chevron({ open }: { open: boolean }): React.ReactElement {
  return (
    <svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true" fill="none"
      className={styles.chevron} data-open={open ? '' : undefined}>
      <path d="M6 4l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function LockIcon(): React.ReactElement {
  return (
    <Glyph>
      <rect x="3.25" y="7" width="9.5" height="6.25" rx="1.75" stroke="currentColor" strokeWidth="1.25" />
      <path d="M5.5 7V5.5a2.5 2.5 0 0 1 5 0V7" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" />
    </Glyph>
  )
}

function CopyIcon(): React.ReactElement {
  return (
    <Glyph>
      <rect x="5.25" y="5.25" width="7.5" height="7.5" rx="1.75" stroke="currentColor" strokeWidth="1.25" />
      <path d="M10.75 5.25V4.5a1.75 1.75 0 0 0-1.75-1.75H4.5A1.75 1.75 0 0 0 2.75 4.5V9a1.75 1.75 0 0 0 1.75 1.75h.75" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" />
    </Glyph>
  )
}

function WarningIcon(): React.ReactElement {
  return (
    <Glyph>
      <path d="M8 2.75 13.5 12.5h-11L8 2.75Z" stroke="currentColor" strokeWidth="1.25" strokeLinejoin="round" />
      <path d="M8 6.5v2.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
      <circle cx="8" cy="11" r=".8" fill="currentColor" />
    </Glyph>
  )
}

/** 空状态图形：一个没有信号的显示器，传达「等待服务启动」 */
function EmptyGlyph(): React.ReactElement {
  return (
    <svg viewBox="0 0 48 48" width="40" height="40" aria-hidden="true" fill="none">
      <rect x="7" y="11" width="34" height="23" rx="4" stroke="currentColor" strokeWidth="1.5" />
      <path d="M17 39h14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M24 34v5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M19 21h10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeDasharray="2 3" />
    </svg>
  )
}

// =====================================================================
//  设置页导航图标（settings.section.icon，rc.5）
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
//  设置页（注册到 DSH settings.section：全局，无会话也能改配置）
// =====================================================================
export interface SettingsProps { onSaved?: (config: ConfigData) => void }

/** 设置项：左标签/说明，右控件；行间用发丝线分隔 */
function SettingRow({ label, desc, htmlFor, children }: {
  label: string
  desc?: string
  htmlFor?: string
  children: React.ReactNode
}): React.ReactElement {
  return (
    <div className={styles.setRow}>
      <div className={styles.setInfo}>
        <label className={styles.setLabel} htmlFor={htmlFor}>{label}</label>
        {desc === undefined ? null : <div className={styles.setCap}>{desc}</div>}
      </div>
      <div className={styles.setControl}>{children}</div>
    </div>
  )
}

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
  if (!config) {
    return (
      <div className={styles.setPage} data-dsh-sc="settings">
        <div className={styles.setGroup}>
          <div className={styles.note}>{tr('status.loading')}</div>
        </div>
      </div>
    )
  }
  const id = (suffix: string): string => 'dsh-sc-setting-' + suffix
  return (
    <div className={styles.setPage} data-dsh-sc="settings">
      <section className={styles.setGroup} aria-labelledby={id('general')}>
        <h3 className={styles.setSection} id={id('general')}>{tr('settings.general')}</h3>
        <div className={styles.setRows}>
          <SettingRow label={tr('settings.refreshInterval')} desc={tr('settings.refresh.desc')} htmlFor={id('refresh')}>
            <select className={styles.setInput + ' ' + styles.setSelect} id={id('refresh')} value={config.refreshInterval}
              onChange={(e) => updateConfig({ refreshInterval: parseInt(e.target.value, 10) })}>
              <option value={0}>{tr('settings.refreshOff')}</option>
              {[2000, 5000, 10000, 30000].map((n) => (
                <option key={n} value={n}>{tr('settings.refreshN', { n: n / 1000 })}</option>
              ))}
            </select>
          </SettingRow>
          <SettingRow label={tr('settings.defaultScope')} htmlFor={id('scope')}>
            <select className={styles.setInput + ' ' + styles.setSelect} id={id('scope')} value={config.defaultScope}
              onChange={(e) => updateConfig({ defaultScope: e.target.value })}>
              {SCOPE_VALUES.map((s) => <option key={s} value={s}>{tr(SCOPE_KEY[s])}</option>)}
            </select>
          </SettingRow>
        </div>
      </section>

      <section className={styles.setGroup} aria-labelledby={id('advanced')}>
        <h3 className={styles.setSection} id={id('advanced')}>{tr('settings.advanced')}</h3>
        <div className={styles.setRows}>
          <SettingRow label={tr('settings.showUnknown')} desc={tr('settings.showUnknown.desc')}>
            <Switch checked={config.showUnknown} label={tr('settings.showUnknown')}
              onChange={(next) => updateConfig({ showUnknown: next })} />
          </SettingRow>
          <SettingRow label={tr('settings.gracefulTimeout')} htmlFor={id('timeout')}>
            <input className={styles.setInput} id={id('timeout')} type="number" min={0} step={500}
              defaultValue={config.gracefulTimeout}
              onBlur={(e) => updateConfig({ gracefulTimeout: parseInt(e.target.value, 10) })} />
          </SettingRow>
          <SettingRow label={tr('settings.scanTimeout')} desc={tr('settings.scanTimeout.desc')} htmlFor={id('scan-timeout')}>
            <input className={styles.setInput} id={id('scan-timeout')} type="number"
              min={1000} max={30000} step={1000}
              defaultValue={config.scanTimeoutMs}
              onBlur={(e) => {
                const n = parseInt(e.target.value, 10)
                if (Number.isFinite(n) && n >= 1000 && n <= 30000) updateConfig({ scanTimeoutMs: n })
              }} />
          </SettingRow>
          <SettingRow label={tr('settings.forceKill')} desc={tr('settings.forceKill.desc')}>
            <Switch checked={config.forceKill} label={tr('settings.forceKill')}
              onChange={(next) => updateConfig({ forceKill: next })} />
          </SettingRow>
        </div>
      </section>

      <div className={styles.setFooter}>
        <Button variant="outline" size="sm" onClick={() => updateConfig({ ...DEFAULT_CONFIG_UI })}>
          {tr('settings.restore')}
        </Button>
      </div>
      <p className={styles.setNote}>{tr('settings.note')}</p>
      {/* Star 引导：纯外链，无网络副作用；复用既有 8 语言 star.ask / star.cta 词典 */}
      <div className={styles.starSection} data-dsh-sc="star">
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
//  控制台 tab 内容体
// =====================================================================
export interface ConsoleTabProps {
  t: ConsoleT
  /** 调用方会话 id（注入自框架的 session 作用域 inject face） */
  sessionId: string
  /** tab 是否可见（侧栏折叠 / 后台会话时为 false）——不可见时停止扫描与轮询 */
  visible: boolean
}

interface ConfirmState { id: string; action: 'stop' | 'restart' }
interface OpResult { id: string; ok: boolean; text: string }

export function ServiceConsoleTab({ t, sessionId, visible }: ConsoleTabProps): React.ReactElement {
  const tr = t
  const idBase = React.useId()
  const [query, setQuery] = React.useState('')
  const [view, setView] = React.useState<{
    phase: string
    at: string | null
    data: ScanData | null
    err: string | null
    errCode: string | null
  }>({
    phase: 'idle', at: null, data: null, err: null, errCode: null,
  })
  const [confirming, setConfirming] = React.useState<ConfirmState | null>(null)
  const [opResult, setOpResult] = React.useState<OpResult | null>(null)
  const [toast, setToast] = React.useState<{ seq: number; text: string; tone?: 'success' } | null>(null)
  const toastSeq = React.useRef(0)
  const showToast = (text: string, tone?: 'success'): void =>
    setToast({ seq: ++toastSeq.current, text, tone })
  const [expanded, setExpanded] = React.useState<string | null>(null)
  const [config, setConfig] = React.useState<ConfigData | null>(null)
  const [scope, setScope] = React.useState<ServiceScope>('workspace')
  const scopeTouched = React.useRef(false)
  // A1：可见面板 id 必须等于平台 SegmentedControl 当前 tab 的 aria-controls
  // （`${SegmentedControl id}-${value}-panel`）；焦点回退也落到这个容器。
  const panelId = `${idBase}-scope-${scope}-panel`
  // 页面级可见性：最小化 / 切到别的窗口时暂停自动轮询（与 dock 一致）
  const [pageHidden, setPageHidden] = React.useState<boolean>(
    () => typeof document !== 'undefined' && document.visibilityState === 'hidden',
  )
  // 折叠的分组：受保护进程默认收进一行摘要（仍可见、可展开）
  const [collapsed, setCollapsed] = React.useState<readonly Ownership[]>(['protected'])
  // 大列表分页：每组首屏只渲染 GROUP_PAGE_SIZE 行，按需「加载更多」
  const [groupLimits, setGroupLimits] = React.useState<GroupLimits>({})
  const [pending, setPending] = React.useState(false)
  // 连续扫描失败次数：驱动失败态退避与「只播报一次」的 alert 语义
  const [failureStreak, setFailureStreak] = React.useState(0)
  // 「加载更多」后的 polite 播报（新增行数 / 已全部显示）
  const [loadAnnounce, setLoadAnnounce] = React.useState('')
  const timeoutRef = React.useRef<(() => void) | null>(null)

  const focusAfter = (rowId: string): void => {
    requestAnimationFrame(() => {
      const detail = document.getElementById(`${idBase}-detail-btn-${rowId}`)
      if (detail !== null) { detail.focus(); return }
      // 行已消失（停止成功）时把焦点交还列表容器，避免掉到 body
      document.getElementById(panelId)?.focus()
    })
  }

  React.useEffect(() => () => { timeoutRef.current?.() }, [])

  // 配置：挂载即读；defaultScope 仅在用户未手动切换时生效
  React.useEffect(() => {
    api<Envelope<{ config: ConfigData }>>('config', {})
      .then((res) => {
        const c = res?.data?.config ?? null
        if (!c) return
        setConfig(c)
        if (!scopeTouched.current) setScope(SCOPE_VALUES.includes(c.defaultScope) ? c.defaultScope : 'workspace')
      })
      .catch(() => {})
  }, [])

  // ---------- 扫描 ----------
  const scan = React.useCallback(() => {
    const at = new Date().toLocaleTimeString()
    // 本轮是否已经由预算超时判负（避免超时后又因接口 reject 重复计一次失败）
    let budgetFailed = false
    setView((v) => ({ phase: 'scanning', at, data: v.data, err: null, errCode: null }))
    timeoutRef.current?.()
    const budget = config?.scanTimeoutMs ?? 8000
    timeoutRef.current = schedulePanelTimeout(() => {
      budgetFailed = true
      setFailureStreak((n) => n + 1)
      setView((v) => (v.phase === 'scanning'
        ? { phase: 'timeout', at, data: v.data, err: 'timeout', errCode: 'SCAN_TIMEOUT' }
        : v))
    }, budget)
    api<Envelope<ScanData>>('services/scan', { sessionId })
      .then((res) => {
        timeoutRef.current?.()
        timeoutRef.current = null
        if (res?.ok === false) {
          if (!budgetFailed) setFailureStreak((n) => n + 1)
          const code = res.error?.code ?? ''
          // Keep the last good snapshot: a failed refresh must not blank the panel.
          setView((v) => ({
            phase: 'error',
            at,
            data: v.data,
            err: trError(tr, code, res.error?.message ?? tr('status.error')),
            errCode: code === '' ? null : code,
          }))
          return
        }
        setFailureStreak(0)
        setView({ phase: 'done', at, data: res?.data ?? null, err: null, errCode: null })
        // 行可能在操作后消失（停止成功）：焦点掉到 body 时交还列表容器
        if (typeof document !== 'undefined' && document.activeElement === document.body) {
          document.getElementById(panelId)?.focus()
        }
      })
      .catch((e: Error) => {
        timeoutRef.current?.()
        timeoutRef.current = null
        if (!budgetFailed) setFailureStreak((n) => n + 1)
        setView({ phase: 'error', at, data: null, err: String(e?.message || e), errCode: null })
      })
  }, [sessionId, config?.scanTimeoutMs, panelId])

  React.useEffect(() => { if (visible && view.phase === 'idle') scan() }, [visible, scan, view.phase])

  // 页面隐藏（最小化 / 切到其他窗口）时暂停轮询；回到前台立即补扫一次
  React.useEffect(() => {
    const sync = (): void => {
      const hidden = document.visibilityState === 'hidden'
      setPageHidden(hidden)
      if (!hidden && visible && (config?.refreshInterval ?? 0) > 0 && view.phase !== 'scanning') scan()
    }
    document.addEventListener('visibilitychange', sync)
    return () => document.removeEventListener('visibilitychange', sync)
  }, [visible, config?.refreshInterval, scan, view.phase])

  // 自动轮询：tab 可见、页面在前台、且没有扫描在途时才武装定时器。
  // 失败态按 autoScanDelay 退避：确定性错误（如权限被拒）不再自动重试，
  // 其余错误 30s 起指数退避——避免每 5s 重挂一次 role=alert 的错误块。
  React.useEffect(() => {
    if (!config) return
    const delay = autoScanDelay({
      tabVisible: visible,
      pageHidden,
      refreshInterval: config.refreshInterval,
      phase: view.phase,
      errCode: view.errCode,
      failureStreak,
    })
    if (delay === null) return
    const cancel = schedulePanelTimeout(() => scan(), delay)
    return () => { cancel() }
  }, [config, visible, pageHidden, view.phase, view.errCode, failureStreak, scan])

  // ---------- 动作 ----------
  const runAction = (svc: Service, action: 'stop' | 'restart'): void => {
    if (pending) return
    setConfirming({ id: svc.id, action })
    setOpResult(null)
  }
  const confirmAction = (svc: Service, action: 'stop' | 'restart'): void => {
    if (pending) return
    setPending(true)
    // 确认条保持挂载到操作结束：否则取得焦点的「确认」按钮会先被卸载、焦点丢失
    // M3：重启需要当前会话；服务端只在会话存在时采用并校验会话内台账
    api<Envelope<{ result?: string }>>('services/' + action, { serviceId: svc.id, sessionId })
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
      })
      .catch(() => {
        const text = tr('status.rpcError')
        setOpResult({ id: svc.id, ok: false, text })
        showToast(text)
      })
      .finally(() => {
        setPending(false)
        setConfirming(null)
        scan()
        // 结果行仍在时把焦点还给该行；行已消失则由 focusAfter 回退到列表容器
        focusAfter(svc.id)
      })
  }

  // ---------- 投影 ----------
  const groups = React.useMemo(
    () => groupServices(view.data?.services ?? [], { scope, showUnknown: config?.showUnknown ?? true, query }),
    [view.data, scope, config?.showUnknown, query],
  )
  // 分组内分页：组头计数保持真实总数，首屏只渲染有界行数
  const pagedGroups = React.useMemo(() => pageGroups(groups, groupLimits), [groups, groupLimits])
  const shown = countRows(groups)
  const searching = query.trim() !== ''
  const isOpen = (level: Ownership): boolean => searching || !collapsed.includes(level)
  const toggleGroup = (level: Ownership): void => {
    setCollapsed((prev) => prev.includes(level) ? prev.filter((l) => l !== level) : [...prev, level])
  }
  // 范围或搜索变化时**同步**回到首屏分页（在写入点重置，避免先按旧上限渲染一帧）
  const changeScope = (next: ServiceScope): void => {
    scopeTouched.current = true
    setGroupLimits({})
    setScope(next)
  }
  const changeQuery = (next: string): void => {
    setGroupLimits({})
    setQuery(next)
  }
  const clearQuery = (): void => changeQuery('')
  const scanning = view.phase === 'scanning'
  const failed = view.phase === 'error' || view.phase === 'timeout'
  const errorHintKey = scanErrorHintKey(view.errCode)
  const errorHint = errorHintKey === null ? '' : tr(errorHintKey)

  return (
    <div className={styles.console}
      data-dsh-sc="panel"
      data-dsh-sc-phase={view.phase}
      data-dsh-sc-session={sessionId}>
      <h2 className={styles.title}>{tr('panel.title')}</h2>
      {toast ? (
        <Toast key={toast.seq} text={toast.text} tone={toast.tone} onDone={() => setToast(null)} />
      ) : null}

      <div className={styles.head}>
        <SegmentedControl
          className={styles.scope}
          id={idBase + '-scope'}
          label={tr('scope.filter')}
          value={scope}
          options={SCOPE_VALUES.map((s) => ({ value: s, label: tr(SCOPE_KEY[s]) }))}
          onChange={changeScope}
        />
        <Tooltip label={tr('action.refresh')}>
          <button type="button" className={styles.iconBtn} onClick={scan}
            aria-label={tr('action.refresh')}>
            <RefreshIcon busy={scanning} />
          </button>
        </Tooltip>
      </div>

      <div className={styles.searchRow}>
        <Input className={styles.filter} icon={<SearchIcon />} type="text" value={query}
          aria-label={tr('search.ph')} placeholder={tr('search.ph')}
          onChange={(e) => changeQuery(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Escape' && query !== '') { e.preventDefault(); clearQuery() } }} />
        {query !== '' ? (
          <button type="button" className={styles.filterClear} onClick={clearQuery}
            title={tr('empty.clear')} aria-label={tr('empty.clear')}>
            <svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" /></svg>
          </button>
        ) : null}
      </div>

      <div className={styles.statusLine}>
        <StateDot state={failed ? 'error' : scanning ? 'ongoing' : (view.data?.count ?? 0) > 0 ? 'done' : 'idle'} size={7} />
        <span className={styles.statusText}>
          {scanning
            ? tr('status.scanning')
            : failed
              ? tr('status.error')
              : view.at === null
                ? tr('panel.subtitle')
                : tr('status.scannedAt', { time: view.at })}
        </span>
        <span className={styles.statusSpacer} />
        {view.data === null ? null : (
          <span className={styles.statusCount}>{tr('status.done', { n: shown })}</span>
        )}
      </div>

      {scanning ? <div className={styles.progress} aria-hidden="true" /> : null}

      {failed ? (
        <div className={styles.errorBox} role={failureStreak <= 1 ? 'alert' : undefined}>
          <span className={styles.errorIcon} aria-hidden="true"><WarningIcon /></span>
          <div className={styles.errorBody}>
            <div className={styles.errorTitle}>{tr('status.error')}</div>
            <div className={styles.errorDetail}>
              {view.phase === 'timeout' ? tr('err.SCAN_TIMEOUT') : view.err}
            </div>
            {errorHint === '' ? null : <div className={styles.errorHint}>{errorHint}</div>}
            {view.data === null ? null : <div className={styles.errorHint}>{tr('status.staleHint')}</div>}
          </div>
          <Button variant="outline" size="sm" onClick={scan}>{tr('action.retry')}</Button>
        </div>
      ) : null}

      {scope === 'machine' ? (
        <div className={styles.notice}>
          <span className={styles.noticeIcon} aria-hidden="true"><WarningIcon /></span>
          <span>{tr('scope.machineWarn')}</span>
        </div>
      ) : null}

      <div id={panelId} data-dsh-sc="scroll" tabIndex={-1}
        role="tabpanel"
        aria-labelledby={idBase + '-scope-' + scope} className={styles.scroll}
        aria-busy={scanning}>

        <div role="status" aria-live="polite" className={styles.srOnly}>
          {scanning ? tr('status.scanning') : tr('status.done', { n: shown })}
        </div>
        <div role="status" aria-live="polite" className={styles.srOnly}>{loadAnnounce}</div>

        {(view.data?.partialWarnings ?? []).map((w, i) => (
          <div key={`w${i}`} className={styles.noteWarn} role="status">{w}</div>
        ))}

        {groups.length === 0 ? (
          view.data === null ? null : searching ? (
            <div className={styles.empty} data-dsh-sc="empty-filter">
              <div className={styles.emptyTitle}>{tr('empty.filter')}</div>
              <div className={styles.emptyHint}>{query}</div>
              <Button variant="outline" size="sm" onClick={clearQuery}>{tr('empty.clear')}</Button>
            </div>
          ) : (
            view.data.services.length > 0 ? (
              <div className={styles.empty} data-dsh-sc="empty-scope">
                <div className={styles.emptyTitle}>{tr('empty.scope')}</div>
                {scope === 'machine' ? null : (
                  <Button variant="outline" size="sm"
                    onClick={() => changeScope('machine')}>
                    {tr('scope.machine')}
                  </Button>
                )}
              </div>
            ) : (
              <div className={styles.empty} data-dsh-sc="empty">
                <span className={styles.emptyGlyph} aria-hidden="true"><EmptyGlyph /></span>
                <div className={styles.emptyTitle}>{tr('svc.noSvc')}</div>
                <div className={styles.emptyHint}>{tr('empty.hint')}</div>
                <Button variant="outline" size="sm" onClick={scan}>{tr('action.refresh')}</Button>
              </div>
            )
          )
        ) : (
          pagedGroups.map((group) => {
            const open = isOpen(group.level)
            const bodyId = `${idBase}-group-${group.level}`
            return (
              <section key={group.level} className={styles.group} data-dsh-sc-group={group.level}>
                <button type="button" className={styles.groupHead} aria-expanded={open}
                  aria-controls={bodyId} onClick={() => toggleGroup(group.level)}>
                  <span className={styles.groupDot} style={{ background: OWNERSHIP_COLOR[group.level] }} aria-hidden="true" />
                  <span className={styles.groupLabel}>{tr(OWNERSHIP_KEY[group.level])}</span>
                  <span className={styles.groupCount}>{group.total}</span>
                  <span className={styles.groupRule} aria-hidden="true" />
                  <Chevron open={open} />
                </button>
                <div id={bodyId} className={styles.groupBody} hidden={!open}>
                  {group.rows.map((svc) => (
                    <ServiceRow
                      key={svc.id}
                      t={tr}
                      idBase={idBase}
                      svc={svc}
                      level={group.level}
                      expanded={expanded === svc.id}
                      confirming={confirming?.id === svc.id ? confirming : null}
                      pending={pending}
                      result={opResult?.id === svc.id ? opResult : null}
                      onToggleDetail={() => setExpanded(expanded === svc.id ? null : svc.id)}
                      onAction={(action) => runAction(svc, action)}
                      onConfirm={(action) => confirmAction(svc, action)}
                      onCancel={() => setConfirming(null)}
                      scrollId={panelId}
                    />
                  ))}
                  {group.hidden > 0 ? (
                    <button type="button" className={styles.groupMore} data-dsh-sc="group-more"
                      aria-label={tr('card.more', { n: group.hidden }) + ' — ' + tr(OWNERSHIP_KEY[group.level])}
                      onClick={() => {
                        const source = groups.find((g) => g.level === group.level)
                        const nextLimit = nextGroupLimit(groupLimits[group.level])
                        const fullyLoaded = nextLimit >= group.total
                        setGroupLimits((prev) => ({
                          ...prev,
                          [group.level]: nextGroupLimit(prev[group.level]),
                        }))
                        setLoadAnnounce(tr('status.shown', {
                          shown: String(Math.min(nextLimit, group.total)),
                          total: String(group.total),
                        }))
                        // 最后一页加载后按钮会卸载：先把焦点移到新出现的首行，避免掉到 body
                        if (fullyLoaded) {
                          const firstNew = source?.rows[group.rows.length]
                          if (firstNew !== undefined) {
                            requestAnimationFrame(() => {
                              document.getElementById(`${idBase}-detail-btn-${firstNew.id}`)?.focus()
                            })
                          }
                        }
                      }}>
                      {tr('card.more', { n: group.hidden })}
                    </button>
                  ) : null}
                </div>
              </section>
            )
          })
        )}

      </div>

    </div>
  )
}

// =====================================================================
//  一行服务
// =====================================================================
interface ServiceRowProps {
  t: ConsoleT
  idBase: string
  svc: Service
  level: Ownership
  expanded: boolean
  confirming: ConfirmState | null
  pending: boolean
  result: OpResult | null
  onToggleDetail: () => void
  onAction: (action: 'stop' | 'restart') => void
  onConfirm: (action: 'stop' | 'restart') => void
  onCancel: () => void
  /** A1：当前可见 tabpanel 的 id（取消/完成后焦点回退到列表容器） */
  scrollId: string
}

function ServiceRow({
  t, idBase, svc, level, expanded, confirming, pending, result,
  onToggleDetail, onAction, onConfirm, onCancel, scrollId,
}: ServiceRowProps): React.ReactElement {
  const ports = uniquePorts(svc)
  const url = primaryUrl(svc)
  const controllable = !svc.protected
  // fail-closed：保护状态无法判定的进程也必须只读，并显式说明原因
  const protectionUnknown = svc.protectionUnknown === true
  const protectionLabel = protectionUnknown ? t('own.unverified') : t('own.protected')
  const subtitle = serviceSubtitle(svc)
  const command = svc.commandSummary ?? ''
  const copy = useClipboardCopy(command)
  const detailId = `${idBase}-detail-${svc.id}`
  const visiblePorts = ports.slice(0, 3)
  const hiddenPorts = ports.slice(3)
  const endpoints = listeningEndpoints(svc)
  // 端口/证据可能来自旧会话或被拦截的测试夹具：按不可信输入防御式读取
  const listeners = Array.isArray(svc.listeners) ? svc.listeners : []
  const evidence = Array.isArray(svc.ownershipEvidence) ? svc.ownershipEvidence : []

  // ---------- 确认条的焦点管理（WCAG 2.4.3 / 4.1.3） ----------
  const stopRef = React.useRef<HTMLButtonElement | null>(null)
  const restartRef = React.useRef<HTMLButtonElement | null>(null)
  const confirmRef = React.useRef<HTMLButtonElement | null>(null)
  const lastActionRef = React.useRef<'stop' | 'restart' | null>(null)
  const prevConfirming = React.useRef<ConfirmState | null>(null)
  const confirmText = confirming === null ? '' : t('confirm.txt', {
    name: svc.name,
    pid: String(svc.pid),
    action: confirming.action === 'stop' ? t('action.stop') : t('action.restart'),
  })
  // M3：确认框展示完整（已脱敏、有界）命令；重启前用户能核对自己将重放什么
  const confirmCmd = command === '' ? '' : t('confirm.cmd', { command })
  const confirmAnnounce = [confirmText, confirmCmd].filter((part) => part !== '').join(' ')
  React.useEffect(() => {
    const previous = prevConfirming.current
    prevConfirming.current = confirming
    if (confirming !== null) {
      // 确认条出现：焦点移入主按钮，读屏由下方常驻 live region 播报确认句
      requestAnimationFrame(() => confirmRef.current?.focus())
      return
    }
    if (previous !== null && !pending) {
      // 取消：焦点还给触发动作的按钮；行已消失时回退到列表容器
      requestAnimationFrame(() => {
        const button = lastActionRef.current === 'restart' ? restartRef.current : stopRef.current
        if (button !== null) { button.focus(); return }
        document.getElementById(scrollId)?.focus()
      })
    }
  }, [confirming, pending, scrollId])
  const startAction = (action: 'stop' | 'restart'): void => {
    lastActionRef.current = action
    onAction(action)
  }

  return (
    <div className={styles.svc} data-dsh-sc="row"
      data-dsh-sc-ownership={level}
      data-dsh-sc-ports={ports.join(', ')}
      data-dsh-sc-protected={svc.protected ? '' : undefined}>
      <div className={styles.svcTop}>
        <span className={styles.svcDot} style={{ background: OWNERSHIP_COLOR[level] }} aria-hidden="true" />
        <span className={styles.svcName} title={svc.name}>{svc.name}</span>
        {svc.protected ? (
          <span className={styles.svcLock} title={protectionLabel} role="img" aria-label={protectionLabel}>
            <LockIcon />
          </span>
        ) : null}
        {protectionUnknown ? (
          <span className={styles.svcBlocked} data-dsh-sc="protection-unknown">{protectionLabel}</span>
        ) : null}

        <span className={styles.svcPorts}>
          {visiblePorts.map((port) => {
            const listener = listeners.find((l) => l.port === port && typeof l.url === 'string' && l.url !== '')
            return listener !== undefined && listener.url ? (
              <Tooltip key={port} label={t('action.open') + ' localhost:' + String(port)}>
                <a className={styles.port} href={listener.url} target="_blank" rel="noreferrer"
                  aria-label={t('action.open') + ' localhost:' + String(port)}>
                  {port}<span className={styles.portArrow} aria-hidden="true">↗</span>
                </a>
              </Tooltip>
            ) : (
              <span key={port} className={styles.portStatic}>{port}</span>
            )
          })}
          {hiddenPorts.length > 0 ? (
            <Tooltip label={hiddenPorts.join(' · ')}>
              <span className={styles.portStatic} role="img" aria-label={hiddenPorts.join(', ')}>+{hiddenPorts.length}</span>
            </Tooltip>
          ) : null}
        </span>

        <span className={styles.svcActions}>
          {url === null ? null : (
            <Tooltip label={t('action.open')}>
              <a className={styles.act} href={url} target="_blank" rel="noreferrer"
                aria-label={t('action.open') + ' ' + svc.name}>
                <Glyph>
                  <path d="M9 3.5h3.5V7M12.5 3.5 7 9" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
                  <path d="M11.5 9.5v2a1.5 1.5 0 0 1-1.5 1.5H4.5A1.5 1.5 0 0 1 3 11.5V6a1.5 1.5 0 0 1 1.5-1.5h2" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
                </Glyph>
              </a>
            </Tooltip>
          )}
          {controllable ? (
            <Tooltip label={t('action.stop')}>
              <button type="button" className={styles.act + ' ' + styles.actDanger}
                ref={stopRef}
                aria-disabled={pending ? true : undefined}
                aria-label={t('action.stop') + ' ' + svc.name}
                onClick={() => { if (!pending) startAction('stop') }}>
                <Glyph><rect x="4.5" y="4.5" width="7" height="7" rx="1.6" stroke="currentColor" strokeWidth="1.4" /></Glyph>
              </button>
            </Tooltip>
          ) : null}
          {controllable && svc.restartable ? (
            <Tooltip label={t('action.restart')}>
              <button type="button" className={styles.act}
                ref={restartRef}
                aria-disabled={pending ? true : undefined}
                aria-label={t('action.restart') + ' ' + svc.name}
                onClick={() => { if (!pending) startAction('restart') }}>
                <Glyph>
                  <path d="M12.6 6.4A4.8 4.8 0 1 0 13 8.6" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
                  <path d="M12.9 3.1v3.5H9.4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
                </Glyph>
              </button>
            </Tooltip>
          ) : null}
          <Tooltip label={t('action.detail')}>
            <button type="button" className={styles.act}
              id={`${idBase}-detail-btn-${svc.id}`}
              aria-expanded={expanded}
              aria-controls={detailId}
              aria-label={t('action.detail') + ' ' + svc.name}
              onClick={onToggleDetail}>
              <Chevron open={expanded} />
            </button>
          </Tooltip>
        </span>
      </div>

      <div className={styles.svcMeta}>
        <span className={styles.pid}>pid {svc.pid}</span>
        <span className={styles.metaSep} aria-hidden="true">·</span>
        <span className={styles.svcPath} title={svc.cwd ?? subtitle}>{subtitle}</span>
      </div>

      {/* 常驻 live region：确认条出现/清理时播报确认句（role=group 本身不是 live） */}
      <span role="status" aria-live="polite" className={styles.srOnly}>{confirmAnnounce}</span>

      {confirming === null ? null : (
        <div className={styles.confirm} role="group"
          aria-label={confirmAnnounce}>
          <span className={styles.confirmIcon} aria-hidden="true"><WarningIcon /></span>
          <span className={styles.confirmBody}>
            <span className={styles.confirmTxt}>{confirmText}</span>
            {confirmCmd === '' ? null : (
              <span className={styles.confirmCmd} data-dsh-sc="confirm-command">{confirmCmd}</span>
            )}
          </span>
          <span className={styles.confirmActions}>
            <Button variant="primary" size="sm" ref={confirmRef}
              aria-disabled={pending ? true : undefined}
              onClick={() => { if (!pending) onConfirm(confirming.action) }}>
              {pending ? t('action.pending') : t('action.confirm')}
            </Button>
            <Button variant="outline" size="sm" onClick={() => { if (!pending) onCancel() }}>{t('action.cancel')}</Button>
          </span>
        </div>
      )}

      {result === null ? null : (
        <div className={styles.result} data-ok={result.ok ? '' : undefined}
          role={result.ok ? 'status' : 'alert'}>
          <span className={styles.resultMark} aria-hidden="true">{result.ok ? '✓' : '✕'}</span>
          <span>{result.text}</span>
        </div>
      )}

      <div className={styles.inspector} id={detailId} role="region"
        aria-label={t('detail.title')} hidden={!expanded}>
        <div className={styles.inspectHead}>
          <span className={styles.inspectTitle}>{t('detail.title')}</span>
          {command === '' ? null : (
            <button type="button" className={styles.copyBtn} onClick={copy.onCopy} title={t('detail.copyCommand')}>
              <CopyIcon />
              <span>{copy.copied ? t('result.copied') : t('detail.copyCommand')}</span>
            </button>
          )}
        </div>
        <dl className={styles.facts}>
          <dt>{t('svc.command')}</dt>
          <dd className={styles.wrapMono}>{command === '' ? '—' : command}</dd>
          <dt>{t('svc.cwd')}</dt>
          <dd className={styles.wrapMono}>{svc.cwd ?? '—'}</dd>
          <dt>{t('detail.process')}</dt>
          <dd className={styles.mono}>
            PID {svc.pid} · PGID {String(svc.processGroupId ?? '—')} · PPID {String(svc.parentPid ?? '—')}
          </dd>
          <dt>{t('detail.started')}</dt>
          <dd>{formatStartedAt(svc.startedAt)}</dd>
          <dt>{t('detail.serviceId')}</dt>
          <dd className={styles.mono}>{svc.id}</dd>
        </dl>
        <div className={styles.endpointBlock}>
          <div className={styles.evidenceTitle}>{t('svc.ports')}</div>
          <div className={styles.endpointList}>
            {endpoints.length === 0 ? <span className={styles.evidenceItem}>—</span> : endpoints.map((endpoint) => (
              endpoint.url === null ? (
                <span key={endpoint.port} className={styles.portStatic}>
                  {endpoint.host === '' ? ':' + String(endpoint.port) : endpoint.host + ':' + String(endpoint.port)}
                </span>
              ) : (
                <a key={endpoint.port} className={styles.port} href={endpoint.url} target="_blank" rel="noreferrer"
                  aria-label={t('action.open') + ' localhost:' + String(endpoint.port)}>
                  {endpoint.port}<span className={styles.portArrow} aria-hidden="true">↗</span>
                </a>
              )
            ))}
          </div>
        </div>
        <div className={styles.evidence}>
          <div className={styles.evidenceTitle}>{t('detail.evidence')}</div>
          {evidence.length === 0 ? (
            <div className={styles.evidenceItem}>—</div>
          ) : (
            <ul className={styles.evidenceList}>
              {evidence.map((ev, i) => (
                <li key={i} className={styles.evidenceItem}>{ev}</li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  )
}
