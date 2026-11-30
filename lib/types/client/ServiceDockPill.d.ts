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
import * as React from 'react';
import type { ConsoleT } from './ServiceConsole';
/** 轮询间隔：环境提示够用，且不让 lsof 跑得太勤 */
export declare const POLL_INTERVAL_MS = 30000;
interface TimerLike {
    interval(callback: () => void, delay: number): () => void;
}
/** 注入平台 timer（与面板共用 `bindTimer` 的同一份服务，但这里需要 interval） */
export declare function bindDockTimer(t: TimerLike): void;
export interface ServiceDockPillProps {
    t: ConsoleT;
    /** 会话作用域 inject face 注入 */
    sessionId: string;
}
export declare function ServiceDockPill({ t, sessionId }: ServiceDockPillProps): React.ReactElement | null;
export {};
