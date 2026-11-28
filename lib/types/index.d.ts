import type { Context } from '@deepseek-ai/cordis';
import type { WebServer } from '@deepseek-ai/dsh-host-webserver';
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
/** 一次请求的来源信息（handler 的第二个参数） */
export interface RequestInfo {
    /** 调用方是否来自本机回环；变更类操作只允许 true。 */
    loopback: boolean;
}
/**
 * 调用方是否来自本机回环。
 *
 * rc.5 的 `dsh-host-webserver` 允许绑非 loopback 地址（容器 / Pod 场景），
 * 此时同网段的任何客户端都能请求这些路由。停止/重启进程是**本机**操作，
 * 变更类路由必须只接受回环来源，否则暴露 Web UI 就等于开放一个远程杀进程入口。
 *
 * 只信任 peer socket 地址（不读 `x-forwarded-for` 之类可伪造的请求头）；
 * 无法判定来源（例如同进程直调、Unix socket）时按本机处理，保持既有行为。
 */
export declare function isLoopbackCaller(remoteAddress: string | undefined | null): boolean;
declare const _default: {
    inject: string[];
    apply(ctx: Context): void;
};
export default _default;
