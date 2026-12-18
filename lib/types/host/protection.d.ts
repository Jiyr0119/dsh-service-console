export interface ProtectionGuard {
    /** 不可停止的端口（如 ctx.webServer.port —— 停掉它会断开当前 DSH 界面） */
    protectedPorts?: readonly number[];
    /** 不可停止的 PID（如插件所在宿主进程 process.pid） */
    protectedPids?: readonly number[];
    /**
     * 当前 DSH 宿主进程的 euid（M2 属主复核）：其他用户的进程不归本会话处置，
     * 一律按受保护处理（避免 DSH 以 root 运行时中止其他用户的服务）。
     */
    hostUid?: number | null;
}
export interface ProtectionTarget {
    pid: number;
    /** 数值 uid（lsof `u` 字段 / 复核 ps `uid=`） */
    uid?: number | null;
    name?: string | null;
    command?: string | null;
    cwd?: string | null;
    listeners: readonly {
        port: number;
        user?: string | null;
    }[];
}
export interface ProtectionResult {
    protected: boolean;
    evidence: string[];
}
export declare function classifyProtection(proc: ProtectionTarget, guard?: ProtectionGuard): ProtectionResult;
