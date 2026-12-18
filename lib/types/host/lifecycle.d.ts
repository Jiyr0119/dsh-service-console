import type { ApiResult, Config, LedgerEntry, Snapshot, TimerLike } from './types';
import { type CommandRunner } from './process-inspector';
import { type ProtectionGuard } from './protection';
/** M2 复核命令：单 PID 三元组（pid / lstart / uid）+ 进程组全量枚举 */
export declare const PS_IDENTITY_ARGS = "ps -ww -o pid=,ppid=,pgid=,uid=,user=,lstart=,command= -p ";
export declare const PS_GROUP_ALL = "ps -ww -ax -o pid=,ppid=,pgid=,uid=,user=,lstart=,command=";
/** 进程组内最多允许枚举的成员数；超过即无法可靠判定保护状态（fail-closed） */
export declare const MAX_GROUP_MEMBERS = 512;
export interface ArgvLaunchResult {
    ok: boolean;
    code?: number;
    message?: string;
}
/** M3：argv 直放执行器（execFile/spawn，不经 shell）；可注入测试 */
export type ArgvRunner = (argv: readonly string[], options: {
    cwd: string;
    timeoutMs?: number;
}) => ArgvLaunchResult | Promise<ArgvLaunchResult>;
export interface LifecycleDeps {
    timer: TimerLike;
    config: Config;
    /** 带会话上下文的快照（M3：重启只用当前会话台账） */
    buildSnapshot: (sessionId?: string | null) => Promise<Snapshot>;
    ledgerList: (sessionId?: string | null) => LedgerEntry[];
    logAction: (serviceId: string | null, action: string, result: string, code?: string | null) => void;
    commandRunner?: CommandRunner;
    argvRunner?: ArgvRunner;
    /** 保护守卫（宿主 PID / Web 端口 / hostUid）；缺省保守为仅自身 PID */
    guard?: ProtectionGuard;
}
/**
 * M3 · 默认 argv 直放执行器：`spawn(argv[0], argv.slice(1), { cwd, detached, stdio:'ignore' })`，
 * 不经 `/bin/sh -c`；`detached: true` 让重启后的服务拥有独立进程组，后续组操作不会误伤宿主。
 */
export declare function launchArgv(argv: readonly string[], options: {
    cwd: string;
    timeoutMs?: number;
}): Promise<ArgvLaunchResult>;
/**
 * 停止服务：
 * 快照 → scan/protection 门禁 → **M2 身份/进程组复核** → SIGTERM → 轮询 →
 * （forceKill 时再次复核后）SIGKILL。复核失败绝不发信号。
 */
export declare function stopService(deps: LifecycleDeps, serviceId: string, mode?: string, sessionId?: string | null): Promise<ApiResult<{
    result: string;
}>>;
/**
 * 重启服务（M3）：
 * 1. 要求**当前会话**（server-verified 传入的 sessionId），会话内台账 + 目录边界 +
 *    时间窗 + **运行中进程命令摘要 === 台账记录**；不一致 → RESTART_MISMATCH；
 * 2. 台账必须带安全 argv（无 shell 语法/无凭据），否则拒绝重放（RESTART_UNSAFE）；
 * 3. 先走 stopService（含 M2 复核），再用 argv 直放（不经 /bin/sh）。
 */
export declare function restartService(deps: LifecycleDeps, serviceId: string, sessionId?: string | null): Promise<ApiResult<{
    result: string;
    command?: string;
}>>;
