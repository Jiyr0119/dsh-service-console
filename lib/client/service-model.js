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
	for (const listener of svc.listeners) if (Number.isFinite(listener.port) && !ports.includes(listener.port)) ports.push(listener.port);
	return ports;
}
/** 可打开的本机地址（宿主只会给回环监听生成 url） */
function primaryUrl(svc) {
	for (const listener of svc.listeners) if (typeof listener.url === "string" && listener.url !== "") return listener.url;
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
export { GROUP_ORDER, SCOPE_VALUES, compareWithinGroup, countRows, groupServices, matchesQuery, primaryUrl, scopeIncludes, serviceSubtitle, shortPath, uniquePorts };
