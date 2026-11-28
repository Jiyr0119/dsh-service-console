import { SessionLedger } from "./host/ledger.js";
import { buildSnapshot } from "./host/service-registry.js";
import { restartService, stopService } from "./host/lifecycle.js";
import { buildServiceTool } from "./host/service-tool.js";
import { loadConfigFromFile, saveConfigToFile, validateConfigPatch } from "./host/config.js";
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
	apply(ctx) {
		const workspaceRegistry = ctx.get("workspaceRegistry");
		const timer = ctx.timer;
		const ledger = new SessionLedger();
		const on = ctx.on;
		on("tools/result", (exec) => ledger.observe(exec));
		let config = loadConfigFromFile();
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
			ledgerList: () => ledger.list,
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
		/** 快照（可带调用方会话 id → 「本次对话」归属按 sessionKey 收窄） */
		function snapshot(sessionId) {
			return buildSnapshot(ledger.list, workspaces(), void 0, protectionGuard(), { sessionId: sessionId ?? null });
		}
		/** 请求体里的会话 id（可缺省：HTTP/旧客户端保持启发式归属） */
		function sessionIdOf(args) {
			const v = args?.sessionId;
			return typeof v === "string" && v !== "" ? v : null;
		}
		const routes = [
			{
				path: "/dsh-sc/api/services/scan",
				handler: async (args) => ({
					ok: true,
					data: await snapshot(sessionIdOf(args))
				})
			},
			{
				path: "/dsh-sc/api/services/detail",
				handler: async (args) => {
					const svc = (await snapshot(sessionIdOf(args))).services.find((x) => x.id === String(args.serviceId ?? ""));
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
				handler: async (args) => stopService(deps, String(args.serviceId ?? ""), String(args.mode ?? "graceful"))
			},
			{
				path: "/dsh-sc/api/services/restart",
				mutating: true,
				handler: async (args) => restartService(deps, String(args.serviceId ?? ""))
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
						config = {
							...config,
							...v.next
						};
						saveConfigToFile(config);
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
						const info = { loopback: isLoopbackCaller(req?.socket?.remoteAddress) };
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
							sendJson(res, result.ok ? 200 : 400, result);
						} catch (e) {
							sendJson(res, 500, {
								ok: false,
								error: {
									code: "INTERNAL",
									message: String(e?.message || e)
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
				const off = tools.register(buildServiceTool({ snapshot: (sessionId) => snapshot(sessionId) }));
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
export { src_default as default, isLoopbackCaller };
