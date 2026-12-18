// src/host/argv.ts
/** 引号外出现的 shell 元字符 / 展开符：一律视为不可安全重放的 shell 语法 */
const SHELL_META = /[;&|<>(){}[\]*?~#!$`\\\n\r\0]/;
/** 双引号内的展开/转义字符（shell 会解释；保守拒绝整条命令） */
const DOUBLE_QUOTE_META = /[$`\\!\n\r\0]/;
const SHELL_BUILTINS = /* @__PURE__ */ new Set([
	"cd",
	"export",
	"source",
	".",
	"eval",
	"exec",
	"command",
	"builtin",
	"set",
	"unset",
	"alias",
	"sh",
	"bash",
	"zsh",
	"dash",
	"fish",
	"ksh",
	"csh",
	"cmd",
	"powershell",
	"pwsh",
	"sudo",
	"su",
	"doas",
	"nohup",
	"time",
	"watch",
	"env",
	"xargs"
]);
const ENV_ASSIGNMENT = /^[A-Za-z_][A-Za-z0-9_]*=/;
const MAX_ARGV_TOKENS = 128;
const MAX_ARGV_TOKEN_LEN = 4096;
/**
* 严格解析：只接受简单命令 `prog [arg ...]`（允许单/双引号包裹含空格的值）。
* @returns 安全 argv；含 shell 语法、环境赋值前缀、shell 内建/包装器或无法解析时返回 null。
*/
function parseSafeArgv(command) {
	if (typeof command !== "string") return null;
	if (command.length === 0 || command.length > 8192) return null;
	const tokens = [];
	let current = "";
	let started = false;
	let quote = null;
	for (let i = 0; i < command.length; i += 1) {
		const ch = command[i];
		if (quote !== null) {
			if (ch === quote) {
				quote = null;
				continue;
			}
			if (quote === "\"" && DOUBLE_QUOTE_META.test(ch)) return null;
			current += ch;
			continue;
		}
		if (ch === "\"" || ch === "'") {
			quote = ch;
			started = true;
			continue;
		}
		if (ch === " " || ch === "	") {
			if (started) {
				tokens.push(current);
				current = "";
				started = false;
			}
			continue;
		}
		if (SHELL_META.test(ch)) return null;
		current += ch;
		started = true;
	}
	if (quote !== null) return null;
	if (started) tokens.push(current);
	if (!isSafeArgv(tokens)) return null;
	return tokens;
}
/** 校验一个 argv（来自台账投影/checkpoint 的不可信输入）是否可安全重放 */
function isSafeArgv(argv) {
	if (!Array.isArray(argv) || argv.length === 0 || argv.length > MAX_ARGV_TOKENS) return false;
	let total = 0;
	for (const token of argv) {
		if (typeof token !== "string") return false;
		if (token.length > MAX_ARGV_TOKEN_LEN) return false;
		if (/[\0\r\n]/.test(token)) return false;
		total += token.length;
	}
	if (total > 8192) return false;
	const head = argv[0];
	if (head === "" || head.startsWith("-")) return false;
	const base = (head.split("/").pop() ?? head).toLowerCase();
	if (SHELL_BUILTINS.has(base)) return false;
	if (ENV_ASSIGNMENT.test(head)) return false;
	return true;
}
export { isSafeArgv, parseSafeArgv };
