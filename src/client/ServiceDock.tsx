/**
 * 会话「后台服务」dock（`conversation.input.dock`，输入框正上方的会话级面板）
 *
 * 目标（0.13.0）：把「本次对话启动了哪些后台服务」常驻在对话里，并允许
 * **直接停止/重启**——走 fetch 直连 Host 路由，不产生模型回合、不消耗 token。
 * 与 WorkBuddy 的「后台任务」是同一种交互：不看侧栏、不叫模型，点一下就停。
 *
 * 数据与归属：
 * - `/dsh-sc/api/services/scan` 带 `sessionId`，宿主按台账 `sessionKey` 只把
 *   本会话启动的服务标成 `conversation-confirmed`；这里只渲染这一档。
 * - 每次动作后立即重扫；平时 10s（展开）/30s（折叠）轮询，页面隐藏时停。
 * - 服务取消（停止成功）后行自然消失，无需模型确认。
 *
 * 安全语义与面板/卡片完全一致（不新增策略）：
 * 受保护只读；重启要求 `restartable`；二次确认；在途去重；错误码走词典。
 */
import * as React from 'react'
import { StateDot, Tooltip } from '@deepseek-ai/dsh-client-ui-primitives'
import styles from './service-console.module.css'
import { api, type Envelope } from './api'
import { scheduleDockInterval } from './client-timer'
import type { ConsoleT } from './ServiceConsole'
import type { ConsoleKey } from './dictionaries'
import {
  selectSessionServices,
  summarizeSessionServices,
  type ScanServiceLike,
} from './service-list-view'

/** 折叠态轮询：环境提示够用，且不让 lsof 跑得太勤 */
export const DOCK_POLL_COLLAPSED_MS = 30_000
/** 展开态轮询：用户正在看/操作，10s 一次 */
export const DOCK_POLL_EXPANDED_MS = 10_000
/** 动作结果提示停留时长 */
export const DOCK_NOTICE_MS = 4_000

/** 动态错误码 → 词典键（err.<CODE>），未收录回退 fallback */
function errorText(t: ConsoleT, code: string, fallback: string): string {
  if (code === '') return fallback
  const key = ('err.' + code) as ConsoleKey
  const s = t(key)
  return s === key ? fallback : s
}

function openConsole(): void {
  window.dispatchEvent(new Event('dsh-service-console:open'))
}

