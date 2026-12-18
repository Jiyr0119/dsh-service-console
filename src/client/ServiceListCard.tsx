/**
 * service_list 的聊天卡片（`tool.call.toolview`，keyed by wire tool name）
 *
 * 数据来自工具 `output.presentationMeta`（随会话日志持久化 → 视为不可信），
 * 投影成视图模型由纯函数 `projectServiceListMeta` 完成；任何坏形状都回退成
 * 纯文本行，**绝不抛错**——toolview 抛错会让该 key 粘性空白。
 *
 * 交互约束（与面板同一语义，不新增策略）：
 * - 受保护目标只读；「重启」还要求 meta 里的 `restartable`（无安全启动记录不提供）；
 * - 停止/重启二次确认 + 在途去重；错误码走词典；
 * - 卡片是一次调用的**快照**，不轮询；折叠状态由平台的 `useDisclosure` 拥有。
 */
import * as React from 'react'
import { Button, DisclosureRow, Tag, Toast } from '@deepseek-ai/dsh-client-ui-primitives'
import type { PropsLocale } from '@deepseek-ai/dsh-client-ui-slots'
import type { ToolCallViewProps } from '@deepseek-ai/dsh-client-ui-tool/client'
import { api, type Envelope } from './api'
import css from './service-list-card.module.css'
import type { ConsoleT } from './ServiceConsole'
import {
  OWNERSHIP_COLOR,
  OWNERSHIP_KEY,
  OWNERSHIP_TONE,
  canControlService,
  projectServiceListMeta,
  serviceListPorts,
  type ServiceListRow,
} from './service-list-view'

export type ServiceListCardProps = ToolCallViewProps & PropsLocale<'dsh-service-console'> & {
  /** 会话作用域 inject face 注入（M3：重启只允许当前会话台账） */
  sessionId?: string
}

/** 结果态的纯文本兜底：把模型面 content 拼成一段（旧会话没有 meta 时走这里） */
function contentText(content: unknown): string {
  if (!Array.isArray(content)) return ''
  const parts: string[] = []
  for (const item of content) {
    if (typeof item === 'object' && item !== null && (item as { type?: unknown }).type === 'text') {
      const text = (item as { text?: unknown }).text
      if (typeof text === 'string' && text !== '') parts.push(text)
    }
  }
  return parts.join('\n')
}

/** 动态错误码 → 词典键（err.<CODE>），未收录回退 */
function errorText(t: ConsoleT, code: string, fallback: string): string {
  if (code === '') return fallback
  const key = ('err.' + code) as Parameters<ConsoleT>[0]
  const s = t(key)
  return s === key ? fallback : s
}

/** 小监视器图标（DisclosureRow 的 leading 位） */
function CardGlyph(): React.ReactElement {
  return (
    <svg viewBox="0 0 16 16" width={14} height={14} aria-hidden="true" fill="none">
      <rect x={2.25} y={3.25} width={11.5} height={8.5} rx={2} stroke="currentColor" strokeWidth={1.3} />
      <path d="M5 6.25 6.9 7.75 5 9.25" stroke="currentColor" strokeWidth={1.3} strokeLinecap="round" strokeLinejoin="round" />
      <path d="M8.4 9.25H11" stroke="currentColor" strokeWidth={1.3} strokeLinecap="round" />
    </svg>
  )
}

