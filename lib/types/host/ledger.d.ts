import type { LedgerEntry } from './types';
export declare const DEV_COMMAND_RE: RegExp;
export interface ToolExecLike {
    name?: string;
    /**
     * DSH ≥ 0.2.0：`ToolExecution.arguments`（executor 已解析、lossless JSON 快照的参数）。
     * 0.1.x 曾叫 `args`，0.2.0-rc.2 起改名为 `arguments`——读错字段会让台账恒空
     * （「本次对话」归属与「重启」能力静默失效），因此两个名字都读，优先新名。
     */
    arguments?: Record<string, unknown>;
    /** @deprecated DSH 0.1.x 字段名，仅为跨版本兼容保留 */
    args?: Record<string, unknown>;
    agent?: {
        id?: string;
        sessionId?: string;
    } | null;
}
export declare class SessionLedger {
    private entries;
    get list(): LedgerEntry[];
    observe(exec: ToolExecLike | null): void;
}
