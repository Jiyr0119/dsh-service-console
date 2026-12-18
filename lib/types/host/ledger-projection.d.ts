import { z } from 'zod';
import type { LedgerEntry } from './types';
/** 每个会话保留的台账条数上限（旧条目先丢） */
export declare const MAX_LEDGER_ENTRIES = 200;
/** 未结算调用（call 已记录、result 还没到）的上限 */
export declare const MAX_PENDING_CALLS = 32;
/** 条目保留时长（毫秒）：开发服务的归属窗口远小于一天 */
export declare const LEDGER_TTL_MS: number;
/** 一次已发起、尚未结算的调用 */
export interface PendingLaunch {
    /** tool/call 的 callId，或 PTC 的 subCallId */
    id: string;
    at: number;
    /** 已脱敏命令（M4：投影状态随会话日志持久化，绝不落原始凭据） */
    command: string;
    cwd: string | null;
    redacted: string;
    /** M3：安全 argv（仅无 shell 语法且无凭据的命令；否则 null） */
    argv: string[] | null;
}
/** 台账状态（纯 JSON，projection 的持久化前提） */
export interface LedgerState {
    /** 会话 id（内核 header），用于归属收窄 */
    sessionKey: string;
    /** 会话创建时的绝对工作目录（bash 未显式给 workdir 时作为 cwd 回退） */
    sessionCwd: string | null;
    entries: LedgerEntry[];
    pending: PendingLaunch[];
}
/** 状态 schema：projection 用它在 checkpoint 反序列化时校验（不可信输入） */
export declare const ledgerStateSchema: z.ZodObject<{
    sessionKey: z.ZodString;
    sessionCwd: z.ZodNullable<z.ZodString>;
    entries: z.ZodArray<z.ZodObject<{
        at: z.ZodNumber;
        command: z.ZodString;
        cwd: z.ZodNullable<z.ZodString>;
        sessionKey: z.ZodNullable<z.ZodString>;
        redacted: z.ZodString;
        argv: z.ZodDefault<z.ZodNullable<z.ZodArray<z.ZodString>>>;
    }, z.core.$strip>>;
    pending: z.ZodDefault<z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        at: z.ZodNumber;
        command: z.ZodString;
        cwd: z.ZodNullable<z.ZodString>;
        redacted: z.ZodString;
        argv: z.ZodDefault<z.ZodNullable<z.ZodArray<z.ZodString>>>;
    }, z.core.$strip>>>;
}, z.core.$strip>;
/** 折叠需要的事件形状（避免把整个 SessionEvent 联合拖进纯函数） */
export interface LedgerEventLike {
    readonly type: string;
    readonly time?: number;
    readonly data?: Record<string, unknown>;
}
/**
 * 纯 reducer：一条已提交事件 → 新状态（无关事件返回**同一引用**）。
 * @param redact 命令脱敏函数（注入以便单测；生产用 `redaction.redact`）
 */
export declare function foldLedgerEvent(state: LedgerState, event: LedgerEventLike, redact: (command: string) => string | null | undefined): LedgerState;
/** 初始状态（`init` 用）：空台账 + 会话元数据 */
export declare function initLedgerState(header: {
    id: string;
    cwd?: string;
}): LedgerState;
/**
 * 构造 rc.5 的 `ProjectionDefinition`。
 * @param redact 命令脱敏
 * @returns 可直接交给 `ctx.sessionProjections.register(...)` 的定义
 */
export declare function createLedgerProjection(redact: (command: string) => string | null | undefined): {
    readonly key: "serviceConsoleLedger";
    readonly stateSchema: z.ZodObject<{
        sessionKey: z.ZodString;
        sessionCwd: z.ZodNullable<z.ZodString>;
        entries: z.ZodArray<z.ZodObject<{
            at: z.ZodNumber;
            command: z.ZodString;
            cwd: z.ZodNullable<z.ZodString>;
            sessionKey: z.ZodNullable<z.ZodString>;
            redacted: z.ZodString;
            argv: z.ZodDefault<z.ZodNullable<z.ZodArray<z.ZodString>>>;
        }, z.core.$strip>>;
        pending: z.ZodDefault<z.ZodArray<z.ZodObject<{
            id: z.ZodString;
            at: z.ZodNumber;
            command: z.ZodString;
            cwd: z.ZodNullable<z.ZodString>;
            redacted: z.ZodString;
            argv: z.ZodDefault<z.ZodNullable<z.ZodArray<z.ZodString>>>;
        }, z.core.$strip>>>;
    }, z.core.$strip>;
    readonly stateVersion: 1;
    readonly init: (header: {
        id: string;
        cwd?: string;
    }) => LedgerState;
    readonly apply: (state: LedgerState, event: LedgerEventLike) => LedgerState;
};
/**
 * 从投影状态里取条目；形状不对时返回空数组（宁可少归属，也不抛）。
 * @param state `stateOf(session)` 的返回值（unknown：可能来自旧版本 checkpoint）
 */
export declare function entriesOf(state: unknown, now?: number): LedgerEntry[];
