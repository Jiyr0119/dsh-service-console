export type ServiceScope = 'conversation' | 'workspace' | 'machine';
export type Ownership = 'conversation-confirmed' | 'workspace-inferred' | 'other-local' | 'unknown' | 'protected';
export type ServiceStatus = 'running' | 'starting' | 'stopping' | 'exited' | 'unreachable' | 'permission-denied' | 'unknown';
export interface Listener {
    host: string;
    port: number;
    protocol: string;
    url?: string | null;
    /** 监听该端口的进程用户（lsof USER），用于高权限提示 */
    user?: string | null;
}
export interface Service {
    id: string;
    status: ServiceStatus;
    ownership: Ownership;
    confidence: 'confirmed' | 'inferred' | 'unknown';
    name: string;
    pid: number;
    /** 进程属主 uid（来自 lsof `u` 字段；身份复核与「仅本用户进程可操作」判定） */
    uid?: number | null;
    processGroupId?: number | null;
    parentPid?: number | null;
    commandSummary?: string | null;
    /** 运行中命令的脱敏摘要（M3 重启校验；不是原文，可安全外传） */
    commandDigest?: string | null;
    cwd?: string | null;
    startedAt?: number | null;
    listeners: Listener[];
    restartable: boolean;
    protected: boolean;
    /**
     * 保护状态无法判定（扫描不完整，fail-closed）。
     * 为 true 时 `protected` 也必为 true：UI 必须显示「无法判定，禁止操作」，
     * 生命周期接口直接拒绝，不得把「没有证据」当成「不受保护」。
     */
    protectionUnknown?: boolean;
    ownershipEvidence: string[];
    fingerprint: string;
}
export interface Snapshot {
    scannedAt: number;
    count: number;
    services: Service[];
    partialWarnings: string[];
    ledgerCount: number;
    /** 监听扫描失败时的结构化错误（缺省表示成功） */
    scanError?: {
        code: 'SCAN_TIMEOUT' | 'SCAN_FAILED' | 'PERMISSION_DENIED';
        message: string;
    } | null;
}
export interface ApiResult<T = unknown> {
    ok: boolean;
    data?: T;
    error?: {
        code: string;
        message: string;
    };
}
export interface LedgerEntry {
    at: number;
    /** 已脱敏命令（不再保留原始凭据文本；匹配/展示都以它为准） */
    command: string;
    cwd: string | null;
    sessionKey: string | null;
    redacted: string;
    /**
     * M3：安全 argv（仅当命令无 shell 语法且脱敏无改动时记录；否则 null）。
     * 重启走 execFile(argv) 而不是 /bin/sh -c；缺失即拒绝重放。
     */
    argv?: string[] | null;
}
export interface Config {
    refreshInterval: number;
    defaultScope: ServiceScope;
    gracefulTimeout: number;
    showUnknown: boolean;
    forceKill: boolean;
    autoCleanup: boolean;
    /** 一次扫描请求的预算（毫秒） */
    scanTimeoutMs: number;
    /** 单条宿主命令的预算（毫秒） */
    commandTimeoutMs: number;
}
export interface ActionRecord {
    at: number;
    serviceId: string | null;
    action: string;
    result: string;
    code: string | null;
}
export interface ShellLike {
    resolve(request: {
        command: string;
        timeout?: number;
    }): unknown;
    run(spec: unknown): Promise<{
        stdout?: unknown;
        stderr?: unknown;
        output?: unknown;
        text?: unknown;
        code?: unknown;
        exitCode?: unknown;
    }>;
}
/**
 * 归属分类用的工作区快照。
 * DSH 0.4 的 `Workspace` 不再带 `path`：这里的 `path` 来自
 * `ctx.workspaceRegistry.environments.mainDirectory(defaultEnvironmentId)`。
 */
export interface WorkspaceLike {
    id?: string;
    path?: string;
    title?: string;
}
export interface TimerLike {
    timeout(callback: () => void, delay: number): () => void;
    timeout(delay: number): Promise<void>;
}
