/**
 * 严格解析：只接受简单命令 `prog [arg ...]`（允许单/双引号包裹含空格的值）。
 * @returns 安全 argv；含 shell 语法、环境赋值前缀、shell 内建/包装器或无法解析时返回 null。
 */
export declare function parseSafeArgv(command: unknown): string[] | null;
/** 校验一个 argv（来自台账投影/checkpoint 的不可信输入）是否可安全重放 */
export declare function isSafeArgv(argv: unknown): argv is string[];
