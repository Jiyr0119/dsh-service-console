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
import * as React from 'react';
import type { Translate } from './i18n';
import { type ServiceScope } from './service-model';
/** rc.5 框架注入的 namespace 翻译函数（注册项声明 `locale:` 后出现在 props 上） */
export type ConsoleT = Translate;
interface TimerLike {
    timeout(callback: () => void, delay: number): () => void;
}
export declare function bindTimer(t: TimerLike): void;
interface ConfigData {
    refreshInterval: number;
    defaultScope: ServiceScope;
    gracefulTimeout: number;
    showUnknown: boolean;
    forceKill: boolean;
    /** 宿主扫描预算（毫秒）：客户端可见超时与之一致 */
    scanTimeoutMs: number;
}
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
