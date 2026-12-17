import { runCommand, shellQuote } from "./process-inspector.js";
import { redact } from "./redaction.js";
// src/host/lifecycle.ts
function ok(data) {
	return {
		ok: true,
		data
	};
}
function err(code, message) {
	return {
		ok: false,
		error: {
			code,
			message
		}
	};
}
/**
* 变更操作前的 fail-closed 门禁：扫描不完整时拒绝任何 kill/restart。
*
* `buildSnapshot` 在 ps/lsof 失败时仍会返回快照（带 scanError / unverified 进程），
* 这里必须先拦住整次操作——否则「扫描失败 → 服务列表为空」会被当成成功。
*/
function guardIncompleteScan(s) {
	if (s.scanError) return err("SCAN_FAILED", "扫描不完整（" + s.scanError.code + "），已禁止变更操作，请稍后重试");
	return null;
}
/** 目标进程的保护状态是否已确认为「可操作」 */
function guardProtection(svc) {
	if (svc.protectionUnknown === true) return err("PROTECTION_UNKNOWN", "无法判定该进程的保护状态，已禁止操作");
	if (svc.protected) return err("PROTECTED_PROCESS", "该进程受保护，不能通过 Service Console 操作");
	return null;
}
async function stopService(deps, serviceId, mode) {
	const s = await deps.buildSnapshot();
	const incomplete = guardIncompleteScan(s);
	if (incomplete) return incomplete;
	const svc = s.services.find((x) => x.id === serviceId);
	if (!svc) return err("TARGET_GONE", "该服务已结束，列表已刷新");
	const blocked = guardProtection(svc);
	if (blocked) return blocked;
	const target = svc.processGroupId ? "-" + svc.processGroupId : String(svc.pid);
	await (deps.commandRunner || runCommand)("kill -TERM " + target, 3e3);
	const deadline = Date.now() + (deps.config.gracefulTimeout || 3e3);
	while (Date.now() < deadline) {
		await deps.timer.timeout(400);
		const re = await deps.buildSnapshot();
		if (re.scanError) continue;
		if (!re.services.some((x) => x.id === serviceId)) {
			deps.logAction(serviceId, "stop", "stopped");
			return ok({ result: "stopped" });
		}
	}
	if (deps.config.forceKill) {
		await (deps.commandRunner || runCommand)("kill -KILL " + target, 3e3);
		deps.logAction(serviceId, "stop", "force-killed");
		return ok({ result: "force-killed" });
	}
	deps.logAction(serviceId, "stop", "timeout", "GRACEFUL_TIMEOUT");
	return err("GRACEFUL_TIMEOUT", "服务未在等待时间内退出，可重试或在设置允许时强制终止");
}
async function restartService(deps, serviceId) {
	const s = await deps.buildSnapshot();
	const incomplete = guardIncompleteScan(s);
	if (incomplete) return incomplete;
	const svc = s.services.find((x) => x.id === serviceId);
	if (!svc) return err("TARGET_GONE", "该服务已结束，列表已刷新");
	const blocked = guardProtection(svc);
	if (blocked) return blocked;
	if (!svc.restartable) return err("RESTART_UNSAFE", "缺少安全复现启动所需的信息，不能重启");
	const entry = deps.ledgerList().find((l) => svc.cwd && l.cwd && svc.cwd.indexOf(l.cwd) === 0);
	if (!entry) return err("RESTART_UNSAFE", "缺少启动命令记录，不能重启");
	const stopped = await stopService(deps, serviceId, "graceful");
	if (!stopped.ok && stopped.error?.code !== "TARGET_GONE") return stopped;
	const cmd = "cd " + shellQuote(entry.cwd || ".") + " && " + entry.command;
	await (deps.commandRunner || runCommand)(cmd + " >/dev/null 2>&1 &", 3e3);
	deps.logAction(serviceId, "restart", "started");
	return ok({
		result: "started",
		command: redact(entry.command) ?? entry.command
	});
}
export { restartService, stopService };
