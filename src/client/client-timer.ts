/**
 * dsh-service-console · 客户端定时器（面板 / dock 的唯一时间源）
 *
 * ## 为什么把 `timer` / `std:timer` 从静态 inject 降级为可选
 *
 * 插件默认导出里的 `inject: ['slots', 'timer', …]` 是 cordis 的**静态**服务依赖：
 * 只要组合里没有 `timer` provider，整个插件 fiber 会永远停在 PENDING——面板、
 * 设置页、卡片全部不出现，且没有任何报错（比崩溃更难发现）。
 *
 * `timer` 是 host 侧 `cordis-plugin-timer` 提供的能力；客户端 bundle 里并不保证
 * 有同名 provider（当前运行时看似由桥接提供，但这是实现细节，不能赌）。因此：
 * - 静态 inject 移除 `timer`，apply 里用可选 `ctx.get('std:timer')` 获取（0.4 起
 *   服务键迁入 `std` 命名空间；旧 `timer` 键只作兼容回退）；
 * - 拿不到时退回浏览器 `globalThis.setTimeout/clearTimeout/setInterval/clearInterval`
 *   的本地实现，语义与 cordis timer 完全一致（返回取消函数）；
 * - 有平台 timer 时优先用平台实现（其回调归属调用方 fiber，卸载自动清理）。
 *
 * `bindTimer` 的类型因此放宽为**可空**；组件只通过下面两个 schedule 函数取时间源，
 * 测试（`test/client-timer.test.mjs`）对「有 timer / 无 timer」两条路径都能用假
 * timer 断言调度参数与清理。
 */

/** 面板需要的定时能力：一次性 timeout（扫描预算 / 自动轮询）。 */
export interface PanelTimer {
  timeout(callback: () => void, delay: number): () => void
}

/** 会话 dock 需要的定时能力：周期 interval（后台服务轮询）。 */
export interface DockTimer {
  interval(callback: () => void, delay: number): () => void
}

export type ClientTimer = PanelTimer & DockTimer

/**
 * 浏览器全局定时器兜底。方法内部**在调用时**读取 `globalThis.*`，因此测试可以
 * 临时替换全局定时器来断言调度与清理；返回值与 cordis timer 一样是取消函数。
 */
export const GLOBAL_TIMER: ClientTimer = {
  timeout(callback, delay) {
    const id = globalThis.setTimeout(callback, delay)
    return () => globalThis.clearTimeout(id)
  },
  interval(callback, delay) {
    const id = globalThis.setInterval(callback, delay)
    return () => globalThis.clearInterval(id)
  },
}

/** 当前生效的定时器：平台 timer 或全局兜底。 */
let activeTimer: ClientTimer = GLOBAL_TIMER

/**
 * 注入平台 timer；传 `null` / `undefined`（组合里没有 timer 服务）时退回全局兜底。
 * 面板与 dock 共用一次注入——它们本来就该是同一个时间源。
 */
export function bindTimer(timer: ClientTimer | null | undefined): void {
  activeTimer = timer ?? GLOBAL_TIMER
}

/** 面板的唯一时间源：扫描预算超时与自动轮询都走这里（便于测试与清理审计）。 */
export function schedulePanelTimeout(callback: () => void, delay: number): () => void {
  return activeTimer.timeout(callback, delay)
}

/** 会话 dock 的唯一时间源：后台服务轮询走这里。 */
export function scheduleDockInterval(callback: () => void, delay: number): () => void {
  return activeTimer.interval(callback, delay)
}
