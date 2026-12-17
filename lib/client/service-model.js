import { ownershipLevel } from "./service-list-view.js";
// src/client/service-model.ts
const SCOPE_VALUES = [
	"conversation",
	"workspace",
	"machine"
];
/** 分组展示顺序：用户自己的服务在前，系统/受保护进程在后 */
const GROUP_ORDER = [
	"conversation-confirmed",
	"workspace-inferred",
	"other-local",
	"unknown",
	"protected"
];
/**
* 范围过滤：本对话 / 工作区 / 本机。
* 受保护进程不属于任何归属范围，但也不该消失在界面里——它在每个范围下都保留，
* 由列表把它收进默认折叠的「受保护」分组。
*/
function scopeIncludes(level, scope) {
	if (level === "protected") return true;
	if (scope === "machine") return true;
	if (scope === "workspace") return level === "conversation-confirmed" || level === "workspace-inferred";
	return level === "conversation-confirmed";
}
/** 搜索：服务名、pid、命令、cwd、端口（大小写不敏感） */
function matchesQuery(svc, query) {
	const q = query.trim().toLowerCase();
	if (q === "") return true;
	if (svc.name.toLowerCase().includes(q)) return true;
	if (String(svc.pid).includes(q)) return true;
	if ((svc.commandSummary ?? "").toLowerCase().includes(q)) return true;
	if ((svc.cwd ?? "").toLowerCase().includes(q)) return true;
	return svc.listeners.some((l) => String(l.port).includes(q));
}
/** 组内排序：展示名优先（数字感知），同名按 pid */
function compareWithinGroup(a, b) {
	const byName = a.name.localeCompare(b.name, void 0, {
		numeric: true,
		sensitivity: "base"
	});
	return byName !== 0 ? byName : a.pid - b.pid;
}
/**
* 一次投影：范围 → 未知开关 → 搜索 → 按归属分组 → 组内排序。
* 返回的组只包含有行的档位，调用方按顺序渲染即可画出分组计数。
*/
function groupServices(services, options) {
	const buckets = /* @__PURE__ */ new Map();
	for (const svc of services) {
		const level = ownershipLevel(svc.ownership);
		if (!scopeIncludes(level, options.scope)) continue;
		if (!options.showUnknown && level === "unknown") continue;
		if (!matchesQuery(svc, options.query)) continue;
		const bucket = buckets.get(level);
		if (bucket === void 0) buckets.set(level, [svc]);
		else bucket.push(svc);
	}
	const groups = [];
	for (const level of GROUP_ORDER) {
		const rows = buckets.get(level);
		if (rows === void 0 || rows.length === 0) continue;
		rows.sort(compareWithinGroup);
		groups.push({
			level,
			rows
		});
	}
	return groups;
}
/** 分组内行数合计（搜索/范围过滤后） */
function countRows(groups) {
	return groups.reduce((total, group) => total + group.rows.length, 0);
}
/** 去重后的端口（保持监听顺序；同一端口 v4/v6 双监听只留一次） */
function uniquePorts(svc) {
	const ports = [];
	for (const listener of svc.listeners ?? []) if (Number.isFinite(listener.port) && !ports.includes(listener.port)) ports.push(listener.port);
	return ports;
}
/** 可打开的本机地址（宿主只会给回环监听生成 url） */
function primaryUrl(svc) {
	for (const listener of svc.listeners ?? []) if (typeof listener.url === "string" && listener.url !== "") return listener.url;
	return null;
}
/**
* 路径压缩：把用户主目录写成 `~`，让长 cwd 在窄栏里保留有信息量的尾部。
* 兼容 macOS/Linux（/Users/x、/home/x）与 Windows（C:\Users\x）。
*/
function shortPath(value) {
	const path = String(value ?? "");
	if (path === "") return "";
	return path.replace(/^(\/Users\/[^/]+|\/home\/[^/]+|[A-Za-z]:\\Users\\[^\\]+)(?=$|[\\/])/, "~");
}
/** 行副标题：优先工作目录；根目录/缺失时退回命令（比 ` / ` 更有信息量） */
function serviceSubtitle(svc) {
	const cwd = String(svc.cwd ?? "");
	if (cwd !== "" && cwd !== "/") return shortPath(cwd);
	const command = String(svc.commandSummary ?? "");
	return command !== "" ? command : "—";
}
/** 每组首屏渲染行数，也是每次「加载更多」的增量 */
const GROUP_PAGE_SIZE = 40;
/**
* 分组 → 有界渲染计划。
* @param groups `groupServices` 的结果（每组已排序）
* @param limits 各分组当前上限；缺省为 `GROUP_PAGE_SIZE`
*/
function pageGroups(groups, limits = {}) {
	return groups.map((group) => {
		const requested = limits[group.level];
		const limit = Math.min(group.rows.length, Math.max(40, Number.isFinite(requested) ? Math.trunc(requested) : 40));
		return {
			level: group.level,
			rows: group.rows.slice(0, limit),
			total: group.rows.length,
			hidden: group.rows.length - limit
		};
	});
}
/** 下一次「加载更多」应使用的上限（非法值回退到首屏值 + 一页） */
function nextGroupLimit(current) {
	return (Number.isFinite(current) && current > 0 ? Math.trunc(current) : 40) + 40;
}
/** 错误码 → 词典里的下一步提示键（仅收录有确定处理建议的码） */
const SCAN_ERROR_HINT_KEYS = {
	SCAN_TIMEOUT: "err.help.SCAN_TIMEOUT",
	SCAN_FAILED: "err.help.SCAN_FAILED",
	PERMISSION_DENIED: "err.help.PERMISSION_DENIED"
};
/** 扫描错误码 → 提示键；未知/缺失返回 null（不发散猜测） */
function scanErrorHintKey(code) {
	if (code === null || code === void 0 || code === "") return null;
	return Object.hasOwn(SCAN_ERROR_HINT_KEYS, code) ? SCAN_ERROR_HINT_KEYS[code] : null;
}
/**
* 一行里最多展示 3 枚端口胶囊，其余收进 `+N`；检查器需要能看全。
* 按端口去重（同一端口的 v4/v6 双监听只留一条），优先保留带 URL 的监听。
*/
function listeningEndpoints(svc) {
	const byPort = /* @__PURE__ */ new Map();
	for (const listener of svc.listeners ?? []) {
		if (!Number.isFinite(listener.port)) continue;
		const url = typeof listener.url === "string" && listener.url !== "" ? listener.url : null;
		const existing = byPort.get(listener.port);
		if (existing === void 0) {
			byPort.set(listener.port, {
				port: listener.port,
				host: typeof listener.host === "string" ? listener.host : "",
				protocol: typeof listener.protocol === "string" && listener.protocol !== "" ? listener.protocol : "tcp",
				url
			});
			continue;
		}
		if (existing.url === null && url !== null) byPort.set(listener.port, {
			...existing,
			url
		});
	}
	return [...byPort.values()].sort((a, b) => a.port - b.port);
}
/** 是否应该武装下一次自动扫描：只在用户看得见、且没有扫描在途时轮询 */
function shouldScheduleAutoScan(input) {
	return input.tabVisible && !input.pageHidden && input.refreshInterval > 0 && input.phase !== "scanning";
}
/** 失败后第一次自动重试的等待时间（确定性错误不重试） */
const SCAN_BACKOFF_BASE_MS = 3e4;
/** 自动重试等待时间上限 */
const SCAN_BACKOFF_MAX_MS = 3e5;
/**
* 确定性扫描错误：重试不会自愈，继续轮询只会反复播报同一错误。
* 权限被拒、非本机来源、请求非法都属于这一类。
*/
const DETERMINISTIC_SCAN_ERRORS = /* @__PURE__ */ new Set([
	"PERMISSION_DENIED",
	"FORBIDDEN_REMOTE",
	"BAD_REQUEST"
]);
/** 该错误是否值得自动重试（确定性错误一律不自动重试） */
function isDeterministicScanError(code) {
	return typeof code === "string" && code !== "" && DETERMINISTIC_SCAN_ERRORS.has(code);
}
/**
* 下一次自动扫描的延迟（毫秒）；返回 null 表示不再武装定时器。
*
* 失败态不再沿用普通刷新间隔：确定性错误（如权限被拒）直接停试；
* 其余错误按 30s 起、逐次翻倍、上限 5 分钟退避——避免每 5 秒重挂一次
* `role="alert"` 的错误块。空白期由用户点「重试」手动恢复。
*/
function autoScanDelay(input) {
	if (!shouldScheduleAutoScan(input)) return null;
	if (input.phase !== "error" && input.phase !== "timeout") return input.refreshInterval;
	if (isDeterministicScanError(input.errCode)) return null;
	const streak = Math.max(1, Math.trunc(Number(input.failureStreak) || 1));
	return Math.min(SCAN_BACKOFF_MAX_MS, SCAN_BACKOFF_BASE_MS * 2 ** (streak - 1));
}
export { GROUP_ORDER, GROUP_PAGE_SIZE, SCAN_BACKOFF_BASE_MS, SCAN_BACKOFF_MAX_MS, SCOPE_VALUES, autoScanDelay, compareWithinGroup, countRows, groupServices, isDeterministicScanError, listeningEndpoints, matchesQuery, nextGroupLimit, pageGroups, primaryUrl, scanErrorHintKey, scopeIncludes, serviceSubtitle, shortPath, shouldScheduleAutoScan, uniquePorts };