/** 小显示器图标（与侧栏 / 卡片同一图形语言） */
function DockGlyph(): React.ReactElement {
  return (
    <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" fill="none">
      <rect x="2.25" y="3.25" width="11.5" height="8.5" rx="2" stroke="currentColor" strokeWidth="1.3" />
      <path d="M5 6.25 6.9 7.75 5 9.25" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M8.4 9.25H11" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  )
}

function Chevron({ open }: { open: boolean }): React.ReactElement {
  return (
    <svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true" fill="none" className={styles.dockChevron}>
      <path
        d={open ? 'M4 10l4-4 4 4' : 'M4 6l4 4 4-4'}
        stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"
      />
    </svg>
  )
}

export interface ServiceDockProps {
  t: ConsoleT
  /** 会话作用域 inject face 注入 */
  sessionId: string
}

export function ServiceDock({ t, sessionId }: ServiceDockProps): React.ReactElement | null {
  const [rows, setRows] = React.useState<ScanServiceLike[] | null>(null)
  const [expanded, setExpanded] = React.useState(false)
  const [confirming, setConfirming] = React.useState<{ id: string; action: 'stop' | 'restart' } | null>(null)
  const [pendingId, setPendingId] = React.useState<string | null>(null)
  const [notice, setNotice] = React.useState<{ seq: number; text: string; ok: boolean } | null>(null)
  const seq = React.useRef(0)
  const dockToggleRef = React.useRef<HTMLButtonElement | null>(null)
  const confirmRef = React.useRef<HTMLButtonElement | null>(null)
  const actionRefs = React.useRef(new Map<string, HTMLButtonElement>())
  const lastActionRef = React.useRef<{ id: string; action: 'stop' | 'restart' } | null>(null)
  const prevConfirming = React.useRef<typeof confirming>(null)

  const load = React.useCallback((): void => {
    if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return
    api<Envelope<{ services?: unknown }>>('services/scan', { sessionId })
      .then((res) => {
        if (res?.ok === false) {
          // 扫描失败保留上一份快照（短暂故障不清空正在看的面板）；首次失败则不渲染
          setRows((prev) => prev)
          return
        }
        setRows(selectSessionServices(res?.data?.services))
      })
      .catch(() => { /* 网络抖动：保留快照 */ })
  }, [sessionId])

  // 会话切换：清空并重新扫描
  React.useEffect(() => {
    setRows(null)
    setExpanded(false)
    setConfirming(null)
    setPendingId(null)
    setNotice(null)
    load()
    return () => { /* interval 由下面的 effect 管理 */ }
  }, [sessionId, load])

  // 轮询：展开时快、折叠时慢；页面隐藏跳过，回到前台立即补扫
  React.useEffect(() => {
    const interval = expanded ? DOCK_POLL_EXPANDED_MS : DOCK_POLL_COLLAPSED_MS
    const cancel = scheduleDockInterval(load, interval)
    const onVisible = (): void => { if (document.visibilityState === 'visible') load() }
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      cancel()
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [expanded, load])

  // 确认条焦点：出现 → 移入主按钮；取消/完成 → 还给原动作按钮；行消失 → 回到 dock 头
  React.useEffect(() => {
    const previous = prevConfirming.current
    prevConfirming.current = confirming
    if (confirming !== null) {
      requestAnimationFrame(() => confirmRef.current?.focus())
      return
    }
    if (previous === null) return
    requestAnimationFrame(() => {
      const last = lastActionRef.current
      const button = last === null ? undefined : actionRefs.current.get(last.id + ':' + last.action)
      if (button !== undefined) { button.focus(); return }
      dockToggleRef.current?.focus()
    })
  }, [confirming])

  // 没有本会话服务：完全不渲染（不占位、不抢焦点）
  if (rows === null || rows.length === 0) return null

  const summary = summarizeSessionServices(rows)
  const runAction = (row: ScanServiceLike, action: 'stop' | 'restart'): void => {
    if (pendingId !== null) return
    lastActionRef.current = { id: row.id, action }
    setConfirming({ id: row.id, action })
    setNotice(null)
  }

  const confirmAction = (row: ScanServiceLike, action: 'stop' | 'restart'): void => {
    if (pendingId !== null) return
    setPendingId(row.id)
    // 确认条保持挂载到操作结束：确认按钮不因 pending 被卸载而丢焦点
    api<Envelope<{ result?: string }>>('services/' + action, { serviceId: row.id, sessionId })
      .then((res) => {
        const ok = res?.ok === true
        const text = ok
          ? action === 'stop'
            ? t('dock.stopped', { name: row.name })
            : t('dock.restarted', { name: row.name })
          : t('dock.failed', {
            message: errorText(t, res?.error?.code ?? '', res?.error?.message ?? t('result.error')),
          })
        setNotice({ seq: ++seq.current, text, ok })
        load()
      })
      .catch((error: unknown) => {
        const text = t('dock.failed', { message: String((error as Error)?.message ?? error) })
        setNotice({ seq: ++seq.current, text, ok: false })
      })
      .finally(() => {
        setPendingId(null)
        setConfirming(null)
      })
  }

  // 确认句播报：role=group 不是 live，用常驻 polite 区域让读屏知道二次确认已出现
  const confirmingRow = confirming === null ? null : rows.find((row) => row.id === confirming.id) ?? null
  const confirmAnnounce = confirming === null || confirmingRow === null
    ? ''
    : actionText(t, confirmingRow.name, confirming.action)

  return (
    <section className={styles.dock} data-dsh-sc="dock" data-dsh-sc-count={rows.length} aria-label={t('dock.title')}>
      <div className={styles.dockHead}>
        <button
          type="button"
          ref={dockToggleRef}
          className={styles.dockToggle}
          aria-expanded={expanded}
          onClick={() => setExpanded((v) => !v)}
        >
          <span className={styles.dockLead} aria-hidden="true"><DockGlyph /></span>
          <span className={styles.dockTitle}>{t('dock.title')}</span>
          <span className={styles.dockCount} aria-hidden="true">{summary.count}</span>
          <span className={styles.dockSummary}>
            {summary.ports === '' ? null : <span className={styles.dockPorts}>{summary.ports}</span>}
          </span>
          <Chevron open={expanded} />
        </button>
        <button type="button" className={styles.dockOpen} onClick={openConsole} title={t('dock.open')}>
          {t('dock.openShort')}
        </button>
      </div>

      <span role="status" aria-live="polite" className={styles.srOnly}>{confirmAnnounce}</span>

      {notice === null ? null : (
        <div className={styles.dockNotice} data-ok={notice.ok ? '' : undefined} role="status">
          {notice.text}
        </div>
      )}

      {expanded ? (
        <ul className={styles.dockList} aria-label={t('dock.title')}>
          {rows.map((row) => {
            const isConfirming = confirming?.id === row.id
            const isPending = pendingId === row.id
            return (
              <li key={row.id} className={styles.dockRow} data-dsh-sc="dock-row" data-dsh-sc-id={row.id}>
                <StateDot state={row.protected ? 'idle' : 'done'} size={7} />
                <span className={styles.dockName} title={row.name}>{row.name}</span>
                {row.url === null ? null : (
                  <Tooltip label={t('action.open') + ' ' + row.name}>
                    <a
                      className={styles.port}
                      href={row.url}
                      target="_blank"
                      rel="noreferrer noopener"
                      aria-label={t('action.open') + ' ' + row.name}
                      title={row.url}
                    >
                      {row.ports.split(',')[0]?.trim()}<span className={styles.portArrow} aria-hidden="true">↗</span>
                    </a>
                  </Tooltip>
                )}
                {row.pid > 0 ? <span className={styles.dockMeta}>pid {row.pid}</span> : null}
                <span className={styles.dockSpacer} />
                {isConfirming ? (
                  <span className={styles.dockConfirm} role="group" aria-label={t('dock.confirmGroup')}>
                    <span className={styles.dockConfirmTxt}>
                      {actionText(t, row.name, confirming.action)}
                    </span>
                    <button
                      type="button"
                      ref={confirmRef}
                      className={styles.dockBtnPrimary}
                      aria-disabled={isPending ? true : undefined}
                      onClick={() => { if (!isPending) confirmAction(row, confirming.action) }}
                    >
                      {isPending ? t('action.pending') : t('action.confirm')}
                    </button>
                    <button
                      type="button"
                      className={styles.dockBtn}
                      onClick={() => { if (!isPending) setConfirming(null) }}
                    >
                      {t('action.cancel')}
                    </button>
                  </span>
                ) : (
                  <span className={styles.dockActions}>
                    {row.protected ? (
                      <span className={styles.dockMeta}>
                        {row.protectionUnknown === true ? t('own.unverified') : t('own.protected')}
                      </span>
                    ) : (
                      <>
                        <button
                          type="button"
                          className={styles.dockBtn}
                          ref={(node) => {
                            if (node === null) actionRefs.current.delete(row.id + ':stop')
                            else actionRefs.current.set(row.id + ':stop', node)
                          }}
                          aria-label={t('action.stop') + ' ' + row.name}
                          aria-disabled={isPending ? true : undefined}
                          onClick={() => runAction(row, 'stop')}
                        >
                          {isPending ? t('action.pending') : t('action.stop')}
                        </button>
                        {row.restartable ? (
                          <button
                            type="button"
                            className={styles.dockBtn}
                            ref={(node) => {
                              if (node === null) actionRefs.current.delete(row.id + ':restart')
                              else actionRefs.current.set(row.id + ':restart', node)
                            }}
                            aria-label={t('action.restart') + ' ' + row.name}
                            aria-disabled={isPending ? true : undefined}
                            onClick={() => runAction(row, 'restart')}
                          >
                            {t('action.restart')}
                          </button>
                        ) : null}
                      </>
                    )}
                  </span>
                )}
              </li>
            )
          })}
        </ul>
      ) : null}
    </section>
  )
}

/** 确认文案：停止/重启共用一条带服务名的句子 */
function actionText(t: ConsoleT, name: string, action: 'stop' | 'restart'): string {
  return action === 'stop' ? t('dock.stopConfirm', { name }) : t('dock.restartConfirm', { name })
}
