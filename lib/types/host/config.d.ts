import { REFRESH_INTERVAL_CHOICES } from './config-schema';
import type { Config } from './types';
export { REFRESH_INTERVAL_CHOICES };
/** schema 默认值（唯一声明处） */
export declare const DEFAULT_CONFIG: Config;
export declare const CONFIG_LIMITS: Record<string, [number, number]>;
export declare function configFilePath(): string;
/**
 * 读取 UI 覆盖文件，并用同一份 schema 校验/补默认值。
 * @returns 合并后的配置（坏文件退化为默认值，不抛）
 */
export declare function loadConfigFromFile(): Config;
/** 读原始文件（失败返回空对象） */
export declare function readConfigFile(file?: string): Partial<Config>;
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
export declare function normalizeConfig(overrides?: Partial<Config>, rowConfig?: Partial<Config>): Config;
/**
 * 持久化 **UI 覆盖补丁**（不是合并后的配置）。
 * 只写用户真正改过的字段：把合并结果写回文件会把部署行的值冻结成用户覆盖，
 * 之后组合行的修改就再也影响不到运行时。
 */
export declare function saveConfigToFile(overrides: Partial<Config>, filePath?: string): void;
export declare function validateConfigPatch(patch: Record<string, unknown>): {
    ok: true;
    next: Partial<Config>;
} | {
    ok: false;
    message: string;
};
