import type { LedgerEntry, Snapshot, WorkspaceLike } from './types';
import { type CommandRunner } from './process-inspector';
import { type OwnershipContext } from './ownership';
import { type ProtectionGuard } from './protection';
/** 命令摘要上限（M3 确认框要展示完整命令；有界防超大 argv 撑爆快照/日志） */
export declare const MAX_COMMAND_SUMMARY = 400;
export declare function buildSnapshot(ledgers: LedgerEntry[], workspaces: WorkspaceLike[], commandRunner?: CommandRunner, guard?: ProtectionGuard, context?: OwnershipContext, signal?: AbortSignal, commandTimeoutMs?: number): Promise<Snapshot>;
