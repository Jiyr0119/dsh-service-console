export interface CommandResult {
    stdout: string;
    stderr: string;
    code: number | null;
}
export type CommandRunner = (command: string, timeoutMs?: number, signal?: AbortSignal) => CommandResult | Promise<CommandResult>;
/**
 * 异步命令执行（可取消）：`execFile('/bin/sh', ['-c', …])` + `signal`。
 *
 * 扫描链路上的一切命令都必须走这里——`execFileSync` 无法响应取消，
 * 面板的 8s 超时与模型的 `exec.signal` 都只能等进程自己结束。
 * 取消/超时按「已结束但输出不完整」返回（code 125），由上层记为 partial。
 */
export declare function runCommandAsync(command: string, timeoutMs?: number, signal?: AbortSignal): Promise<CommandResult>;
export declare function runCommand(command: string, timeoutMs?: number): CommandResult;
export interface LsofFieldProcess {
    pid: number;
    /** lsof `c` 字段（命令名，可能被 lsof 截断到 9 字符；优先用 ps 的 command） */
    command: string;
    /** lsof `u` 字段（数值 uid；M2 kill 前身份复核用，可能缺省） */
    uid: number | null;
    /** `n` 字段（LISTEN 扫描里是地址；cwd 扫描里不出现，走 cwd 字段） */
    names: string[];
    /** 仅 `-d cwd` 扫描里出现的 `n` 值 */
    cwd: string | null;
}
/**
 * 解析 `lsof -F<fields>` 输出（每条记录：p/c/f/n 前缀行）。
 * @param stdout lsof 字段模式输出
 */
export declare function parseLsofFieldOutput(stdout: string): LsofFieldProcess[];
export interface PsCombinedRow {
    pid: number;
    ppid: number;
    pgid: number | null;
    user: string | null;
    lstart: string;
    startedAt: number | null;
    command: string;
}
/**
 * M2 · 带数值 uid 的进程身份行（`ps -ww -o pid=,ppid=,pgid=,uid=,user=,lstart=,command=`）。
 * kill 前用它复核 `pid + lstart + uid` 三元组，并枚举进程组成员。
 */
export interface PsIdentityRow {
    pid: number;
    ppid: number;
    pgid: number | null;
    uid: number | null;
    user: string | null;
    lstart: string;
    startedAt: number | null;
    command: string;
}
/**
 * 解析带 uid 的 ps 输出。
 * 列顺序：pid ppid pgid uid user lstart(5 token: Www Mmm D HH:MM:SS YYYY) command...
 * @param stdout ps 输出
 */
export declare function parsePsIdentity(stdout: string): PsIdentityRow[];
/**
 * 解析 `ps -o pid=,ppid=,pgid=,lstart=,command= -p <pids>` 的单次合并输出。
 * lstart 固定占 5 个 token（Www Mmm D HH:MM:SS YYYY），command 是余下全部。
 * @param stdout ps 输出
 */
export declare function parsePsCombined(stdout: string): PsCombinedRow[];
/** 地址语法推断协议：`[::1]:80` / `[fe80::1]:80` 视为 tcp6，其余 tcp */
export declare function protocolOfAddress(address: string): string;
export declare function parseLstart(str: string): number | null;
export interface ListenRow {
    command: string;
    pid: number;
    user: string;
    fd: string;
    type: string;
    address: string;
}
export declare function parseListenRows(stdout: string): ListenRow[];
export interface PsRow {
    pid: number;
    ppid: number;
    lstart: string;
    startedAt: number | null;
    command: string;
}
export declare function parsePsRows(stdout: string): PsRow[];
export declare function parseAddress(addr: string): {
    host: string | null;
    port: number | null;
};
export declare function shellQuote(s: string): string;
export interface RawProcess {
    pid: number;
    ppid: number | null;
    startedAt: number | null;
    command: string | null;
    name: string | null;
    pgid: number | null;
    cwd: string | null;
    /** 进程属主（来自同一次 ps 调用；root 判定用） */
    user: string | null;
}
/**
 * 进程展示名：把可执行文件路径压成人类可读的名字。
 *
 * `ps` 的首 token 是完整路径（`/System/.../ControlCenter`、`/usr/libexec/rapportd`），
 * 直接当服务名会让面板变成一列路径。规则：
 * - macOS `.app` 包内进程取 App 名（`DeepSeek Harness.app/Contents/MacOS/DeepSeek Harness` → `DeepSeek Harness`）
 * - 其余取 basename（`postgres`、`rapportd`、`node`）
 * - 去掉 ps 附加的 ` (deleted)` / ` (2024-…)` 后缀
 *
 * 只做展示，不参与身份判定（serviceId / fingerprint 仍用完整命令）。
 */
export declare function displayNameOf(command: string | null | undefined): string | null;
export interface RawListener {
    pid: number;
    host: string;
    port: number;
    protocol: string;
    /** lsof USER 列（如 root/jonathan），用于高权限受保护判定；解析失败为 null */
    user: string | null;
    /** 数值 uid（lsof `u` 字段；M2 身份复核三元组 pid + lstart + uid 用） */
    uid: number | null;
}
export interface RawScan {
    listeners: RawListener[];
    procs: Map<number, RawProcess>;
    partialWarnings: string[];
    /**
     * `ps` 详情扫描未能核实的 PID → 原因。
     *
     * fail-closed：ps 超时 / 权限失败 / 空输出 / 漏行时，进程属主、命令行、启动时间
     * 至少一项不可信，root/系统目录/系统二进制三条保护判据可能同时失效。
     * 上层不得把「没有证据」当成「不受保护」，必须禁止生命周期操作。
     */
    unverifiedPids: Map<number, string>;
    /**
     * 监听扫描本身失败时的结构化错误（取消/超时、退出码异常、权限）。
     * 缺省表示扫描成功；上层据此区分「真的没有服务」与「扫不出来」。
     */
    scanError?: {
        code: 'SCAN_TIMEOUT' | 'SCAN_FAILED' | 'PERMISSION_DENIED';
        message: string;
    } | null;
}
export declare function scanRaw(commandRunner?: CommandRunner, signal?: AbortSignal, commandTimeoutMs?: number): Promise<RawScan>;
