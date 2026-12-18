import { defineTool } from "@deepseek-ai/dsh-tools";
// src/host/service-tool.ts
/** 与 host/types.ts 的 Ownership 联合一致（运行时无从推导，双写靠测试对齐） */
const OWNERSHIP_LEVELS = [
	"conversation-confirmed",
	"workspace-inferred",
	"other-local",
	"unknown",
	"protected"
];
const DEFAULT_LIMIT = 50;
const MAX_LIMIT = 200;
/**
* M4：模型侧搜索只覆盖 name / pid / 端口——不再匹配命令或 cwd，
* 避免「布尔预言机」泄露本机路径/命令行片段（返回值里也都不含这两项）。
*/
function matchesQuery(q, s) {
	return s.name.toLowerCase().includes(q) || String(s.pid).includes(q) || s.listeners.some((l) => String(l.port).includes(q));
}
/**
* M4：返回给模型的固定证据标签（不含路径 / 命令 / lsof 原文）。
* 原始 `ownershipEvidence` 可能含 cwd、脱敏命令前 60 字等本机信息，只留在宿主/面板。
*/
function publicEvidence(svc) {
	if (svc.protectionUnknown === true) return ["protection status unverified on host; actions disabled"];
	if (svc.protected === true) return ["protected on host; lifecycle actions refused"];
	switch (svc.ownership) {
		case "conversation-confirmed": return ["attribution: matched current chat launch ledger on host"];
		case "workspace-inferred": return ["attribution: cwd inside a workspace on host"];
		case "other-local": return ["attribution: local process outside workspaces"];
		default: return ["attribution: unknown on host"];
	}
}
function buildServiceTool(deps) {
	return defineTool({
		name: "service_list",
		description: "List services currently listening on this machine (process, ports, ownership). READ-ONLY: this tool never stops or restarts anything; lifecycle actions live in the Service Console panel in the UI, where system-protected processes are refused. Use query to filter by name, pid, or port, and ownership to filter by how a service was attributed.",
		parameters: {
			query: {
				type: "string",
				description: "Case-insensitive substring matched against service name, pid, and listening ports (no command/cwd)"
			},
			ownership: {
				type: "string",
				enum: OWNERSHIP_LEVELS,
				description: "Only return services attributed at this level: conversation-confirmed / workspace-inferred / other-local / unknown / protected (refused for lifecycle actions)"
			},
			limit: {
				type: "integer",
				default: DEFAULT_LIMIT,
				description: `Maximum services to return, clamped to 1..${MAX_LIMIT} (default ${DEFAULT_LIMIT})`
			}
		},
		output: {
			schema: {
				type: "object",
				additionalProperties: false,
				properties: {
					scannedAt: {
						type: "integer",
						required: true,
						description: "Epoch milliseconds of the scan"
					},
					total: {
						type: "integer",
						required: true,
						description: "Services matching the filters before the limit is applied"
					},
					count: {
						type: "integer",
						required: true,
						description: "Services actually returned"
					},
					services: {
						type: "array",
						required: true,
						items: {
							type: "object",
							additionalProperties: false,
							properties: {
								id: {
									type: "string",
									required: true,
									description: "Stable service id used by Service Console APIs"
								},
								name: {
									type: "string",
									required: true,
									description: "Executable path or command name"
								},
								pid: {
									type: "integer",
									required: true
								},
								status: {
									type: "string",
									required: true,
									description: "Lifecycle status, e.g. running"
								},
								ownership: {
									type: "string",
									required: true,
									description: "Attribution level (see the ownership parameter)"
								},
								protected: {
									type: "boolean",
									required: true,
									description: "True when lifecycle actions on this service are refused (system/DSH-owning processes)"
								},
								protectionUnknown: {
									type: "boolean",
									required: true,
									description: "True when the protection status could not be determined; lifecycle actions are refused (fail-closed)"
								},
								ports: {
									type: "string",
									required: true,
									description: "Comma-separated listening ports"
								},
								restartable: {
									type: "boolean",
									required: true,
									description: "True when the launch ledger can safely reproduce this service (restart entry point)"
								},
								url: {
									type: "string",
									required: true,
									description: "Openable localhost URL for the first listener, empty when the service does not listen on a loopback address"
								},
								evidence: {
									type: "array",
									required: true,
									items: { type: "string" },
									description: "Fixed non-sensitive attribution/protection labels (no paths, commands, or raw evidence)"
								}
							}
						}
					}
				}
			},
			presentationMeta: (_args, value) => ({
				scannedAt: value.scannedAt,
				total: value.total,
				count: value.count,
				services: value.services.slice(0, 20).map((s) => ({
					id: s.id,
					name: s.name.slice(0, 80),
					ports: s.ports,
					ownership: s.ownership,
					protected: s.protected,
					protectionUnknown: s.protectionUnknown === true,
					restartable: s.restartable,
					url: typeof s.url === "string" && s.url !== "" ? s.url.slice(0, 2048) : null
				}))
			}),
			render: (_args, value) => {
				const lines = value.services.map((s) => {
					const tag = s.protected ? "[protected] " : "";
					const ev = s.evidence.length > 0 ? ` · ${s.evidence.join(" | ")}` : "";
					return `${tag}${s.name} :${s.ports} · pid ${s.pid} · ${s.ownership}${ev}`;
				});
				return [{
					type: "text",
					text: [`services ${value.count}/${value.total} (scanned ${new Date(value.scannedAt).toISOString()})`, ...lines].join("\n")
				}];
			}
		},
		isConcurrencySafe: () => true,
		timeoutMs: 15e3,
		presentCall: () => ({
			card: "generic",
			title: "List local services",
			kind: "execute"
		}),
		presentResult: (_args, result) => {
			const first = result.content.flatMap((item) => item.type === "text" ? [item.text] : []).join("\n").split("\n")[0] ?? "";
			return {
				card: "generic",
				...first === "" ? {} : { title: first.slice(0, 120) }
			};
		},
		async execute(args, exec) {
			const sessionId = exec?.agent?.id ?? null;
			const snap = await deps.snapshot(sessionId, exec?.signal);
			if (snap.scanError) throw new Error(snap.scanError.code + ": " + snap.scanError.message);
			let rows = snap.services;
			if (args.ownership !== void 0) rows = rows.filter((s) => s.ownership === args.ownership);
			if (args.query) {
				const q = args.query.toLowerCase();
				rows = rows.filter((s) => matchesQuery(q, s));
			}
			const total = rows.length;
			const limit = Math.min(Math.max(args.limit ?? DEFAULT_LIMIT, 1), MAX_LIMIT);
			const services = rows.slice(0, limit).map((s) => ({
				id: s.id,
				name: s.name,
				pid: s.pid,
				status: s.status,
				ownership: s.ownership,
				protected: s.protected,
				protectionUnknown: s.protectionUnknown === true,
				restartable: s.restartable,
				ports: s.listeners.map((l) => String(l.port)).join(", "),
				url: s.listeners.map((l) => l.url).filter((u) => typeof u === "string" && u !== "")[0] ?? "",
				evidence: publicEvidence(s)
			}));
			return {
				scannedAt: snap.scannedAt,
				total,
				count: services.length,
				services
			};
		}
	});
}
export { buildServiceTool };
