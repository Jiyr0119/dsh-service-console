/**
 * composer 常驻 pill（`conversation.composer.dock`）
 *
 * 只在**本会话**有归属服务（`conversation-confirmed`）时出现：
 *   `2 services · :5173 :3000` → 点击打开控制台 tab。
 *
 * 设计取舍：
 * - 数据来自与面板同一个 `/dsh-sc/api/services/scan`（带 sessionId → 宿主按台账
 *   `sessionKey` 收窄归属），选择/摘要全部走纯函数（`service-list-view.ts`，有单测）。
 * - 轮询**慢且可停**：20s 一次、页面隐藏时跳过、卸载即清；不为一个环境提示
 *   引入高频 `lsof`。
 * - 无归属服务时不渲染任何 DOM（不占位、不抢焦点）。
 */
import * as React from 'react'
import { Pill, StateDot } from '@deepseek-ai/dsh-client-ui-primitives'
import styles from './service-console.module.css'
import { api, type Envelope } from './api'
import type { ConsoleT } from './ServiceConsole'
import {
  selectSessionServices,
  summarizeSessionServices,
  type SessionPillModel,
} from './service-list-view'

/** 轮询间隔：环境提示够用，且不让 lsof 跑得太勤 */
export const POLL_INTERVAL_MS = 30_000

interface ScanDataLike {
  services?: unknown
}

interface TimerLike {
  interval(callback: () => void, delay: number): () => void
}

let timerCtx: TimerLike | null = null

/** 注入平台 timer（与面板共用 `bindTimer` 的同一份服务，但这里需要 interval） */
export function bindDockTimer(t: TimerLike): void {
  timerCtx = t
}

export interface ServiceDockPillProps {
  t: ConsoleT
  /** 会话作用域 inject face 注入 */
  sessionId: string
}

export function ServiceDockPill({ t, sessionId }: ServiceDockPillProps): React.ReactElement | null {
  const [model, setModel] = React.useState<SessionPillModel | null>(null)

  React.useEffect(() => {
    let cancelled = false
    // 会话切换：先清空，避免短暂显示上一个会话的计数
    setModel(null)
    let inFlight = false
    const load = (): void => {
      if (cancelled) return
      // 页面隐藏时不扫：环境提示没有实时性要求；回到前台由 visibilitychange 立即补扫
      if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return
      // 上一轮还没回来就跳过本轮（宿主扫描是同步 shell 调用，不能叠加）
      if (inFlight) return
      inFlight = true
      api<Envelope<ScanDataLike>>('services/scan', { sessionId })
        .then((res) => {
          if (cancelled) return
          // 扫描失败时 pill 直接隐藏（不显示过期计数，也不冒一个 0）
          if (res?.ok === false) { setModel(null); return }
          setModel(summarizeSessionServices(selectSessionServices(res?.data?.services)))
        })
        .catch(() => {
          if (!cancelled) setModel(null)
        })
        .finally(() => { inFlight = false })
    }
    const onVisible = (): void => {
      if (document.visibilityState === 'visible') load()
    }
    load()
    const cancelInterval = timerCtx?.interval(load, POLL_INTERVAL_MS)
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      cancelled = true
      cancelInterval?.()
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [sessionId])

  if (model === null || model.count === 0) return null

  return (
    // Pill 自带平台 capsule 样式与键盘/焦点语义；可见文字即名称，不再另设 aria-label
    // （2.5.3 Label in Name：可访问名必须包含可见文字）。title 只作补充说明。
    <Pill
      className={styles.dockPill}
      data-dsh-sc="dock-pill"
      data-dsh-sc-count={model.count}
      title={t('dock.open')}
      onClick={() => { window.dispatchEvent(new Event('dsh-service-console:open')) }}
    >
      <StateDot state="done" size={8} />
      <span>{t('dock.pill', { n: model.count })}</span>
      {model.ports === '' ? null : <span className={styles.dockPillPorts}>{model.ports}</span>}
    </Pill>
  )
}