export function ServiceListCard(props: ServiceListCardProps): React.ReactElement {
  const { t, phase } = props
  // 平台的折叠状态：每次调用独立，随外层 Turn 重置（必须在任何 early return 之前无条件调用）
  const disclosure = props.useDisclosure()
  const [confirming, setConfirming] = React.useState<{ id: string; action: 'stop' | 'restart' } | null>(null)
  const [opResult, setOpResult] = React.useState<{ id: string; ok: boolean; text: string } | null>(null)
  const [pending, setPending] = React.useState(false)
  const [toast, setToast] = React.useState<{ seq: number; text: string; tone?: 'success' } | null>(null)
  const toastSeq = React.useRef(0)

  const showToast = (text: string, tone?: 'success'): void => {
    setToast({ seq: ++toastSeq.current, text, tone })
  }

  const confirmAction = (row: ServiceListRow, action: 'stop' | 'restart'): void => {
    if (pending) return
    setPending(true)
    setConfirming(null)
    api<Envelope<{ result?: string }>>('services/' + action, { serviceId: row.id, sessionId: props.sessionId })
      .then((res) => {
        const ok = res?.ok === true
        const text = ok
          ? action === 'stop'
            ? t('result.stopped')
            : t('result.restarted')
          : errorText(t, res?.error?.code ?? '', res?.error?.message ?? t('result.error'))
        setOpResult({ id: row.id, ok, text })
        showToast(text, ok ? 'success' : undefined)
      })
      .catch((error: unknown) => {
        const text = String((error as Error)?.message ?? error)
        setOpResult({ id: row.id, ok: false, text })
        showToast(text)
      })
      .finally(() => setPending(false))
  }

  const toastNode = toast === null ? null : (
    <Toast key={toast.seq} text={toast.text} tone={toast.tone} onDone={() => setToast(null)} />
  )

  // ---------- 未完成阶段：一句话状态（不渲染快照） ----------
  if (phase !== 'result') {
    return (
      <div className={css.card} data-dsh-sc="card" data-dsh-sc-phase={phase}>
        {toastNode}
        <div className={css.summary}>{t('status.scanning')}</div>
      </div>
    )
  }

  // ---------- 调用失败：先判错误，再谈快照 ----------
  if (props.block.isError) {
    const text = contentText(props.block.content)
    return (
      <div className={css.card} data-dsh-sc="card" data-dsh-sc-phase="result" data-dsh-sc-error="true">
        {toastNode}
        <div className={css.summary}>{t('status.error')}</div>
        {text === '' ? null : <pre className={css.text}>{text}</pre>}
      </div>
    )
  }

  // ---------- 旧会话 / 坏 meta：纯文本兜底 ----------
  const model = projectServiceListMeta(props.block.meta)
  if (model === null) {
    const text = contentText(props.block.content)
    return (
      <div className={css.card} data-dsh-sc="card" data-dsh-sc-phase="result" data-dsh-sc-fallback="true">
        {toastNode}
        {text === '' ? <div className={css.summary}>{t('svc.noSvc')}</div> : <pre className={css.text}>{text}</pre>}
      </div>
    )
  }

  // ---------- 卡片 ----------
  const ports = serviceListPorts(model)
  const protectedCount = model.rows.filter((row) => row.protected).length
  const summary = t('card.summary', { count: model.count, total: model.total })
  return (
    <div className={css.card} data-dsh-sc="card" data-dsh-sc-phase="result" data-dsh-sc-count={model.rows.length}>
      {toastNode}
      <DisclosureRow
        icon={<CardGlyph />}
        title={summary}
        open={disclosure.expanded}
        expandable={model.rows.length > 0}
        onToggle={disclosure.toggle}
        expandOnRowClick
        keepContentWhenOpen
        collapsedContent={ports === '' ? null : <span className={css.summary}>{ports}</span>}
        headerAccessory={(
          <span className={css.accessory}>
            {protectedCount > 0 ? <Tag tone="outline">{t('own.protected')} {protectedCount}</Tag> : null}
            <button type="button" className={css.openConsole}
              onClick={() => { window.dispatchEvent(new Event('dsh-service-console:open')) }}>
              {t('entry.tip')}
            </button>
          </span>
        )}
      >
        {model.rows.length === 0 ? <div className={css.empty}>{t('svc.noSvc')}</div> : null}
        {model.rows.map((row) => {
          const color = OWNERSHIP_COLOR[row.ownership]
          const isConfirming = confirming?.id === row.id
          const result = opResult?.id === row.id ? opResult : null
          const controllable = canControlService(row)
          return (
            <div key={row.id} className={css.row} data-dsh-sc="card-row"
              data-dsh-sc-ownership={row.ownership} data-dsh-sc-ports={row.ports}>
              <div className={css.rowMain}>
                <span className={css.dot} style={{ background: color }} aria-hidden="true" />
                <span className={css.name}>{row.name}</span>
                {row.ports === '' ? null : <span className={css.meta}>:{row.ports}</span>}
                <Tag tone={OWNERSHIP_TONE[row.ownership]}>{t(OWNERSHIP_KEY[row.ownership])}</Tag>
                {row.protectionUnknown === true ? <Tag tone="outline">{t('own.unverified')}</Tag> : null}
                {row.url === null ? null : (
                  <a className={css.link} href={row.url} target="_blank" rel="noreferrer"
                  aria-label={t('action.open') + ' ' + row.name} title={row.url}>
                    {t('action.open')}
                  </a>
                )}
                <span className={css.spacer} />
                {controllable ? (
                  <button type="button" className={css.action} disabled={pending}
                    aria-label={t('action.stop') + ' ' + row.name}
                    onClick={() => { setConfirming({ id: row.id, action: 'stop' }); setOpResult(null) }}>
                    {isConfirming && confirming.action === 'stop' ? t('confirm.stop') : t('action.stop')}
                  </button>
                ) : null}
                {controllable && row.restartable ? (
                  <button type="button" className={css.action} disabled={pending}
                    aria-label={t('action.restart') + ' ' + row.name}
                    onClick={() => { setConfirming({ id: row.id, action: 'restart' }); setOpResult(null) }}>
                    {isConfirming && confirming.action === 'restart' ? t('confirm.restart') : t('action.restart')}
                  </button>
                ) : null}
              </div>
              {controllable && isConfirming ? (
                <div className={css.confirmRow}>
                  <span className={css.confirmTxt}>
                    {t('card.confirm', {
                      name: row.name,
                      action: confirming.action === 'stop' ? t('action.stop') : t('action.restart'),
                    })}
                  </span>
                  <Button variant="primary" size="sm" disabled={pending}
                    onClick={() => confirmAction(row, confirming.action)}>
                    {pending ? t('action.pending') : t('action.confirm')}
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => setConfirming(null)}>
                    {t('action.cancel')}
                  </Button>
                </div>
              ) : null}
              {result === null ? null : (
                <div className={result.ok ? css.okText : css.error}>
                  {(result.ok ? '✅ ' : '⛔ ') + result.text}
                </div>
              )}
            </div>
          )
        })}
        {model.truncated > 0 ? <div className={css.more}>{t('card.more', { n: model.truncated })}</div> : null}
      </DisclosureRow>
    </div>
  )
}
