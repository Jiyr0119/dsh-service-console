import type { LedgerEntry, Snapshot, WorkspaceLike } from './types';
import { type CommandRunner } from './process-inspector';
import { type OwnershipContext } from './ownership';
import { type ProtectionGuard } from './protection';
export declare function buildSnapshot(ledgers: LedgerEntry[], workspaces: WorkspaceLike[], commandRunner?: CommandRunner, guard?: ProtectionGuard, context?: OwnershipContext, signal?: AbortSignal, commandTimeoutMs?: number): Promise<Snapshot>;
