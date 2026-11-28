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
export declare function classifyOwnership(proc: {
    cwd: string | null;
    command: string | null;
    startedAt: number | null;
}, ledgers: LedgerEntry[], workspaces: WorkspaceLike[], context?: OwnershipContext): OwnershipResult;
