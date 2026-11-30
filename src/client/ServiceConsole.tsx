/**
 * dsh-service-console — 控制台内容组件（rc.5 右侧栏 tab 版）
 *
 * 结构（M1 迁移后）:
 * - `ServiceConsoleTab`：tab 内容体（工具条 + 服务列表 + 详情 + Toast）。
 *   面板的边框/拖拽/停靠/焦点/关闭由右侧栏拥有，这里只画内容。
 * - `ServiceConsoleEntry`：header 入口按钮，点击由侧栏打开 tab。
 * - `ServiceConsoleSettings` / `ServiceConsoleIcon`：全局设置页与其导航图标。
 *
 * i18n：组件从 slot 注册项的 `locale:` 拿到框架合成的 `t`（按 namespace 类型化），
 * 语言切换由渲染器按 locale revision 重渲染，不需要手动订阅。
 * API：fetch 直连 webServer JSON 路由（不走 host.call / LLM）。
 */
import * as React from 'react'
import { Button, Input, SegmentedControl, StateDot, Switch, Tag, Toast }
  from '@deepseek-ai/dsh-client-ui-primitives'
import styles from './service-console.module.css'
import type { ConsoleKey } from './dictionaries'
import type { Translate } from './i18n'
import { api, type Envelope } from './api'
import { OWNERSHIP_COLOR, OWNERSHIP_KEY, OWNERSHIP_TONE, ownershipLevel } from './service-list-view'

/** rc.5 框架注入的 namespace 翻译函数（注册项声明 `locale:` 后出现在 props 上） */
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

// Host API 与归属映射是面板/卡片共用的单一真相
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
  /** 宿主扫描预算（毫秒）：客户端可见超时与之一致 */
  scanTimeoutMs: number
}
const SCOPE_VALUES = ['conversation', 'workspace', 'machine'] as const

const SCOPE_KEY: Record<ServiceScope, ConsoleKey> = {
  conversation: 'scope.conversation',
  workspace: 'scope.workspace',
  machine: 'scope.machine',
}
const DEFAULT_CONFIG_UI: ConfigData = { refreshInterval: 5000, defaultScope: 'workspace', gracefulTimeout: 3000, showUnknown: true, forceKill: false, scanTimeoutMs: 8000 }

