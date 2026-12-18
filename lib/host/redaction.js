// src/host/redaction.ts
/** 敏感名称（header / query / JSON / env / flag 共用；大小写不敏感） */
const SENSITIVE_WORD = /token|secret|password|passwd|passphrase|api[-_]?key|access[-_]?key|private[-_]?key|client[-_]?secret|credential|authorization|auth[-_]?token|refresh[-_]?token|cookie|session[-_]?id|signature|bearer/i;
/** `key` / `sig` 这类短名只在词边界命中（`monkey`、`signal` 不误伤） */
const SHORT_SENSITIVE = /(?:^|[-_.])(?:key|sig)(?:$|[-_.])/i;
function isSensitiveName(name) {
	return SENSITIVE_WORD.test(name) || SHORT_SENSITIVE.test(name);
}
/** flag 值/环境赋值里允许的「整段值」：引号（可含空格）或非分隔符 token */
const VALUE_PATTERN = `("(?:[^"\\\\]|\\\\.)*"|'(?:[^'\\\\]|\\\\.)*'|[^\\s&|;'"]+)`;
function redactUrlUserinfo(input) {
	return input.replace(/(\b[a-z][a-z0-9+.-]*:\/\/)[^\s/@:]*:[^\s/@]+@/gi, "$1***@");
}
function redactQuery(input) {
	return input.replace(/([?&])([^=&\s#'"]+)=([^&\s#'"]*)/g, (match, sep, rawName) => {
		let name = rawName;
		try {
			name = decodeURIComponent(rawName);
		} catch {}
		if (!isSensitiveName(name)) return match;
		return sep + rawName + "=***";
	});
}
function redactJson(input) {
	return input.replace(/(["'])([A-Za-z0-9_.-]+)\1\s*:\s*("[^"]*"|'[^']*'|[^\s,}\]]+)/g, (match, quote, name) => {
		if (!isSensitiveName(name)) return match;
		return quote + name + quote + ": \"***\"";
	});
}
function redactHeaders(input) {
	return input.replace(/(\b[A-Za-z0-9][A-Za-z0-9_-]*\s*:\s*)(?:(?:bearer|basic|token)\s+)?([^\r\n'"]+)/gi, (match, head, value) => {
		if (!isSensitiveName(head.replace(/\s*:\s*$/, ""))) return match;
		const trimmed = value.replace(/\s+$/, "");
		if (trimmed === "" || trimmed === "***") return match;
		return head + "***" + value.slice(trimmed.length);
	});
}
function redactBearer(input) {
	return input.replace(/\b(Bearer|Basic)\s+[A-Za-z0-9._~+/=-]{4,}/gi, "$1 ***");
}
function redactJwt(input) {
	return input.replace(/\b(eyJ[a-zA-Z0-9_-]{10,}\.[a-zA-Z0-9_-]{10,}\.[a-zA-Z0-9_-]{10,})\b/g, "***");
}
function redactEnvAssignments(input) {
	const re = new RegExp(`(^|[\\s;&|(])((?:export\\s+)?)([A-Za-z_][A-Za-z0-9_]*)\\s*=\\s*${VALUE_PATTERN}`, "g");
	return input.replace(re, (match, boundary, exportPrefix, name) => {
		if (!isSensitiveName(name)) return match;
		return boundary + exportPrefix + name + "=***";
	});
}
function redactFlagWithEquals(input) {
	const re = new RegExp(`(^|\\s)(--?[A-Za-z0-9][A-Za-z0-9_-]*)(\\s*[=:]\\s*)${VALUE_PATTERN}`, "g");
	return input.replace(re, (match, boundary, flag, sep) => {
		if (!isSensitiveFlag(flag)) return match;
		return boundary + flag + sep + "***";
	});
}
function redactFlagWithSpace(input) {
	const re = new RegExp(`(^|\\s)(--?[A-Za-z0-9][A-Za-z0-9_-]*)(\\s+)${VALUE_PATTERN}`, "g");
	return input.replace(re, (match, boundary, flag, space) => {
		if (!isSensitiveFlag(flag)) return match;
		return boundary + flag + space + "***";
	});
}
function isSensitiveFlag(flag) {
	const bare = flag.replace(/^-+/, "");
	if (bare === "p" || bare === "P") return true;
	return isSensitiveName(bare);
}
function redact(command) {
	if (typeof command !== "string") return null;
	if (command === "") return "";
	try {
		let out = command;
		out = redactUrlUserinfo(out);
		out = redactQuery(out);
		out = redactJson(out);
		out = redactHeaders(out);
		out = redactBearer(out);
		out = redactJwt(out);
		out = redactEnvAssignments(out);
		out = redactFlagWithEquals(out);
		out = redactFlagWithSpace(out);
		return out;
	} catch {
		return null;
	}
}
/** 脱敏失败时的固定占位文本（永不回退原文） */
const REDACTED_FALLBACK = "[redacted]";
/**
* 脱敏 + 有界截断：供命令摘要 / 持久化使用。
* 脱敏抛异常或返回非字符串时返回 `[redacted]`，不把原文带出去。
* @param command 原始命令
* @param maxLength 最大长度（默认 200）
* @param redactor 注入脱敏函数（单测可注入抛错实现验证失败回退）
*/
function redactSummary(command, maxLength = 200, redactor = redact) {
	if (typeof command !== "string" || command === "") return null;
	try {
		const out = redactor(command);
		if (typeof out !== "string") return REDACTED_FALLBACK;
		return out.slice(0, Math.max(1, maxLength));
	} catch {
		return REDACTED_FALLBACK;
	}
}
export { REDACTED_FALLBACK, redact, redactSummary };
