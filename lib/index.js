import { SessionLedger } from "./host/ledger.js";
import { createLedgerProjection, entriesOf } from "./host/ledger-projection.js";
import { buildSnapshot } from "./host/service-registry.js";
import { redact } from "./host/redaction.js";
import { restartService, stopService } from "./host/lifecycle.js";
import { buildServiceTool } from "./host/service-tool.js";
import { normalizeConfig, readConfigFile, saveConfigToFile, validateConfigPatch } from "./host/config.js";
import { Config } from "./host/config-schema.js";
import { SnapshotCache } from "./host/snapshot-cache.js";
// src/index.ts
async function readJsonBody(req) {
	try {
		let body = "";
		const iterable = req;
		if (typeof iterable[Symbol.asyncIterator] !== "function") return {};
		for await (const chunk of iterable) body += String(chunk);
		return body ? JSON.parse(body) : {};
	} catch {
		return null;
	}
}
function sendJson(res, status, payload) {
	const r = res;
	r.statusCode = status;
	r.writeHead(status, { "content-type": "application/json; charset=utf-8" });
	r.end(JSON.stringify(payload));
}
/** 错误码 → HTTP 状态（客户端只读信封，但状态码让日志/代理可读） */
function errorStatus(code) {
	switch (code) {
		case "TARGET_GONE": return 404;
		case "FORBIDDEN_REMOTE": return 403;
		case "BAD_REQUEST": return 400;
		case "PROTECTED_PROCESS": return 409;
		case "PROTECTION_UNKNOWN": return 409;
		case "RESTART_UNSAFE": return 409;
		case "UNKNOWN_OWNERSHIP": return 409;
		case "GRACEFUL_TIMEOUT": return 504;
		case "SCAN_TIMEOUT": return 504;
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
* 无法判定来源（例如同进程直调、Unix socket）时按本机处理，保持既有行为。
*/
function isLoopbackCaller(remoteAddress) {
	if (!remoteAddress) return true;
	const addr = remoteAddress.trim().toLowerCase();
	const v4 = addr.startsWith("::ffff:") ? addr.slice(7) : addr;
	if (v4 === "::1" || v4 === "localhost") return true;
	if (v4 === "127.0.0.1") return true;
	return /^127\.\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(v4);
}
var src_default = {
	inject: ["timer", "webServer"],
	/** rc.5 契约：组合行里的 `config:` 由 Loader 用这份 schema 校验 */
	Config,
	apply(ctx, rowConfig = {}) {
		const workspaceRegistry = ctx.get("workspaceRegistry");
		const timer = ctx.timer;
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
		/** 已观察到的会话（扫描带 sessionId 时记录），供无会话时的合并视图使用 */
		const observedSessions = /* @__PURE__ */ new Set();
		/** 合并视图：所有已观察会话的投影条目 + 内存台账（有界） */
		function allLedgerEntries() {
			const merged = [...ledger.list];
			if (ledgerHandle !== null) {
				const sessions = ctx.get("sessions");
				for (const id of observedSessions) try {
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
		on("tools/result", (exec) => ledger.observe(exec));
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
			config,
			buildSnapshot: snapshot,
			ledgerList: () => allLedgerEntries(),
			logAction
		};
		let workspacesCache = [];
		function loadWorkspaces() {
			try {
				if (workspaceRegistry && typeof workspaceRegistry.list === "function") return workspaceRegistry.list();
			} catch {}
			return [];
		}
		function workspaces() {
			try {
				workspacesCache = loadWorkspaces();
			} catch {}
			return workspacesCache;
		}
		function protectionGuard() {
			const guard = { protectedPids: [process.pid] };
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
		/** 扫描结果缓存（两个客户端共用一次扫描；1s TTL + single-flight） */
		const scanCache = new SnapshotCache({ ttlMs: 1e3 });
		/** 一次 HTTP 请求的扫描 deadline（宿主命令已改为可取消，超时会真正中止子进程） */
		const scanDeadlineMs = () => config.scanTimeoutMs;
		async function snapshotWithDeadline(sessionId, signal) {
			const controller = new AbortController();
			const timer = setTimeout(() => controller.abort(), scanDeadlineMs());
			const onAbort = () => controller.abort();
			signal?.addEventListener("abort", onAbort, { once: true });
			try {
				return (await scanCache.get(sessionId ?? "__machine__", async () => {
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
		/** 请求体里的会话 id（可缺省：HTTP/旧客户端保持启发式归属） */
		function sessionIdOf(args) {
			const v = args?.sessionId;
			if (typeof v !== "string" || v === "") return null;
			observedSessions.add(v);
			return v;
		}
		const routes = [
			{
				path: "/dsh-sc/api/services/scan",
				handler: async (args, info) => {
					try {
						return {
							ok: true,
							data: await snapshotWithDeadline(sessionIdOf(args), info.signal)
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
					const svc = (await snapshotWithDeadline(sessionIdOf(args), info.signal)).services.find((x) => x.id === String(args.serviceId ?? ""));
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
					const result = await stopService(deps, String(args.serviceId ?? ""), String(args.mode ?? "graceful"));
					scanCache.invalidate();
					return result;
				}
			},
			{
				path: "/dsh-sc/api/services/restart",
				mutating: true,
				handler: async (args) => {
					const result = await restartService(deps, String(args.serviceId ?? ""));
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
					handler: async (req, res) => {
						const abort = new AbortController();
						res.once?.("close", () => abort.abort());
						const info = {
							loopback: isLoopbackCaller(req?.socket?.remoteAddress),
							signal: abort.signal
						};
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
						const body = await readJsonBody(req);
						if (body === null) {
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
							const result = await route.handler(body, info);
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
export { src_default as default, errorStatus, isLoopbackCaller };
