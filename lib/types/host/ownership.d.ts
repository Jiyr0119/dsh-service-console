import type { LedgerEntry, Ownership, WorkspaceLike } from './types';
export interface OwnershipResult {
    ownership: Ownership;
    confidence: 'confirmed' | 'inferred' | 'unknown';
    evidence: string[];
    ledgerEntry: LedgerEntry | null;
}
/** 归属判定的会话上下文（缺省时保持 0.7.x 的启发式行为） */
export interface OwnershipContext {
    /**
     * 当前会话 id。提供时，只有 `sessionKey` 相等的台账条目才能确认「本次对话」；
     * 同一工作区里**另一个会话**起的服务最多降级为「工作区推断」。
     */
    sessionId?: string | null;
}
export declare const LEDGER_WINDOW_MS: number;
/**
 * 路径包含（含目录边界）：`/ws` 不包含 `/ws-other`。
 * 用 path.relative 而不是前缀匹配；解析失败/跨盘/相对路径一律 false（fail-closed）。
 */
export declare function isPathWithin(child: string | null | undefined, parent: string | null | undefined): boolean;
/** 归一化命令文本（仅用于比较，不用于展示/执行） */
export declare function normalizeCommand(command: string | null | undefined): string;
/**
 * 命令摘要（不透明 hash）：先脱敏再归一化，最后 sha256。运行中命令与台账记录
 * 都走同一脱敏，比较不会因密钥值不同而误判；脱敏失败返回空串（永不回退原文，
 * 不匹配即不重启）。结果可安全外传（不含命令原文）。
 */
export declare function commandDigest(command: string | null | undefined): string;
export interface ServiceIdentityLike {
    cwd?: string | null;
    startedAt?: number | null;
    /** 运行中进程的脱敏命令摘要（owner.ts 计算；见 buildSnapshot） */
    commandDigest?: string | null;
}
export type RestartReason = 'ok' | 'session-required' | 'no-entry' | 'command-mismatch' | 'unsafe-argv' | 'unsafe-cwd';
export interface RestartSelection {
    entry: LedgerEntry | null;
    reason: RestartReason;
}
/**
 * M3 · 选择可安全重启的台账条目。
 *
 * 必须同时满足：
 * 1. 当前会话归属：`entry.sessionKey === sessionId`（无会话身份一律不可重启）；
 * 2. 目录边界：svc.cwd 在 entry.cwd 之内（`/ws` ≠ `/ws-other`）；
 * 3. 启动时间窗：进程 startedAt 与台账 at 都在 10 分钟窗口内；
 * 4. 命令一致：运行中进程的脱敏命令摘要 === 台账记录摘要；
 * 5. 重放安全：台账带合法 argv，且 argv 与记录命令严格对应（无 shell 语法/凭据）。
 *
 * 返回原因供上层区分 RESTART_UNSAFE / RESTART_MISMATCH。
 */
export declare function selectRestartEntry(svc: ServiceIdentityLike, ledgers: readonly LedgerEntry[], sessionId: string | null | undefined): RestartSelection;
export declare function classifyOwnership(proc: {
    cwd: string | null;
    command: string | null;
    startedAt: number | null;
}, ledgers: LedgerEntry[], workspaces: WorkspaceLike[], context?: OwnershipContext): OwnershipResult;
