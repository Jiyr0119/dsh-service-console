/**
 * dsh-service-console — Client 入口（rc.5 右侧栏页面型 tab）
 *
 * 架构（M1 迁移后）:
 * - 控制台是**右侧栏的一个页面型 tab**：静态类型注册（stage one）+
 *   `sidebar.right.pane.tab` / `.title` 的 keyed 注册（stage two）。
 *   面板的边框、拖拽、停靠、焦点、持久化、关闭全部由侧栏拥有——插件只剩内容。
 * - i18n 走 slot 注册项的 `locale:` 选项（框架合成的 `t` seat），
 *   不再需要模块级 bind 与手动订阅。
 * - 设置页仍是全局 `settings.section`（无会话也能改配置）。
 * - API 通过 fetch 直连 webServer JSON 路由（不走 host.call / LLM）。
 */
import type { Context } from '@deepseek-ai/cordis';
import { type ConsoleKey } from './dictionaries';
/** 词典命名空间（与 LocaleNamespaceMap 合并、各注册项的 `locale:` 一致） */
export declare const NS = "dsh-service-console";
/** tab 类型的实现身份：全局唯一，同时是 stage-two 三个 seat 的 dispatch key（**不是** kind） */
export declare const TAB_ID = "@jiyr0119/dsh-service-console";
/** 页面类型判别值：`openTab` 用它，tab 记录里存的也是它 */
export declare const TAB_KIND = "service-console";
declare module '@deepseek-ai/dsh-client-ui-slots' {
    interface LocaleNamespaceMap {
        'dsh-service-console': ConsoleKey;
    }
}
/**
 * 页面参数（M10 快捷键 / 第三方入口用得上）：
 * 打开已存在的 console tab 时通过 navigation.params 传焦点意图，无需新的打开路径。
 */
declare module '@deepseek-ai/dsh-client-ui-sidebar-right/client' {
    interface SidebarRightTabParamsMap {
        'service-console': {
            readonly focus?: 'services' | 'settings';
        } | undefined;
    }
}
/** cordis-plugin-timer 的最小结构化面（客户端只用 timeout） */
interface TimerLike {
    timeout(callback: () => void, delay: number): () => void;
}
type ClientContext = Context & {
    timer: TimerLike;
};
declare const _default: {
    inject: string[];
    apply(ctx: ClientContext): void;
};
export default _default;
