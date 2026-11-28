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
import * as React from 'react';
import type { Translate } from './i18n';
/** rc.5 框架注入的 namespace 翻译函数（slot 注册项声明 `locale:` 后出现在 props 上） */
export type ConsoleT = Translate;
interface TimerLike {
    timeout(callback: () => void, delay: number): () => void;
}
export declare function bindTimer(t: TimerLike): void;
declare function toggleOpen(): void;
declare function closePanel(): void;
/**
 * 公开的开合集成点（供快捷键、其他插件与 GUI 冒烟使用）。
 * 面板的可见性只由 store 决定，任何入口都走同一份状态，不会出现两份真相。
 */
export declare const consolePanel: {
    open: () => void;
    close: typeof closePanel;
    toggle: typeof toggleOpen;
};
type ServiceScope = 'conversation' | 'workspace' | 'machine';
interface ConfigData {
    refreshInterval: number;
    defaultScope: ServiceScope;
    gracefulTimeout: number;
    showUnknown: boolean;
    forceKill: boolean;
}
export declare function ServiceConsoleEntry({ t, sessionId }: {
    t: ConsoleT;
    sessionId?: string | null;
}): React.ReactElement;
export interface SettingsSectionIconProps {
    /** 请求的正方形边长（px）。 */
    size: number;
    /** 该 section 当前是否被选中。 */
    active: boolean;
}
export declare function ServiceConsoleIcon({ size }: SettingsSectionIconProps): React.ReactElement;
export interface SettingsProps {
    onSaved?: (config: ConfigData) => void;
}
export declare function ServiceConsoleSettings({ t, onSaved }: SettingsProps & {
    t: ConsoleT;
}): React.ReactElement;
export declare function ServiceConsolePanel({ t }: {
    t: ConsoleT;
}): React.ReactElement | null;
export {};