// =====================================================================
//  Header 入口按钮（点击由侧栏打开 tab；入口与 tab 共享同一份侧栏状态）
// =====================================================================
export function ServiceConsoleEntry({ t, openConsole }: { t: ConsoleT; openConsole: () => void }): React.ReactElement {
  return (
    <button type="button" className={styles.headerBtn}
      data-dsh-sc="entry"
      onClick={openConsole} title={t('entry.tip')} aria-label={t('entry.tip')}>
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
//  设置页（注册到 DSH settings.section：全局，无会话也能改配置）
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
  if (!config) return <div className={styles.setPage} data-dsh-sc="settings"><div className={styles.note}>{tr('status.loading')}</div></div>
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
        <Switch checked={config.showUnknown} label={tr('settings.showUnknown')}
          onChange={(next) => updateConfig({ showUnknown: next })} />
      </div>
      <div className={styles.setRow}>
        <div className={styles.setInfo}>
          <div className={styles.setLabel}>{tr('settings.forceKill')}</div>
          <div className={styles.setCap}>{tr('settings.forceKill.desc')}</div>
        </div>
        <Switch checked={config.forceKill} label={tr('settings.forceKill')}
          onChange={(next) => updateConfig({ forceKill: next })} />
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
//  控制台 tab 内容体（右侧栏拥有面板外壳，这里只有工具条 + 列表 + 详情）
// =====================================================================
export interface ConsoleTabProps {
  t: ConsoleT
  /** 调用方会话 id（注入自框架的 session 作用域 inject face） */
  sessionId: string
  /** tab 是否可见（侧栏折叠 / 后台会话时为 false）——不可见时停止扫描与轮询 */
  visible: boolean
}

export function ServiceConsoleTab({ t, sessionId, visible }: ConsoleTabProps): React.ReactElement {
  const tr = t
  // 每个 tab 实例一份 id 基座：同一会话可能在两个 pane 里各有一个控制台
  // （dock split / float），常量 id 会重复并让 aria-* 指错面板。
  const idBase = React.useId()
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
  // 确认/取消后把焦点还给该行的「详情」按钮（触发按钮在确认行出现时不会卸载）
  const focusAfter = (rowId: string): void => {
    requestAnimationFrame(() => {
      document.getElementById(`${idBase}-detail-btn-${rowId}`)?.focus()
    })
  }

  // 定时器清理
  React.useEffect(() => () => { timeoutRef.current?.() }, [])

  // 加载配置（挂载即读；defaultScope 仅在用户未手动切换时生效）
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
    setView((v) => ({ phase: 'scanning', at, data: v.data, err: null }))
    timeoutRef.current?.()
    const budget = config?.scanTimeoutMs ?? 8000
    timeoutRef.current = timerCtx?.timeout(() => {
      setView((v) => (v.phase === 'scanning' ? { phase: 'timeout', at, data: v.data, err: 'timeout' } : v))
    }, budget) ?? null
    api<Envelope<ScanData>>('services/scan', { sessionId })
      .then((res) => {
        timeoutRef.current?.()
        timeoutRef.current = null
        if (res?.ok === false) {
          // M9：扫描失败是「明确错误」，不是「本机没有服务」
          const code = res.error?.code ?? ''
          setView({ phase: 'error', at, data: null, err: trError(tr, code, res.error?.message ?? tr('status.error')) })
          return
        }
        setView({ phase: 'done', at, data: res?.data ?? null, err: null })
      })
      .catch((e: Error) => { timeoutRef.current?.(); timeoutRef.current = null; setView({ phase: 'error', at, data: null, err: String(e?.message || e) }) })
  }, [sessionId, config?.scanTimeoutMs])

  React.useEffect(() => { if (visible && view.phase === 'idle') scan() }, [visible, scan, view.phase])

  // 自动轮询（FR-07）：仅在 tab 可见时按 refreshInterval 重扫；扫描进行中不叠新定时器
  React.useEffect(() => {
    if (!config || !visible) return
    if (!config.refreshInterval || view.phase === 'scanning') return
    const cancel = timerCtx?.timeout(() => scan(), config.refreshInterval)
    return () => { cancel?.() }
  }, [config, visible, view.phase, scan])

  // ---------- 操作 ----------
  const runAction = (svc: Service, action: string): void => {
    if (pending) return
    setConfirming({ id: svc.id, action }); setOpResult(null)
  }
  const confirmAction = (svc: Service, action: string): void => {
    if (pending) return
    setPending(true)
    setConfirming(null)
    focusAfter(svc.id)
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
        const text = tr('status.rpcError')
        setOpResult({ id: svc.id, ok: false, text })
        showToast(text)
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

  return (
    <div className={styles.console}
      data-dsh-sc="panel"
      data-dsh-sc-phase={view.phase}
      data-dsh-sc-session={sessionId}>
      {toast ? (
        <Toast key={toast.seq} text={toast.text} tone={toast.tone} onDone={() => setToast(null)} />
      ) : null}
      <div className={styles.toolbar}>
        <SegmentedControl
          id={idBase + '-scope'}
          label={tr('scope.filter')}
          value={scope}
          options={SCOPE_VALUES.map((s) => ({ value: s, label: tr(SCOPE_KEY[s]) }))}
          onChange={(next) => { scopeTouched.current = true; setScope(next) }}
        />
        <ButtonRefresh t={tr} onClick={scan} />
      </div>
      <div className={styles.filterRow}>
        <Input className={styles.filter} type="text" value={query}
          aria-label={tr('search.ph')} placeholder={tr('search.ph')}
          onChange={(e) => setQuery(e.target.value)} />
        {query !== '' ? (
          <button type="button" className={styles.filterClear} onClick={() => setQuery('')}
            title={tr('action.cancel')} aria-label={tr('action.cancel')}>
            <svg viewBox="0 0 16 16" width={12} height={12}><path d="M4 4l8 8M12 4l-8 8" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" /></svg>
          </button>
        ) : null}
      </div>
      <div className={styles.hintLine}>
        <StateDot state={view.phase === 'error' || view.phase === 'timeout' ? 'error' : view.phase === 'scanning' ? 'ongoing' : 'done'} />
        <span className={scope === 'machine' ? styles.hintWarn : undefined}>
          {scope === 'machine' ? '⚠ ' + tr('scope.machineWarn') : tr('panel.subtitle')}
        </span>
      </div>
      <div id={idBase + '-scope-' + scope + '-panel'} role="tabpanel"
        aria-labelledby={idBase + '-scope-' + scope} className={styles.scroll}
        aria-busy={view.phase === 'scanning'}>
        <div role="status" aria-live="polite">
        {view.phase === 'scanning' ? (
          <div className={styles.note}><span className={styles.spin} />{tr('status.scanning')}</div>
        ) : view.phase === 'error' || view.phase === 'timeout' ? (
          <div className={styles.noteErr}>{tr('status.error')}: {view.err}</div>
        ) : null}
        </div>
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
                  <span className={styles.rowDot} style={{ color: badgeColor }} aria-hidden="true">●</span>
                  <span className={styles.rowName}>{svc.name}</span>
                  <span className={styles.rowMeta}>:{ports} · pid {svc.pid}</span>
                  <Tag tone={OWNERSHIP_TONE[level]}>{tr(badgeKey)}</Tag>
                  {svc.restartable ? <Tag tone="success">{tr('svc.restartable')}</Tag> : null}
                  {url ? (
                    <a className={styles.rowAct} href={url} target="_blank" rel="noreferrer"
                      title={url} onClick={(e) => e.stopPropagation()}>
                      <svg viewBox="0 0 16 16" width={12} height={12}><path d="M6.5 3.5h-3a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1v-3M9 2.5h4.5V7M13.5 2.5L7.5 8.5" fill="none" stroke="currentColor" strokeWidth={1.3} strokeLinecap="round" strokeLinejoin="round" /></svg>
                    </a>
                  ) : null}
                  <span className={styles.spacer} />
                  {canControl ? (
                    <button type="button" className={styles.rowBtn}
                      aria-label={tr('action.stop') + ' ' + svc.name}
                      onClick={(e) => { e.stopPropagation(); runAction(svc, 'stop') }}>
                      {isConfirming && confirming!.action === 'stop' ? tr('confirm.stop') : tr('action.stop')}
                    </button>
                  ) : null}
                  {svc.restartable && canControl ? (
                    <button type="button" className={styles.rowBtn}
                      aria-label={tr('action.restart') + ' ' + svc.name}
                      onClick={(e) => { e.stopPropagation(); runAction(svc, 'restart') }}>
                      {isConfirming && confirming!.action === 'restart' ? tr('confirm.restart') : tr('action.restart')}
                    </button>
                  ) : null}
                  <button type="button" className={styles.rowBtn}
                    id={idBase + '-detail-btn-' + svc.id}
                    aria-expanded={expanded === svc.id}
                    aria-controls={idBase + '-detail-' + svc.id}
                    aria-label={tr('action.detail') + ' ' + svc.name}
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
                  <div className={styles.confirmRow} role="group" aria-label={tr('confirm.txt', { name: svc.name, pid: String(svc.pid), action: confirming!.action === 'stop' ? tr('action.stop') : tr('action.restart') })}>
                    <span className={styles.confirmTxt}>
                      {tr('confirm.txt', { name: svc.name, pid: String(svc.pid), action: confirming!.action === 'stop' ? tr('action.stop') : tr('action.restart') })}
                    </span>
                    <Button variant="primary" size="sm" disabled={pending}
                      onClick={() => confirmAction(svc, confirming!.action)}>
                      {pending ? tr('action.pending') : tr('action.confirm')}
                    </Button>
                    <Button variant="outline" size="sm"
                      onClick={() => { setConfirming(null); focusAfter(svc.id) }}>{tr('action.cancel')}</Button>
                  </div>
                ) : null}
                <div className={styles.detailBox} id={idBase + '-detail-' + svc.id} role="region"
                  aria-label={tr('detail.title')} hidden={expanded !== svc.id}>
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
              </div>
            )
          })
        )}
      </div>
      {SCOPE_VALUES.filter((s) => s !== scope).map((s) => (
        <div key={s} id={idBase + '-scope-' + s + '-panel'} role="tabpanel"
          aria-labelledby={idBase + '-scope-' + s} hidden />
      ))}
    </div>
  )
}

/** 刷新按钮（小、无文案，供工具条复用） */
function ButtonRefresh({ t, onClick }: { t: ConsoleT; onClick: () => void }): React.ReactElement {
  return (
    <button type="button" className={styles.icoBtn} onClick={onClick}
      title={t('status.lastScan')} aria-label={t('status.lastScan')}>
      <svg viewBox="0 0 16 16" width={14} height={14}><path d="M13.5 8a5.5 5.5 0 1 1-1.61-3.89M13.5 1.5v3h-3" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" /></svg>
    </button>
  )
}
