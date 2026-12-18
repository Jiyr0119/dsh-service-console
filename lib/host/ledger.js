import { redact } from "./redaction.js";
import { parseSafeArgv } from "./argv.js";
// src/host/ledger.ts
const DEV_COMMAND_RE = /(npm (run|start|dev)|pnpm (run|dev|start)|yarn (dev|start)|next dev|vite|uvicorn|gunicorn|flask run|django runserver|cargo run|node (server|app|index)|python3? -m (http.server|uvicorn)|serve|http-server|nodemon|tsx watch|deno run)/;
var SessionLedger = class {
	entries = [];
	get list() {
		return this.entries;
	}
	/**
	* 观察一次已结算的 bash 调用。
	* @param exec tools/result 的 ToolExecution
	* @param result tools/result 的结果（M3：失败/被拒绝的调用不落台账；缺省视为成功）
	*/
	observe(exec, result) {
		try {
			if (!exec || exec.name !== "bash") return;
			if (result?.isError === true) return;
			const args = exec.arguments ?? exec.args ?? {};
			const rawCommand = String(args.command || "");
			if (!DEV_COMMAND_RE.test(rawCommand)) return;
			const command = redact(rawCommand) ?? "[redacted]";
			const argv = command === rawCommand ? parseSafeArgv(rawCommand) : null;
			let sessionKey = null;
			try {
				sessionKey = exec.agent && (exec.agent.id || exec.agent.sessionId) || null;
			} catch {
				sessionKey = null;
			}
			this.entries.push({
				at: Date.now(),
				command,
				cwd: typeof args.workdir === "string" ? args.workdir : null,
				sessionKey,
				redacted: command,
				argv
			});
			if (this.entries.length > 200) this.entries.shift();
		} catch (err) {}
	}
};
export { DEV_COMMAND_RE, SessionLedger };
