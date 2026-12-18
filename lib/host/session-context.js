// src/host/session-context.ts
/** 会话 id 形状（防止超长/控制字符/伪造缓存键进入日志与缓存） */
const SESSION_ID_RE = /^[A-Za-z0-9_.:-]{1,128}$/;
/**
* 把 wire 上的 `sessionId` 解析为服务端已知会话。
* @param sessions `ctx.get('sessions')`（可缺省：无会话服务的组合）
* @param raw wire 里的 sessionId（不可信）
*/
function resolveSessionContext(sessions, raw) {
	if (typeof raw !== "string" || !SESSION_ID_RE.test(raw)) return {
		sessionId: null,
		cacheKey: "machine",
		verified: false
	};
	if (sessions === void 0 || sessions === null || typeof sessions.get !== "function") return {
		sessionId: null,
		cacheKey: "machine",
		verified: false
	};
	let session;
	try {
		session = sessions.get(raw);
	} catch {
		session = void 0;
	}
	if (session === void 0 || session === null) return {
		sessionId: null,
		cacheKey: "machine",
		verified: false
	};
	const rec = session;
	const canonical = typeof rec.id === "string" && rec.id !== "" ? rec.id : raw;
	if (!SESSION_ID_RE.test(canonical)) return {
		sessionId: null,
		cacheKey: "machine",
		verified: false
	};
	return {
		sessionId: canonical,
		cacheKey: "sess:" + canonical,
		verified: true
	};
}
export { SESSION_ID_RE, resolveSessionContext };
