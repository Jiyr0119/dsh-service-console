import { DEV_COMMAND_RE } from "./ledger.js";
import { REDACTED_FALLBACK, redact } from "./redaction.js";
import { parseSafeArgv } from "./argv.js";
import { isAbsolute, join } from "node:path";
import { z } from "zod";
// src/host/ledger-projection.ts
/**
* M10 · 会话启动台账的 durable projection（rc.5 `ctx.sessionProjections`）
*
* 为什么迁：内存台账在宿主重启后丢失、也不 fork-aware。会话日志里已经记录了
* 每次工具调用，因此台账可以纯函数地折叠出来：
* - **重启**：projection 由日志重建（含 checkpoint 加速），归属仍正确；
* - **fork**：子会话继承父会话事件前缀，折叠后同一血脉的启动记录都算数；
* - **纯函数**：`apply` 同步、无关事件返回同一引用（框架依赖 Object.is）。
*
* 记录时机是**结算**而不是发起：`tool/call` 发生在 pre-execute 策略之前，
* 被拒绝/取消的调用不该进台账。因此 `tool/call` 先进 `pending`，只有对应的
* `tool/result`（非 isError）才落成条目。PTC 模式（`run_code` 里的子调用）走
* `tool/ptc-dispatch-start` / `tool/ptc-dispatch` 这套独立词汇，同样折叠——否则
* PTC 用户起的服务会完全失去归属。
*
* 保留 `ledger.ts` 的内存实现作为降级路径（没有 projection 服务、会话不可读、
* 未恢复的冷会话），插件其余功能不因此失效。
*/
/** 每个会话保留的台账条数上限（旧条目先丢） */
const MAX_LEDGER_ENTRIES = 200;
/** 未结算调用（call 已记录、result 还没到）的上限 */
const MAX_PENDING_CALLS = 32;
/** 条目保留时长（毫秒）：开发服务的归属窗口远小于一天 */
const LEDGER_TTL_MS = 36e5;
const entrySchema = z.object({
	at: z.number(),
	command: z.string(),
	cwd: z.string().nullable(),
	sessionKey: z.string().nullable(),
	redacted: z.string(),
	argv: z.array(z.string()).nullable().default(null)
});
const pendingSchema = z.object({
	id: z.string(),
	at: z.number(),
	command: z.string(),
	cwd: z.string().nullable(),
	redacted: z.string(),
	argv: z.array(z.string()).nullable().default(null)
});
/** 状态 schema：projection 用它在 checkpoint 反序列化时校验（不可信输入） */
const ledgerStateSchema = z.object({
	sessionKey: z.string(),
	sessionCwd: z.string().nullable(),
	entries: z.array(entrySchema),
	pending: z.array(pendingSchema).default([])
});
function asCommandArgs(raw) {
	let value = raw;
	if (typeof raw === "string") {
		if (raw === "") return null;
		try {
			value = JSON.parse(raw);
		} catch {
			return null;
		}
	}
	if (typeof value !== "object" || value === null) return null;
	const rec = value;
	const command = typeof rec.command === "string" ? rec.command : "";
	if (command === "") return null;
	return {
		command,
		workdir: typeof rec.workdir === "string" && rec.workdir !== "" ? rec.workdir : null
	};
}
/**
* M4/M3 · 台账写入前的清洗：只保存脱敏命令；仅当脱敏未改动命令（无凭据）时
* 记录 argv 供 execFile 重放。脱敏抛错 → 固定占位文本 + 无 argv（绝不落原文）。
*/
function sanitizeForLedger(command, redact) {
	let safe;
	try {
		safe = redact(command);
	} catch {
		safe = null;
	}
	if (typeof safe !== "string") return {
		command: REDACTED_FALLBACK,
		redacted: REDACTED_FALLBACK,
		argv: null
	};
	return {
		command: safe,
		redacted: safe,
		argv: safe === command ? parseSafeArgv(command) : null
	};
}
/** 相对 workdir 按会话当前目录解析（`cd sub && npm run dev` 这类常见写法） */
function resolveWorkdir(workdir, sessionCwd) {
	if (workdir === null) return sessionCwd;
	if (isAbsolute(workdir)) return workdir;
	return sessionCwd === null ? null : join(sessionCwd, workdir);
}
/** 事件时间守卫：NaN/负数一律按「未知」处理（否则会污染 at 并被 schema 拒绝） */
function eventTime(event) {
	const time = event.time;
	return typeof time === "number" && Number.isFinite(time) && time > 0 ? time : Date.now();
}
/** 补一条结算后的条目（保留有界 + 按时间丢旧） */
function settled(state, pending) {
	const cutoff = (pending.at || Date.now()) - LEDGER_TTL_MS;
	const kept = state.entries.filter((entry) => entry.at >= cutoff);
	kept.push({
		at: pending.at,
		command: pending.command,
		cwd: pending.cwd,
		sessionKey: state.sessionKey,
		redacted: pending.redacted,
		argv: pending.argv
	});
	if (kept.length > 200) kept.splice(0, kept.length - 200);
	return {
		...state,
		entries: kept
	};
}
function rememberPending(state, entry) {
	const pending = [...state.pending, entry];
	if (pending.length > 32) pending.splice(0, pending.length - 32);
	return {
		...state,
		pending
	};
}
function takePending(state, id) {
	const index = state.pending.findIndex((entry) => entry.id === id);
	if (index < 0) return {
		hit: void 0,
		rest: state.pending
	};
	const rest = state.pending.slice();
	const [hit] = rest.splice(index, 1);
	return {
		hit,
		rest
	};
}
/**
* 纯 reducer：一条已提交事件 → 新状态（无关事件返回**同一引用**）。
* @param redact 命令脱敏函数（注入以便单测；生产用 `redaction.redact`）
*/
function foldLedgerEvent(state, event, redact) {
	const data = event.data ?? {};
	const at = eventTime(event);
	if (event.type === "working-directory/change") {
		const cwd = typeof data.cwd === "string" && data.cwd.startsWith("/") ? data.cwd : null;
		if (cwd === null || cwd === state.sessionCwd) return state;
		return {
			...state,
			sessionCwd: cwd
		};
	}
	if (event.type === "tool/call") {
		if (data.name !== "bash") return state;
		const args = asCommandArgs(data.arguments);
		if (args === null || !DEV_COMMAND_RE.test(args.command)) return state;
		const id = typeof data.callId === "string" ? data.callId : "";
		if (id === "") return state;
		const safe = sanitizeForLedger(args.command, redact);
		return rememberPending(state, {
			id,
			at,
			command: safe.command,
			cwd: resolveWorkdir(args.workdir, state.sessionCwd),
			redacted: safe.redacted,
			argv: safe.argv
		});
	}
	if (event.type === "tool/result") {
		const message = typeof data.message === "object" && data.message !== null ? data.message : {};
		const id = typeof message.toolCallId === "string" ? message.toolCallId : "";
		if (id === "") return state;
		const { hit, rest } = takePending(state, id);
		if (hit === void 0) return state;
		return message.isError === true ? {
			...state,
			pending: rest
		} : { ...settled({
			...state,
			pending: rest
		}, hit) };
	}
	if (event.type === "tool/ptc-dispatch-start") {
		if (data.name !== "bash") return state;
		const args = asCommandArgs(data.arguments);
		if (args === null || !DEV_COMMAND_RE.test(args.command)) return state;
		const id = typeof data.subCallId === "string" ? data.subCallId : "";
		if (id === "") return state;
		const safe = sanitizeForLedger(args.command, redact);
		return rememberPending(state, {
			id,
			at,
			command: safe.command,
			cwd: resolveWorkdir(args.workdir, state.sessionCwd),
			redacted: safe.redacted,
			argv: safe.argv
		});
	}
	if (event.type === "tool/ptc-dispatch") {
		const id = typeof data.subCallId === "string" ? data.subCallId : "";
		if (id === "") return state;
		const { hit, rest } = takePending(state, id);
		if (hit === void 0) return state;
		return data.isError === true ? {
			...state,
			pending: rest
		} : { ...settled({
			...state,
			pending: rest
		}, hit) };
	}
	return state;
}
/** 初始状态（`init` 用）：空台账 + 会话元数据 */
function initLedgerState(header) {
	return {
		sessionKey: header.id,
		sessionCwd: typeof header.cwd === "string" && header.cwd !== "" ? header.cwd : null,
		entries: [],
		pending: []
	};
}
/**
* 构造 rc.5 的 `ProjectionDefinition`。
* @param redact 命令脱敏
* @returns 可直接交给 `ctx.sessionProjections.register(...)` 的定义
*/
function createLedgerProjection(redact) {
	return {
		key: "serviceConsoleLedger",
		stateSchema: ledgerStateSchema,
		stateVersion: 1,
		init: (header) => initLedgerState(header),
		apply: (state, event) => foldLedgerEvent(state, event, redact)
	};
}
/**
* 从投影状态里取条目；形状不对时返回空数组（宁可少归属，也不抛）。
* @param state `stateOf(session)` 的返回值（unknown：可能来自旧版本 checkpoint）
*/
function entriesOf(state, now = Date.now()) {
	const parsed = ledgerStateSchema.safeParse(state);
	if (!parsed.success) return [];
	const cutoff = now - LEDGER_TTL_MS;
	return parsed.data.entries.filter((entry) => Number.isFinite(entry.at) && entry.at >= cutoff).map((entry) => {
		const safe = sanitizeForLedger(entry.command, redact);
		const argv = safe.argv !== null && entry.argv !== null ? entry.argv : null;
		return {
			at: entry.at,
			command: safe.command,
			cwd: entry.cwd,
			sessionKey: entry.sessionKey,
			redacted: safe.redacted,
			argv
		};
	});
}
export { LEDGER_TTL_MS, MAX_LEDGER_ENTRIES, MAX_PENDING_CALLS, createLedgerProjection, entriesOf, foldLedgerEvent, initLedgerState, ledgerStateSchema };
