import { displayNameOf, runCommandAsync, scanRaw } from "./process-inspector.js";
import { redactSummary } from "./redaction.js";
import { classifyOwnership, commandDigest, selectRestartEntry } from "./ownership.js";
import { classifyProtection } from "./protection.js";
import { createHash } from "node:crypto";
// src/host/service-registry.ts
/** 命令摘要上限（M3 确认框要展示完整命令；有界防超大 argv 撑爆快照/日志） */
const MAX_COMMAND_SUMMARY = 400;
function sha256Hex(input) {
	return createHash("sha256").update(input).digest("hex");
}
function isLocalhost(host) {
	return host === "127.0.0.1" || host === "::1" || host === "localhost";
}
/** 归属分组顺序（面板/工具一致：本次对话 → 工作区 → 本机其他 → 未知 → 受保护） */
const OWNERSHIP_RANK = {
	"conversation-confirmed": 0,
	"workspace-inferred": 1,
	"other-local": 2,
	unknown: 3,
	protected: 4
};
async function buildSnapshot(ledgers, workspaces, commandRunner = runCommandAsync, guard = {}, context = {}, signal, commandTimeoutMs) {
	const raw = await scanRaw(commandRunner, signal, commandTimeoutMs);
	const byPid = /* @__PURE__ */ new Map();
	for (const l of raw.listeners) {
		if (!byPid.has(l.pid)) byPid.set(l.pid, []);
		byPid.get(l.pid).push({
			host: l.host,
			port: l.port,
			protocol: l.protocol,
			user: l.user,
			uid: l.uid
		});
	}
	const services = [];
	for (const [pid, listeners] of byPid) {
		const proc = raw.procs.get(pid);
		const command = proc ? proc.command : null;
		const cwd = proc ? proc.cwd : null;
		const startedAt = proc ? proc.startedAt : null;
		const uid = listeners.find((l) => typeof l.uid === "number")?.uid ?? null;
		const fpSource = [
			pid,
			startedAt,
			command || "",
			cwd || "",
			listeners.map((l) => l.host + ":" + l.port).sort().join(",")
		].join("|");
		const serviceId = "svc_" + sha256Hex(fpSource).slice(0, 12);
		const cls = classifyOwnership({
			cwd,
			command,
			startedAt
		}, ledgers, workspaces, context);
		const digest = commandDigest(command);
		const listenersFinal = listeners.map((l) => ({
			...l,
			url: isLocalhost(l.host) ? "http://localhost:" + l.port : null
		}));
		const prot = classifyProtection({
			pid,
			uid,
			name: proc?.name,
			command,
			cwd,
			listeners
		}, guard);
		const restart = selectRestartEntry({
			cwd,
			startedAt,
			commandDigest: digest
		}, ledgers, context.sessionId ?? null);
		const unverifiedReason = raw.unverifiedPids.get(pid);
		const protectionUnknown = unverifiedReason !== void 0;
		const blocked = prot.protected || protectionUnknown;
		const evidence = [...prot.evidence];
		if (protectionUnknown) evidence.push("protection unknown: " + unverifiedReason + " — lifecycle actions disabled (fail-closed)");
		evidence.push(...cls.evidence);
		services.push({
			id: serviceId,
			status: "running",
			ownership: prot.protected ? "protected" : cls.ownership,
			confidence: cls.confidence,
			name: displayNameOf(command) ?? proc?.name ?? "unknown",
			pid,
			processGroupId: proc?.pgid ?? null,
			parentPid: proc?.ppid ?? null,
			commandSummary: redactSummary(command, 400),
			commandDigest: digest === "" ? null : digest,
			cwd,
			startedAt,
			uid,
			listeners: listenersFinal,
			restartable: restart.reason === "ok",
			protected: blocked,
			protectionUnknown,
			ownershipEvidence: evidence,
			fingerprint: "sha256:" + sha256Hex(fpSource)
		});
	}
	services.sort((a, b) => {
		const byOwnership = OWNERSHIP_RANK[a.ownership] - OWNERSHIP_RANK[b.ownership];
		if (byOwnership !== 0) return byOwnership;
		const byName = a.name.localeCompare(b.name, void 0, {
			numeric: true,
			sensitivity: "base"
		});
		return byName !== 0 ? byName : a.pid - b.pid;
	});
	return {
		scannedAt: Date.now(),
		count: services.length,
		services,
		partialWarnings: raw.partialWarnings,
		ledgerCount: ledgers.length,
		scanError: raw.scanError ?? null
	};
}
export { MAX_COMMAND_SUMMARY, buildSnapshot };
