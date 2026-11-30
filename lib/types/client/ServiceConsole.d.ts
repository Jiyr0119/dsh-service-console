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
import * as React from 'react';
import type { Translate } from './i18n';
/** rc.5 框架注入的 namespace 翻译函数（注册项声明 `locale:` 后出现在 props 上） */
export type ConsoleT = Translate;
interface TimerLike {
    timeout(callback: () => void, delay: number): () => void;
}
export declare function bindTimer(t: TimerLike): void;
type ServiceScope = 'conversation' | 'workspace' | 'machine';
interface ConfigData {
    refreshInterval: number;
    defaultScope: ServiceScope;
    gracefulTimeout: number;
    showUnknown: boolean;
    forceKill: boolean;
    /** 宿主扫描预算（毫秒）：客户端可见超时与之一致 */
    scanTimeoutMs: number;
}
export declare function ServiceConsoleEntry({ t, openConsole }: {
    t: ConsoleT;
    openConsole: () => void;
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
export interface ConsoleTabProps {
    t: ConsoleT;
    /** 调用方会话 id（注入自框架的 session 作用域 inject face） */
    sessionId: string;
    /** tab 是否可见（侧栏折叠 / 后台会话时为 false）——不可见时停止扫描与轮询 */
    visible: boolean;
}
export declare function ServiceConsoleTab({ t, sessionId, visible }: ConsoleTabProps): React.ReactElement;
export {};
