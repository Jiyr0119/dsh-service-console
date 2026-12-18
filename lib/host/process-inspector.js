import { execFile, execFileSync } from "node:child_process";
// src/host/process-inspector.ts
const MONTHS = {
	Jan: 1,
	Feb: 2,
	Mar: 3,
	Apr: 4,
	May: 5,
	Jun: 6,
	Jul: 7,
	Aug: 8,
	Sep: 9,
	Oct: 10,
	Nov: 11,
	Dec: 12
};
/**
* 异步命令执行（可取消）：`execFile('/bin/sh', ['-c', …])` + `signal`。
*
* 扫描链路上的一切命令都必须走这里——`execFileSync` 无法响应取消，
* 面板的 8s 超时与模型的 `exec.signal` 都只能等进程自己结束。
* 取消/超时按「已结束但输出不完整」返回（code 125），由上层记为 partial。
*/
function runCommandAsync(command, timeoutMs = 5e3, signal) {
	return new Promise((resolve) => {
		execFile("/bin/sh", ["-c", command], {
			encoding: "utf8",
			timeout: timeoutMs,
			signal,
			maxBuffer: 16777216
		}, (error, stdout, stderr) => {
			if (!error) {
				resolve({
					stdout: String(stdout ?? ""),
					stderr: String(stderr ?? ""),
					code: 0
				});
				return;
			}
			const e = error;
			const aborted = signal?.aborted === true || e.name === "AbortError";
			const timedOut = e.killed === true && aborted !== true;
			const exitCode = typeof e.code === "number" ? e.code : typeof e.status === "number" ? e.status : 1;
			const stderrText = String(stderr ?? "");
			resolve({
				stdout: String(stdout ?? ""),
				stderr: stderrText !== "" ? stderrText : String(e.message ?? ""),
				code: aborted || timedOut ? 125 : exitCode
			});
		});
	});
}
function runCommand(command, timeoutMs) {
	try {
		return {
			stdout: execFileSync("/bin/sh", ["-c", command], {
				encoding: "utf8",
				timeout: timeoutMs || 5e3,
				stdio: [
					"ignore",
					"pipe",
					"pipe"
				],
				maxBuffer: 16777216
			}),
			stderr: "",
			code: 0
		};
	} catch (e) {
		const err = e;
		return {
			stdout: typeof err.stdout === "string" ? err.stdout : err.stdout ? String(err.stdout) : "",
			stderr: typeof err.stderr === "string" ? err.stderr : err.stderr ? String(err.stderr) : "",
			code: err.status ?? 1
		};
	}
}
/**
* 解析 `lsof -F<fields>` 输出（每条记录：p/c/f/n 前缀行）。
* @param stdout lsof 字段模式输出
*/
function parseLsofFieldOutput(stdout) {
	const rows = [];
	let current = null;
	let pendingFd = null;
	for (const line of String(stdout).split("\n")) {
		if (line === "") continue;
		const tag = line.slice(0, 1);
		const value = line.slice(1);
		if (tag === "p") {
			const pid = parseInt(value, 10);
			if (!Number.isFinite(pid)) {
				current = null;
				pendingFd = null;
				continue;
			}
			current = {
				pid,
				command: "",
				uid: null,
				names: [],
				cwd: null
			};
			rows.push(current);
			pendingFd = null;
			continue;
		}
		if (current === null) continue;
		if (tag === "c") current.command = value;
		else if (tag === "u") {
			const uid = parseInt(value, 10);
			if (Number.isFinite(uid)) current.uid = uid;
		} else if (tag === "f") pendingFd = value;
		else if (tag === "n") {
			if (pendingFd === "cwd") current.cwd = value;
			else current.names.push(value);
		}
	}
	return rows.filter((row) => Number.isFinite(row.pid));
}
/**
* 解析带 uid 的 ps 输出。
* 列顺序：pid ppid pgid uid user lstart(5 token: Www Mmm D HH:MM:SS YYYY) command...
* @param stdout ps 输出
*/
function parsePsIdentity(stdout) {
	const rows = [];
	for (const line of String(stdout).split("\n")) {
		const t = line.trim();
		if (t === "") continue;
		const parts = t.split(/\s+/);
		if (parts.length < 11) continue;
		const pid = parseInt(parts[0], 10);
		const ppid = parseInt(parts[1], 10);
		const pgid = parseInt(parts[2], 10);
		const uid = parseInt(parts[3], 10);
		if (!Number.isFinite(pid) || !Number.isFinite(ppid)) continue;
		const lstart = parts.slice(5, 10).join(" ");
		rows.push({
			pid,
			ppid,
			pgid: Number.isFinite(pgid) ? pgid : null,
			uid: Number.isFinite(uid) ? uid : null,
			user: parts[4] ?? null,
			lstart,
			startedAt: parseLstart(lstart),
			command: parts.slice(10).join(" ")
		});
	}
	return rows;
}
/**
* 解析 `ps -o pid=,ppid=,pgid=,lstart=,command= -p <pids>` 的单次合并输出。
* lstart 固定占 5 个 token（Www Mmm D HH:MM:SS YYYY），command 是余下全部。
* @param stdout ps 输出
*/
function parsePsCombined(stdout) {
	const rows = [];
	for (const line of String(stdout).split("\n")) {
		const t = line.trim();
		if (t === "") continue;
		const parts = t.split(/\s+/);
		if (parts.length < 10) continue;
		const pid = parseInt(parts[0], 10);
		const ppid = parseInt(parts[1], 10);
		const pgid = parseInt(parts[2], 10);
		if (!Number.isFinite(pid) || !Number.isFinite(ppid)) continue;
		const user = parts[3] || null;
		const lstart = parts.slice(4, 9).join(" ");
		rows.push({
			pid,
			ppid,
			pgid: Number.isFinite(pgid) ? pgid : null,
			user,
			lstart,
			startedAt: parseLstart(lstart),
			command: parts.slice(9).join(" ")
		});
	}
	return rows;
}
/** 地址语法推断协议：`[::1]:80` / `[fe80::1]:80` 视为 tcp6，其余 tcp */
function protocolOfAddress(address) {
	return address.startsWith("[") ? "tcp6" : "tcp";
}
function parseLstart(str) {
	const parts = String(str).trim().split(/\s+/);
	if (parts.length < 5) return null;
	const mon = MONTHS[parts[1]];
	const day = parseInt(parts[2], 10);
	const year = parseInt(parts[4], 10);
	if (!mon || !day || !year || !parts[3]) return null;
	const iso = year + "-" + String(mon).padStart(2, "0") + "-" + String(day).padStart(2, "0") + "T" + parts[3];
	const t = Date.parse(iso);
	return Number.isFinite(t) ? t : null;
}
function parseListenRows(stdout) {
	const rows = [];
	for (const line of String(stdout).split("\n")) {
		const t = line.trim();
		if (!t || t.startsWith("COMMAND")) continue;
		const m = t.match(/^(\S+)\s+(\d+)\s+(\S+)\s+(\S+)\s+(\S+)\s+(\S+)\s+(\S+)\s+(\S+)\s+(.+)$/);
		if (!m) continue;
		const name = m[9].trim();
		if (!/\(LISTEN\)$/.test(name)) continue;
		rows.push({
			command: m[1],
			pid: parseInt(m[2], 10),
			user: m[3],
			fd: m[4],
			type: m[5],
			address: name.replace(/\s*\(LISTEN\)$/, "")
		});
	}
	return rows;
}
function parsePsRows(stdout) {
	const rows = [];
	for (const line of String(stdout).split("\n")) {
		const t = line.trim();
		if (!t) continue;
		const parts = t.split(/\s+/);
		const pid = parseInt(parts[0], 10);
		const ppid = parseInt(parts[1], 10);
		if (!Number.isFinite(pid) || !Number.isFinite(ppid)) continue;
		const lstart = parts.slice(2, 7).join(" ");
		rows.push({
			pid,
			ppid,
			lstart,
			startedAt: parseLstart(lstart),
			command: parts.slice(7).join(" ")
		});
	}
	return rows;
}
function parseAddress(addr) {
	let host = null;
	let port = null;
	let m = String(addr).match(/^\[([^\]]+)\]:(.+)$/);
	if (m) {
		host = m[1];
		port = parseInt(m[2], 10);
	} else {
		m = String(addr).match(/^(.+):(\d+)$/);
		if (m) {
			host = m[1];
			port = parseInt(m[2], 10);
		}
	}
	return {
		host,
		port
	};
}
function shellQuote(s) {
	return "'" + String(s).replace(/'/g, "'\\''") + "'";
}
/**
* 进程展示名：把可执行文件路径压成人类可读的名字。
*
* `ps` 的首 token 是完整路径（`/System/.../ControlCenter`、`/usr/libexec/rapportd`），
* 直接当服务名会让面板变成一列路径。规则：
* - macOS `.app` 包内进程取 App 名（`DeepSeek Harness.app/Contents/MacOS/DeepSeek Harness` → `DeepSeek Harness`）
* - 其余取 basename（`postgres`、`rapportd`、`node`）
* - 去掉 ps 附加的 ` (deleted)` / ` (2024-…)` 后缀
*
* 只做展示，不参与身份判定（serviceId / fingerprint 仍用完整命令）。
*/
function displayNameOf(command) {
	const raw = String(command ?? "").trim();
	if (raw === "") return null;
	const normalizedRaw = raw.replace(/\\/g, "/");
	const bundle = /([^/]+)\.app\/Contents\//i.exec(normalizedRaw);
	if (bundle !== null) return bundle[1].trim();
	const quoted = /^(["'])(.*?)\1/.exec(raw);
	const executable = (quoted !== null ? quoted[2] : raw.split(/\s+/)[0] ?? "").trim();
	if (executable === "") return null;
	const normalized = executable.replace(/\\/g, "/");
	const base = normalized.split("/").pop() ?? normalized;
	return base.replace(/\s+\(deleted\)$/i, "").replace(/\s+\([^)]*\)$/i, "") || base;
}
async function scanRaw(commandRunner = runCommandAsync, signal, commandTimeoutMs = 5e3) {
	const partialWarnings = [];
	const run = (command) => commandRunner(command, commandTimeoutMs, signal);
	const tcp = await run("lsof -nP -iTCP -sTCP:LISTEN -Fpcnu");
	let scanError = null;
	if (tcp.code === 125) {
		partialWarnings.push("TCP listener scan aborted");
		scanError = {
			code: "SCAN_TIMEOUT",
			message: "scan aborted (timeout or cancellation)"
		};
	} else if (tcp.code === 1 && tcp.stderr.trim() !== "") {
		partialWarnings.push("TCP listener scan exit=1 with stderr");
		const denied = /permission denied|operation not permitted/i.test(tcp.stderr);
		scanError = {
			code: denied ? "PERMISSION_DENIED" : "SCAN_FAILED",
			message: denied ? "lsof was denied permission to list sockets" : "lsof exited with 1: " + tcp.stderr.trim().slice(0, 200)
		};
	} else if (tcp.code !== 0 && tcp.code !== null && tcp.code !== 1) {
		partialWarnings.push("TCP listener scan exit=" + String(tcp.code));
		const denied = /permission denied|operation not permitted/i.test(tcp.stderr);
		scanError = {
			code: denied ? "PERMISSION_DENIED" : "SCAN_FAILED",
			message: denied ? "lsof was denied permission to list sockets" : "lsof exited with " + String(tcp.code)
		};
	}
	const groups = parseLsofFieldOutput(tcp.stdout);
	const listeners = [];
	const pidSet = /* @__PURE__ */ new Set();
	const seenListeners = /* @__PURE__ */ new Set();
	const uidByPid = /* @__PURE__ */ new Map();
	for (const group of groups) {
		if (group.uid !== null && !uidByPid.has(group.pid)) uidByPid.set(group.pid, group.uid);
		for (const name of group.names) {
			const { host, port } = parseAddress(name);
			if (host === null || port === null) continue;
			const protocol = protocolOfAddress(name);
			const key = group.pid + "|" + host + "|" + port + "|" + protocol;
			if (seenListeners.has(key)) continue;
			seenListeners.add(key);
			listeners.push({
				pid: group.pid,
				host,
				port,
				protocol,
				user: null,
				uid: uidByPid.get(group.pid) ?? group.uid
			});
			pidSet.add(group.pid);
		}
	}
	const procs = /* @__PURE__ */ new Map();
	const unverifiedPids = /* @__PURE__ */ new Map();
	if (pidSet.size > 0) {
		const pidList = [...pidSet].join(",");
		const [cwdRes, psRes] = await Promise.all([run("lsof -a -p " + pidList + " -d cwd -Fpcn"), run("ps -ww -o pid=,ppid=,pgid=,user=,lstart=,command= -p " + pidList)]);
		if (cwdRes.code === 125) partialWarnings.push("cwd scan aborted");
		else if (cwdRes.code !== 0 && cwdRes.code !== null) partialWarnings.push("cwd scan partial");
		const cwdByPid = /* @__PURE__ */ new Map();
		for (const group of parseLsofFieldOutput(cwdRes.stdout)) if (group.cwd !== null) cwdByPid.set(group.pid, group.cwd);
		const psRows = parsePsCombined(psRes.stdout);
		if (psRes.code === 125) partialWarnings.push("ps detail aborted");
		else if (psRes.code !== 0 && psRes.code !== null && psRows.length === 0) partialWarnings.push("ps detail failed");
		else if (psRes.code !== 0 && psRes.code !== null) partialWarnings.push("ps detail partial");
		for (const row of psRows) procs.set(row.pid, {
			pid: row.pid,
			ppid: row.ppid,
			startedAt: row.startedAt,
			command: row.command || null,
			name: displayNameOf(row.command),
			pgid: row.pgid,
			cwd: cwdByPid.get(row.pid) ?? null,
			user: row.user
		});
		for (const pid of pidSet) {
			if (procs.has(pid)) continue;
			const psDenied = /permission denied|operation not permitted/i.test(psRes.stderr);
			const reason = psRes.code === 125 ? "process detail scan timed out" : psDenied && psRows.length === 0 ? "process detail scan denied permission" : psRows.length === 0 ? "process detail scan returned no output" : "process detail missing for pid " + String(pid);
			unverifiedPids.set(pid, reason);
		}
		for (const listener of listeners) listener.user = procs.get(listener.pid)?.user ?? null;
	}
	return {
		listeners,
		procs,
		partialWarnings,
		unverifiedPids,
		scanError
	};
}
export { displayNameOf, parseAddress, parseListenRows, parseLsofFieldOutput, parseLstart, parsePsCombined, parsePsIdentity, parsePsRows, protocolOfAddress, runCommand, runCommandAsync, scanRaw, shellQuote };
