import { Config, REFRESH_INTERVAL_CHOICES } from "./config-schema.js";
import { dirname, join } from "node:path";
import { randomBytes } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, renameSync, unlinkSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
// src/host/config.ts
/** schema 默认值（唯一声明处） */
const DEFAULT_CONFIG = Config({});
const CONFIG_LIMITS = {
	gracefulTimeout: [1e3, 15e3],
	scanTimeoutMs: [1e3, 3e4],
	commandTimeoutMs: [500, 15e3]
};
function configFilePath() {
	return join(homedir(), ".dsh", "plugins", "dsh-service-console", "config.json");
}
/**
* 读取 UI 覆盖文件，并用同一份 schema 校验/补默认值。
* @returns 合并后的配置（坏文件退化为默认值，不抛）
*/
function loadConfigFromFile() {
	return normalizeConfig(readConfigFile());
}
/** 读原始文件（失败返回空对象） */
function readConfigFile(file = configFilePath()) {
	try {
		if (!existsSync(file)) return {};
		const parsed = JSON.parse(readFileSync(file, "utf8"));
		return typeof parsed === "object" && parsed !== null ? parsed : {};
	} catch {
		return {};
	}
}
/**
* schema 校验 + 合并：schema 默认值 ← 组合行（部署基线）← UI 覆盖文件（用户显式选择）。
*
* 为什么 UI 覆盖文件优先：rc.5 的 Loader 总是把**补全后的完整** config 传给
* `apply`，所以「组合行最高」会让文件永远不可达（用户改设置无效）。这里的语义是
* 「部署行给基线，用户在面板里的显式修改压过它」——面板是该插件唯一的写入者，
* 不存在两个写入路径互相覆盖的问题（rc.5 的 Settings→Plugins 表单只投影
* `.volatile()` 字段，本插件未声明 volatile，故不会出现第二个写入者）。
* @param overrides UI 覆盖文件内容
* @param rowConfig cordis.yml 组合行里的 `config:`
*/
function normalizeConfig(overrides = {}, rowConfig = {}) {
	const base = {
		...DEFAULT_CONFIG,
		...stripUnknown(rowConfig)
	};
	const safeOverrides = {};
	for (const [key, value] of Object.entries(stripUnknown(overrides))) {
		const candidate = {
			...base,
			[key]: value
		};
		try {
			safeOverrides[key] = Config(candidate)[key];
		} catch {}
	}
	const merged = {
		...base,
		...safeOverrides
	};
	try {
		const validated = Config(merged);
		if (!REFRESH_INTERVAL_CHOICES.includes(validated.refreshInterval)) validated.refreshInterval = DEFAULT_CONFIG.refreshInterval;
		return validated;
	} catch {
		return { ...DEFAULT_CONFIG };
	}
}
/** 只保留 schema 声明的键（未知键忽略而不是写进运行时） */
function stripUnknown(input) {
	const out = {};
	for (const key of Object.keys(DEFAULT_CONFIG)) if (key in input) out[key] = input[key];
	return out;
}
/**
* 持久化 **UI 覆盖补丁**（不是合并后的配置）。
* 只写用户真正改过的字段：把合并结果写回文件会把部署行的值冻结成用户覆盖，
* 之后组合行的修改就再也影响不到运行时。
*/
function saveConfigToFile(overrides, filePath = configFilePath()) {
	let tmp = null;
	try {
		const dir = dirname(filePath);
		mkdirSync(dir, { recursive: true });
		tmp = join(dir, ".config." + String(process.pid) + "." + randomBytes(6).toString("hex") + ".tmp");
		writeFileSync(tmp, JSON.stringify(overrides, null, 2), {
			encoding: "utf8",
			mode: 384
		});
		renameSync(tmp, filePath);
		tmp = null;
	} catch {
		if (tmp !== null) try {
			unlinkSync(tmp);
		} catch {}
	}
}
function validateConfigPatch(patch) {
	const next = {};
	for (const key of Object.keys(patch)) {
		if (!(key in DEFAULT_CONFIG)) return {
			ok: false,
			message: "unknown config key: " + key
		};
		const v = patch[key];
		if (key === "refreshInterval") {
			if (typeof v === "number" && REFRESH_INTERVAL_CHOICES.includes(v)) {
				next.refreshInterval = v;
				continue;
			}
			return {
				ok: false,
				message: "invalid value for: " + key
			};
		}
		if (typeof v === "number" && CONFIG_LIMITS[key]) {
			if (v < CONFIG_LIMITS[key][0] || v > CONFIG_LIMITS[key][1]) return {
				ok: false,
				message: "config out of range: " + key
			};
			next[key] = v;
			continue;
		}
		if (key === "defaultScope" && (v === "conversation" || v === "workspace" || v === "machine")) {
			next.defaultScope = v;
			continue;
		}
		if (typeof v === "boolean") {
			next[key] = v;
			continue;
		}
		return {
			ok: false,
			message: "invalid value for: " + key
		};
	}
	try {
		Config({
			...DEFAULT_CONFIG,
			...next
		});
	} catch (error) {
		return {
			ok: false,
			message: "invalid config: " + String(error?.message ?? error)
		};
	}
	return {
		ok: true,
		next
	};
}
export { CONFIG_LIMITS, DEFAULT_CONFIG, REFRESH_INTERVAL_CHOICES, configFilePath, loadConfigFromFile, normalizeConfig, readConfigFile, saveConfigToFile, validateConfigPatch };
