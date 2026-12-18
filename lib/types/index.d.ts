import type { Context } from '@deepseek-ai/cordis';
import type { WebServer } from '@deepseek-ai/dsh-host-webserver';
import type { PluginConfig } from './host/config-schema';
declare module '@deepseek-ai/cordis' {
    interface Context {
        timer: {
            timeout(callback: () => void, delay: number): () => void;
            timeout(delay: number): Promise<void>;
            interval(callback: () => void, delay: number): () => void;
        };
        webServer: WebServer;
    }
}
/** L8：请求体上限（64 KiB）；超出返回 413，不解析、不进业务 handler */
export declare const MAX_REQUEST_BODY_BYTES: number;
/** L8：observedSessions 上限（LRU；不能随 body 里任意 sessionId 无限增长） */
export declare const MAX_OBSERVED_SESSIONS = 32;
export { SESSION_ID_RE } from './host/session-context';
/** 错误码 → HTTP 状态（客户端只读信封，但状态码让日志/代理可读） */
export declare function errorStatus(code: string): number;
/** 一次请求的来源信息（handler 的第二个参数） */
export interface RequestInfo {
    /** 调用方是否来自本机回环；变更类操作只允许 true。 */
    loopback: boolean;
    /** 请求取消信号（客户端断开时中止扫描的 shell 子进程） */
    signal: AbortSignal;
    /** 平台认证后的调用方 principal（owner）；无法取得时为 null（旧测试替身） */
    principal: string | null;
}
/**
 * 调用方是否来自本机回环。
 *
 * rc.5 的 `dsh-host-webserver` 允许绑非 loopback 地址（容器 / Pod 场景），
 * 此时同网段的任何客户端都能请求这些路由。停止/重启进程是**本机**操作，
 * 变更类路由必须只接受回环来源，否则暴露 Web UI 就等于开放一个远程杀进程入口。
 *
 * 只信任 peer socket 地址（不读 `x-forwarded-for` 之类可伪造的请求头）；
 * 地址缺失/空串一律按「非回环」处理（fail-closed）——同进程直调应走内部函数而不是绕过路由。
 */
export declare function isLoopbackCaller(remoteAddress: string | undefined | null): boolean;
declare const _default: {
    inject: string[];
    /** rc.5 契约：组合行里的 `config:` 由 Loader 用这份 schema 校验 */
    Config: import("@deepseek-ai/schemastery").default<Schemastery.ObjectS<NoInfer<{
        refreshInterval: import("@deepseek-ai/schemastery").default<number, number, "defined">;
        defaultScope: import("@deepseek-ai/schemastery").default<"conversation" | "workspace" | "machine", "conversation" | "workspace" | "machine", "defined">;
        gracefulTimeout: import("@deepseek-ai/schemastery").default<number, number, "defined">;
        showUnknown: import("@deepseek-ai/schemastery").default<boolean, boolean, "defined">;
        forceKill: import("@deepseek-ai/schemastery").default<boolean, boolean, "defined">;
        autoCleanup: import("@deepseek-ai/schemastery").default<boolean, boolean, "defined">;
        scanTimeoutMs: import("@deepseek-ai/schemastery").default<number, number, "defined">;
        commandTimeoutMs: import("@deepseek-ai/schemastery").default<number, number, "defined">;
    }>>, Schemastery.ObjectT<NoInfer<{
        refreshInterval: import("@deepseek-ai/schemastery").default<number, number, "defined">;
        defaultScope: import("@deepseek-ai/schemastery").default<"conversation" | "workspace" | "machine", "conversation" | "workspace" | "machine", "defined">;
        gracefulTimeout: import("@deepseek-ai/schemastery").default<number, number, "defined">;
        showUnknown: import("@deepseek-ai/schemastery").default<boolean, boolean, "defined">;
        forceKill: import("@deepseek-ai/schemastery").default<boolean, boolean, "defined">;
        autoCleanup: import("@deepseek-ai/schemastery").default<boolean, boolean, "defined">;
        scanTimeoutMs: import("@deepseek-ai/schemastery").default<number, number, "defined">;
        commandTimeoutMs: import("@deepseek-ai/schemastery").default<number, number, "defined">;
    }>>, "plain">;
    apply(ctx: Context, rowConfig?: Partial<PluginConfig>): void;
};
export default _default;
