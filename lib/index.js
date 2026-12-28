import { SessionLedger } from "./host/ledger.js";
import { createLedgerProjection, entriesOf } from "./host/ledger-projection.js";
import { buildSnapshot } from "./host/service-registry.js";
import { redact } from "./host/redaction.js";
import { restartService, stopService } from "./host/lifecycle.js";
import { buildServiceTool } from "./host/service-tool.js";
import { normalizeConfig, readConfigFile, saveConfigToFile, validateConfigPatch } from "./host/config.js";
import { Config } from "./host/config-schema.js";
import { SnapshotCache } from "./host/snapshot-cache.js";
import { LruSet } from "./host/lru-set.js";
import { RateLimiter } from "./host/rate-limit.js";
import { SESSION_ID_RE, resolveSessionContext } from "./host/session-context.js";
import { snapshotWorkspaces } from "./host/workspaces.js";
// src/index.ts
/** L8：请求体上限（64 KiB）；超出返回 413，不解析、不进业务 handler */
const MAX_REQUEST_BODY_BYTES = 65536;
/** L8：observedSessions 上限（LRU；不能随 body 里任意 sessionId 无限增长） */
const MAX_OBSERVED_SESSIONS = 32;
async function readJsonBody(req) {
	try {
		const iterable = req;
		if (typeof iterable[Symbol.asyncIterator] !== "function") return {
			ok: true,
			value: {}
		};
		let bytes = 0;
		let body = "";
		for await (const chunk of iterable) {
			const text = typeof chunk === "string" ? chunk : Buffer.from(chunk).toString("utf8");
			bytes += Buffer.byteLength(text, "utf8");
			if (bytes > 65536) return {
				ok: false,
				reason: "too-large"
			};
			body += text;
		}
		if (body === "") return {
			ok: true,
			value: {}
		};
		const parsed = JSON.parse(body);
		if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) return {
			ok: false,
			reason: "invalid"
		};
		return {
			ok: true,
			value: parsed
		};
	} catch {
		return {
			ok: false,
			reason: "invalid"
		};
	}
}
function sendJson(res, status, payload, extraHeaders = {}) {
	const r = res;
	r.statusCode = status;
	r.writeHead(status, {
		"content-type": "application/json; charset=utf-8",
		...extraHeaders
	});
	r.end(JSON.stringify(payload));
}
/** 错误码 → HTTP 状态（客户端只读信封，但状态码让日志/代理可读） */
function errorStatus(code) {
	switch (code) {
		case "TARGET_GONE": return 404;
		case "FORBIDDEN_REMOTE": return 403;
		case "NOT_OWNER": return 403;
		case "BAD_REQUEST": return 400;
		case "PROTECTED_PROCESS": return 409;
		case "PROTECTED_GROUP": return 409;
		case "PROTECTION_UNKNOWN": return 409;
		case "PID_REUSED": return 409;
		case "TARGET_UNVERIFIED": return 409;
		case "RESTART_UNSAFE": return 409;
		case "RESTART_MISMATCH": return 409;
		case "UNKNOWN_OWNERSHIP": return 409;
		case "GRACEFUL_TIMEOUT": return 504;
		case "SCAN_TIMEOUT": return 504;
		case "START_FAILED": return 502;
		case "RATE_LIMITED": return 429;
		case "PERMISSION_DENIED": return 403;
		case "SCAN_FAILED": return 503;
		default: return 500;
	}
}
/**
* 调用方是否来自本机回环。
*
* rc.5 的 `dsh-host-webserver` 允许绑非 loopback 地址（容器 / Pod 场景），
* 此时同网段的任何客户端都能请求这些路由。停止/重启进程是**本机**操作，
* 变更类路由必须只接受回环来源，否则暴露 Web UI 就等于开放一个远程杀进程入口。
*
* 只信任 peer socket 地址（不读 `x-forwarded-for` 之类可伪造的请求头）；
* 地址缺失/空串一律按「非回环」处理（fail-closed）——同进程直调应走内部函数而不是绕过路由。
*/
function isLoopbackCaller(remoteAddress) {
	if (typeof remoteAddress !== "string") return false;
	const addr = remoteAddress.trim().toLowerCase();
	if (addr === "") return false;
	const v4 = addr.startsWith("::ffff:") ? addr.slice(7) : addr;
	if (v4 === "::1" || v4 === "localhost") return true;
	if (v4 === "127.0.0.1") return true;
	return /^127\.\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(v4);
}
var src_default = {
	inject: ["std:timer", "webServer"],
	/** rc.5 契约：组合行里的 `config:` 由 Loader 用这份 schema 校验 */
	Config,
	apply(ctx, rowConfig = {}) {
		const timer = ctx.get("std:timer");
		if (timer === void 0) throw new Error("dsh-service-console requires the std:timer service");
		const ledger = new SessionLedger();
		let ledgerHandle = null;
		ctx.inject(["sessionProjections"], (sub) => {
			const projections = sub.get("sessionProjections");
			if (projections === void 0) return;
			sub.effect(() => {
				let disposed = false;
				let pending = null;
				projections.register(createLedgerProjection((command) => redact(command))).then((handle) => {
					if (disposed) {
						handle.dispose();
						return;
					}
					pending = handle;
					ledgerHandle = handle;
					if (process.env.DSH_SC_DEBUG === "1") console.log("[dsh-sc] ledger projection registered: serviceConsoleLedger");
				}).catch((error) => {
					console.warn("[dsh-service-console] ledger projection unavailable:", String(error));
				});
				return () => {
					disposed = true;
					ledgerHandle = null;
					if (pending !== null) pending.dispose();
				};
			}, "service-console: ledger projection");
		});
		/** 已观察到的会话（只在服务端确认存在后记录；L8 LRU 有界），供合并视图使用 */
		const observedSessions = new LruSet(32);
		/** 合并视图：所有已观察会话的投影条目 + 内存台账（有界） */
		function allLedgerEntries() {
			const merged = [...ledger.list];
			if (ledgerHandle !== null) {
				const sessions = ctx.get("sessions");
				for (const id of observedSessions.values()) try {
					const session = sessions?.get(id);
					if (session === void 0) continue;
					const entries = entriesOf(ledgerHandle.stateOf(session));
					for (const entry of entries) if (!merged.includes(entry)) merged.push(entry);
				} catch {}
			}
			return merged.slice(-400);
		}
		/** 某会话的台账条目：优先投影（重启/fork 正确），否则退回内存台账 */
		function ledgerEntriesFor(sessionId) {
			const sessions = ctx.get("sessions");
			if (sessionId === null || ledgerHandle === null || sessions === void 0) return ledger.list;
			try {
				const session = sessions.get(sessionId);
				if (session === void 0) return ledger.list;
				return entriesOf(ledgerHandle.stateOf(session));
			} catch {
				return ledger.list;
			}
		}
		const on = ctx.on;
		on("tools/result", (exec, result) => {
			ledger.observe(exec, result);
		});
		let overrides = readConfigFile();
		let config = normalizeConfig(overrides, rowConfig);
		const actionLog = [];
		const logAction = (serviceId, action, result, code = null) => {
			actionLog.push({
				at: Date.now(),
				serviceId,
				action,
				result,
				code
			});
			if (actionLog.length > 200) actionLog.shift();
		};
		const deps = {
			timer,
			get config() {
				return config;
			},
			buildSnapshot: (sessionId) => snapshot(sessionId ?? null),
			ledgerList: (sessionId) => sessionId == null ? allLedgerEntries() : ledgerEntriesFor(sessionId),
			logAction,
			get guard() {
				return protectionGuard();
			}
		};
		/**
		* 工作区快照（每次扫描读取，允许 workspaceRegistry 晚于本插件就绪）。
		* DSH 0.4 的 Workspace 不再带 `path`：主目录来自默认环境的
		* `environments.mainDirectory(defaultEnvironmentId)`。
		*/
		function workspaces() {
			try {
				return snapshotWorkspaces(ctx.get("workspaceRegistry"));
			} catch {
				return [];
			}
		}
		function protectionGuard() {
			const guard = {
				protectedPids: [process.pid],
				hostUid: typeof process.getuid === "function" ? process.getuid() : null
			};
			try {
				const port = Number(ctx.webServer?.port);
				if (Number.isFinite(port) && port > 0) guard.protectedPorts = [port];
			} catch {}
			return guard;
		}
		/**
		* 快照（可带调用方会话 id → 「本次对话」归属按 sessionKey 收窄）。
		* @param sessionId 调用方会话
		* @param signal 取消信号（路由 deadline / 工具 exec.signal）
		*/
		function snapshot(sessionId, signal) {
			return buildSnapshot(ledgerEntriesFor(sessionId ?? null), workspaces(), void 0, protectionGuard(), { sessionId: sessionId ?? null }, signal, config.commandTimeoutMs);
		}
		/** 扫描结果缓存（两个客户端共用一次扫描；1s TTL + single-flight + 有界键） */
		const scanCache = new SnapshotCache({
			ttlMs: 1e3,
			maxEntries: 32
		});
		/** 一次 HTTP 请求的扫描 deadline（宿主命令已改为可取消，超时会真正中止子进程） */
		const scanDeadlineMs = () => config.scanTimeoutMs;
		async function snapshotWithDeadline(sessionId, cacheKey, signal) {
			const controller = new AbortController();
			const timer = setTimeout(() => controller.abort(), scanDeadlineMs());
			const onAbort = () => controller.abort();
			signal?.addEventListener("abort", onAbort, { once: true });
			try {
				return (await scanCache.get(cacheKey, async () => {
					const data = await snapshot(sessionId, controller.signal);
					if (data.scanError) {
						const error = new Error(data.scanError.message);
						error.code = data.scanError.code;
						throw error;
					}
					return data;
				})).value;
			} finally {
				clearTimeout(timer);
				signal?.removeEventListener("abort", onAbort);
			}
		}
		/**
		* L8/M12 · 解析请求体里的 sessionId 为「服务端已知会话」。
		*
		* 出参的 `sessionId` 只可能是 `ctx.get('sessions').get(raw)` 返回的**服务端会话对象**
		* 的规范 id；未知/非法/没有 sessions 服务时一律 null（按无会话归属，缓存键固定
		* `machine`）。因此 body 里的任意字符串无法再制造无限缓存键。
		*
		* 残余风险（M12）：平台 exact 路由只提供 `PeerScope`（owner principal + 连接 id），
		* 不含请求方会话；本函数能确认「会话存在」，但不能证明调用方就是该会话的拥有者。
		* 详见 README「信任模型」与收尾报告。
		*/
		function sessionContextOf(args) {
			const raw = args?.sessionId;
			let sessions;
			try {
				sessions = ctx.get("sessions");
			} catch {
				sessions = void 0;
			}
			const resolved = resolveSessionContext(sessions, raw);
			if (resolved.sessionId !== null) observedSessions.touch(resolved.sessionId);
			return {
				sessionId: resolved.sessionId,
				cacheKey: resolved.cacheKey
			};
		}
		/** 路由 / 请求体的 serviceId 基本校验（不信任 wire） */
		function serviceIdOf(args) {
			const v = args.serviceId;
			if (typeof v !== "string" || v === "" || v.length > 128 || !/^[A-Za-z0-9_-]+$/.test(v)) return null;
			return v;
		}
		const rateLimiters = {
			scan: new RateLimiter({
				capacity: 20,
				refillPerSecond: 5
			}),
			mutation: new RateLimiter({
				capacity: 5,
				refillPerSecond: 1
			}),
			config: new RateLimiter({
				capacity: 10,
				refillPerSecond: 2
			}),
			read: new RateLimiter({
				capacity: 30,
				refillPerSecond: 10
			})
		};
		function rateBucketOf(path) {
			if (path.endsWith("/services/scan") || path.endsWith("/services/detail")) return "scan";
			if (path.endsWith("/services/stop") || path.endsWith("/services/restart")) return "mutation";
			if (path.endsWith("/config")) return "config";
			return "read";
		}
		const routes = [
			{
				path: "/dsh-sc/api/services/scan",
				handler: async (args, info) => {
					try {
						const sc = sessionContextOf(args);
						return {
							ok: true,
							data: await snapshotWithDeadline(sc.sessionId, sc.cacheKey, info.signal)
						};
					} catch (error) {
						return {
							ok: false,
							error: {
								code: error.code ?? "SCAN_FAILED",
								message: String(error?.message ?? error)
							}
						};
					}
				}
			},
			{
				path: "/dsh-sc/api/services/detail",
				handler: async (args, info) => {
					const id = serviceIdOf(args);
					if (id === null) return {
						ok: false,
						error: {
							code: "BAD_REQUEST",
							message: "invalid serviceId"
						}
					};
					const sc = sessionContextOf(args);
					const svc = (await snapshotWithDeadline(sc.sessionId, sc.cacheKey, info.signal)).services.find((x) => x.id === id);
					if (!svc) return {
						ok: false,
						error: {
							code: "TARGET_GONE",
							message: "服务不存在"
						}
					};
					return {
						ok: true,
						data: {
							...svc,
							recentActions: actionLog.filter((a) => a.serviceId === svc.id).slice(-10)
						}
					};
				}
			},
			{
				path: "/dsh-sc/api/services/stop",
				mutating: true,
				handler: async (args) => {
					const id = serviceIdOf(args);
					if (id === null) return {
						ok: false,
						error: {
							code: "BAD_REQUEST",
							message: "invalid serviceId"
						}
					};
					const mode = typeof args.mode === "string" ? args.mode : "graceful";
					const result = await stopService(deps, id, mode);
					scanCache.invalidate();
					return result;
				}
			},
			{
				path: "/dsh-sc/api/services/restart",
				mutating: true,
				handler: async (args) => {
					const id = serviceIdOf(args);
					if (id === null) return {
						ok: false,
						error: {
							code: "BAD_REQUEST",
							message: "invalid serviceId"
						}
					};
					const sc = sessionContextOf(args);
					const result = await restartService(deps, id, sc.sessionId);
					scanCache.invalidate();
					return result;
				}
			},
			{
				path: "/dsh-sc/api/config",
				handler: async (args, info) => {
					const a = args || {};
					if (a.action === "update" && !info.loopback) return {
						ok: false,
						error: {
							code: "FORBIDDEN_REMOTE",
							message: "non-loopback caller"
						}
					};
					if (a.action === "update" && a.patch && typeof a.patch === "object") {
						const v = validateConfigPatch(a.patch);
						if (!v.ok) return {
							ok: false,
							error: {
								code: "BAD_REQUEST",
								message: v.message
							}
						};
						overrides = {
							...overrides,
							...v.next
						};
						config = normalizeConfig(overrides, rowConfig);
						saveConfigToFile(overrides);
						return {
							ok: true,
							data: { config }
						};
					}
					return {
						ok: true,
						data: { config }
					};
				}
			},
			{
				path: "/dsh-sc/api/actions",
				handler: async () => ({
					ok: true,
					data: { actions: actionLog.slice(-50) }
				})
			}
		];
		for (const route of routes) ctx.effect(() => {
			try {
				return ctx.webServer.register({
					kind: "exact",
					path: route.path,
					auth: "required",
					handler: async (req, res, peer) => {
						const abort = new AbortController();
						res.once?.("close", () => abort.abort());
						const principal = peer?.principal?.kind;
						const info = {
							loopback: isLoopbackCaller(req?.socket?.remoteAddress),
							signal: abort.signal,
							principal: typeof principal === "string" ? principal : null
						};
						if (principal !== void 0 && principal !== "owner") {
							sendJson(res, 403, {
								ok: false,
								error: {
									code: "FORBIDDEN_REMOTE",
									message: "unsupported caller principal"
								}
							});
							return;
						}
						if (route.mutating === true && !info.loopback) {
							sendJson(res, 403, {
								ok: false,
								error: {
									code: "FORBIDDEN_REMOTE",
									message: "non-loopback caller"
								}
							});
							return;
						}
						if (!rateLimiters[rateBucketOf(route.path)].take("loopback")) {
							sendJson(res, 429, {
								ok: false,
								error: {
									code: "RATE_LIMITED",
									message: "too many requests"
								}
							});
							return;
						}
						const body = await readJsonBody(req);
						if (!body.ok) {
							if (body.reason === "too-large") {
								sendJson(res, 413, {
									ok: false,
									error: {
										code: "BAD_REQUEST",
										message: "request body exceeds 65536 bytes"
									}
								}, { connection: "close" });
								return;
							}
							sendJson(res, 400, {
								ok: false,
								error: {
									code: "BAD_REQUEST",
									message: "invalid JSON body"
								}
							});
							return;
						}
						try {
							const result = await route.handler(body.value, info);
							sendJson(res, result.ok ? 200 : errorStatus(result.error?.code ?? ""), result);
						} catch (e) {
							if (process.env.DSH_SC_DEBUG === "1") console.warn("[dsh-sc] route error:", String(e));
							sendJson(res, 500, {
								ok: false,
								error: {
									code: "INTERNAL",
									message: "internal error"
								}
							});
						}
					}
				});
			} catch (e) {
				if (process.env.DSH_SC_DEBUG === "1") console.warn(`[dsh-sc] webServer route skip ${route.path}:`, String(e));
				return () => {};
			}
		});
		const tools = ctx.get("tools");
		if (tools) ctx.effect(() => {
			try {
				const off = tools.register(buildServiceTool({ snapshot: (sessionId, signal) => snapshot(sessionId, signal) }));
				if (process.env.DSH_SC_DEBUG === "1") console.log(`[dsh-sc] service_list registered: ${String(Boolean(tools.get("service_list")))}`);
				return off;
			} catch (e) {
				if (process.env.DSH_SC_DEBUG === "1") console.warn("[dsh-sc] tools.register skip:", String(e));
				return () => {};
			}
		});
		else if (process.env.DSH_SC_DEBUG === "1") console.log("[dsh-sc] tools service absent — service_list not registered");
	}
};
export { MAX_OBSERVED_SESSIONS, MAX_REQUEST_BODY_BYTES, SESSION_ID_RE, src_default as default, errorStatus, isLoopbackCaller };
