/**
 * 插件配置 schema（rc.5 契约：`Config` 由 Loader 校验组合行里的 `config:`）
 *
 * 与 `config.ts` 的关系：
 * - 本文件是**唯一声明**（默认值 + 取值范围 + 类型），供 `cordis.yml` 的 `config:` 行、
 *   Loader 校验、以及运行时对 JSON 覆盖文件的二次校验共用。
 * - `config.ts` 负责「默认值 ← UI 覆盖文件 ← 组合行」的合并与读写。
 *
 * 注意：这里**不使用** `.volatile()`。volatile 字段会进入 rc.5 的 Settings → Plugins
 * 表单（写回 profile patch），而我们面板的设置页写的是插件自己的 JSON 文件——两条写入
 * 路径会互相覆盖。保持单一写入者：面板（JSON），组合行只做部署期覆盖。
 */
import z from '@deepseek-ai/schemastery';
/** 自动刷新档位（PRD FR-07：关闭 / 2s / 5s / 10s / 30s） */
export declare const REFRESH_INTERVAL_CHOICES: readonly number[];
export declare const Config: z<Schemastery.ObjectS<NoInfer<{
    /** 自动刷新间隔（毫秒，仅上述离散档位；0 表示关闭） */
    refreshInterval: z<number, number, "defined">;
    /** 面板默认范围 */
    defaultScope: z<"conversation" | "workspace" | "machine", "conversation" | "workspace" | "machine", "defined">;
    /** 优雅停止超时（毫秒） */
    gracefulTimeout: z<number, number, "defined">;
    /** 是否展示归属未知的服务 */
    showUnknown: z<boolean, boolean, "defined">;
    /** 允许 SIGKILL 兜底 */
    forceKill: z<boolean, boolean, "defined">;
    /** 关闭面板时是否自动清理（当前恒为 false，保留字段以兼容旧配置文件） */
    autoCleanup: z<boolean, boolean, "defined">;
    /** 一次扫描请求的预算（毫秒）：HTTP deadline 与 service_list 的工具预算共用 */
    scanTimeoutMs: z<number, number, "defined">;
    /** 单条宿主命令的预算（毫秒） */
    commandTimeoutMs: z<number, number, "defined">;
}>>, Schemastery.ObjectT<NoInfer<{
    /** 自动刷新间隔（毫秒，仅上述离散档位；0 表示关闭） */
    refreshInterval: z<number, number, "defined">;
    /** 面板默认范围 */
    defaultScope: z<"conversation" | "workspace" | "machine", "conversation" | "workspace" | "machine", "defined">;
    /** 优雅停止超时（毫秒） */
    gracefulTimeout: z<number, number, "defined">;
    /** 是否展示归属未知的服务 */
    showUnknown: z<boolean, boolean, "defined">;
    /** 允许 SIGKILL 兜底 */
    forceKill: z<boolean, boolean, "defined">;
    /** 关闭面板时是否自动清理（当前恒为 false，保留字段以兼容旧配置文件） */
    autoCleanup: z<boolean, boolean, "defined">;
    /** 一次扫描请求的预算（毫秒）：HTTP deadline 与 service_list 的工具预算共用 */
    scanTimeoutMs: z<number, number, "defined">;
    /** 单条宿主命令的预算（毫秒） */
    commandTimeoutMs: z<number, number, "defined">;
}>>, "plain">;
/** 校验后的配置类型 */
export type PluginConfig = ReturnType<typeof Config>;
