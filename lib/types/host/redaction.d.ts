export declare function redact(command: unknown): string | null;
/** 脱敏失败时的固定占位文本（永不回退原文） */
export declare const REDACTED_FALLBACK = "[redacted]";
/**
 * 脱敏 + 有界截断：供命令摘要 / 持久化使用。
 * 脱敏抛异常或返回非字符串时返回 `[redacted]`，不把原文带出去。
 * @param command 原始命令
 * @param maxLength 最大长度（默认 200）
 * @param redactor 注入脱敏函数（单测可注入抛错实现验证失败回退）
 */
export declare function redactSummary(command: unknown, maxLength?: number, redactor?: (value: unknown) => string | null): string | null;
