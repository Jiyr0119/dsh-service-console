// T1-5 Redaction：命令/日志脱敏（纯函数，可单测）
//
// M4 补齐（按安全审计）：
// - 空白分隔的 flag 值：`--token abc123`、`-p pass`、`--api-key "a b"`；
// - 引号内整段值：`password="p ss"`、`--token='a b'`（不再只脱敏首段）；
// - 环境式赋值：`AWS_SECRET_ACCESS_KEY=…`、`PGPASSWORD=…`、`*_TOKEN/SECRET/KEY/PASSWORD`；
// - 头字段：`X-Api-Key: …`、`Authorization: Bearer …`、`Cookie: …`；
// - 非 JWT 的 `Bearer …` / `Basic …`；
// - 任意 scheme 的 `scheme://user:pass@`；
// - URL query 凭据：`?token=` / `?sig=` / `?X-Amz-Signature=` / `?api_key=` 等；
// - JSON 片段里的 `"password":"…"`。
//
// 失败语义：`redact()` 对非字符串返回 null；内部异常返回 null（调用方
// `redactSummary` 会整段替换为 `[redacted]`，绝不回退原始文本）。

/** 敏感名称（header / query / JSON / env / flag 共用；大小写不敏感） */
const SENSITIVE_WORD = /token|secret|password|passwd|passphrase|api[-_]?key|access[-_]?key|private[-_]?key|client[-_]?secret|credential|authorization|auth[-_]?token|refresh[-_]?token|cookie|session[-_]?id|signature|bearer/i
/** `key` / `sig` 这类短名只在词边界命中（`monkey`、`signal` 不误伤） */
const SHORT_SENSITIVE = /(?:^|[-_.])(?:key|sig)(?:$|[-_.])/i

function isSensitiveName(name: string): boolean {
  return SENSITIVE_WORD.test(name) || SHORT_SENSITIVE.test(name)
}

/** flag 值/环境赋值里允许的「整段值」：引号（可含空格）或非分隔符 token */
const VALUE_PATTERN = `("(?:[^"\\\\]|\\\\.)*"|'(?:[^'\\\\]|\\\\.)*'|[^\\s&|;'"]+)`

function redactUrlUserinfo(input: string): string {
  // 任意 scheme：scheme://user:pass@ → scheme://***@（含空用户名 redis://:pw@）
  return input.replace(/(\b[a-z][a-z0-9+.-]*:\/\/)[^\s/@:]*:[^\s/@]+@/gi, '$1***@')
}

function redactQuery(input: string): string {
  return input.replace(/([?&])([^=&\s#'"]+)=([^&\s#'"]*)/g, (match, sep: string, rawName: string) => {
    let name = rawName
    try { name = decodeURIComponent(rawName) } catch { /* 保留原文判定 */ }
    if (!isSensitiveName(name)) return match
    return sep + rawName + '=***'
  })
}

function redactJson(input: string): string {
  return input.replace(
    /(["'])([A-Za-z0-9_.-]+)\1\s*:\s*("[^"]*"|'[^']*'|[^\s,}\]]+)/g,
    (match, quote: string, name: string) => {
      if (!isSensitiveName(name)) return match
      return quote + name + quote + ': "***"'
    },
  )
}

function redactHeaders(input: string): string {
  // 头字段值允许含空格（到引号/行尾/分号为止）：`-H "X-Api-Key: a b"` 整段脱敏；
  // 未加引号时宁可多脱敏到分隔符，也不漏掉值里的后半段。
  return input.replace(
    /(\b[A-Za-z0-9][A-Za-z0-9_-]*\s*:\s*)(?:(?:bearer|basic|token)\s+)?([^\r\n'"]+)/gi,
    (match, head: string, value: string) => {
      const name = head.replace(/\s*:\s*$/, '')
      if (!isSensitiveName(name)) return match
      const trimmed = value.replace(/\s+$/, '')
      if (trimmed === '' || trimmed === '***') return match
      return head + '***' + value.slice(trimmed.length)
    },
  )
}

function redactBearer(input: string): string {
  return input.replace(/\b(Bearer|Basic)\s+[A-Za-z0-9._~+/=-]{4,}/gi, '$1 ***')
}

function redactJwt(input: string): string {
  return input.replace(/\b(eyJ[a-zA-Z0-9_-]{10,}\.[a-zA-Z0-9_-]{10,}\.[a-zA-Z0-9_-]{10,})\b/g, '***')
}

function redactEnvAssignments(input: string): string {
  // 环境式赋值：`[export ]NAME=value`（含引号内空格）；NAME 敏感才整段替换值。
  const re = new RegExp(`(^|[\\s;&|(])((?:export\\s+)?)([A-Za-z_][A-Za-z0-9_]*)\\s*=\\s*${VALUE_PATTERN}`, 'g')
  return input.replace(re, (match, boundary: string, exportPrefix: string, name: string) => {
    if (!isSensitiveName(name)) return match
    return boundary + exportPrefix + name + '=***'
  })
}

function redactFlagWithEquals(input: string): string {
  const re = new RegExp(`(^|\\s)(--?[A-Za-z0-9][A-Za-z0-9_-]*)(\\s*[=:]\\s*)${VALUE_PATTERN}`, 'g')
  return input.replace(re, (match, boundary: string, flag: string, sep: string) => {
    if (!isSensitiveFlag(flag)) return match
    return boundary + flag + sep + '***'
  })
}

function redactFlagWithSpace(input: string): string {
  const re = new RegExp(`(^|\\s)(--?[A-Za-z0-9][A-Za-z0-9_-]*)(\\s+)${VALUE_PATTERN}`, 'g')
  return input.replace(re, (match, boundary: string, flag: string, space: string) => {
    if (!isSensitiveFlag(flag)) return match
    return boundary + flag + space + '***'
  })
}

function isSensitiveFlag(flag: string): boolean {
  const bare = flag.replace(/^-+/, '')
  // `-p` 是数据库/工具的密码简写（报告明确要求）；`-u` 不脱敏，避免误伤用户名
  if (bare === 'p' || bare === 'P') return true
  return isSensitiveName(bare)
}

export function redact(command: unknown): string | null {
  if (typeof command !== 'string') return null
  if (command === '') return ''
  try {
    let out = command
    out = redactUrlUserinfo(out)
    out = redactQuery(out)
    out = redactJson(out)
    out = redactHeaders(out)
    out = redactBearer(out)
    out = redactJwt(out)
    out = redactEnvAssignments(out)
    out = redactFlagWithEquals(out)
    out = redactFlagWithSpace(out)
    return out
  } catch {
    return null
  }
}

/** 脱敏失败时的固定占位文本（永不回退原文） */
export const REDACTED_FALLBACK = '[redacted]'

/**
 * 脱敏 + 有界截断：供命令摘要 / 持久化使用。
 * 脱敏抛异常或返回非字符串时返回 `[redacted]`，不把原文带出去。
 * @param command 原始命令
 * @param maxLength 最大长度（默认 200）
 * @param redactor 注入脱敏函数（单测可注入抛错实现验证失败回退）
 */
export function redactSummary(
  command: unknown,
  maxLength = 200,
  redactor: (value: unknown) => string | null = redact,
): string | null {
  if (typeof command !== 'string' || command === '') return null
  try {
    const out = redactor(command)
    if (typeof out !== 'string') return REDACTED_FALLBACK
    return out.slice(0, Math.max(1, maxLength))
  } catch {
    return REDACTED_FALLBACK
  }
}
