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
import * as React from 'react';
import type { ConsoleT } from './ServiceConsole';
/** 折叠态轮询：环境提示够用，且不让 lsof 跑得太勤 */
export declare const DOCK_POLL_COLLAPSED_MS = 30000;
/** 展开态轮询：用户正在看/操作，10s 一次 */
export declare const DOCK_POLL_EXPANDED_MS = 10000;
/** 动作结果提示停留时长 */
export declare const DOCK_NOTICE_MS = 4000;
interface TimerLike {
    interval(callback: () => void, delay: number): () => void;
}
/** 注入平台 timer（与面板共用同一份服务） */
export declare function bindDockTimer(t: TimerLike): void;
export interface ServiceDockProps {
    t: ConsoleT;
    /** 会话作用域 inject face 注入 */
    sessionId: string;
}
export declare function ServiceDock({ t, sessionId }: ServiceDockProps): React.ReactElement | null;
export {};
