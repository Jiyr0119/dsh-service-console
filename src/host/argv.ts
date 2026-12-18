// M3 · 安全 argv 解析：把「无 shell 语法」的台账命令拆成 argv，供重启时 execFile 直放。
//
// 为什么不直接交给 /bin/sh -c：台账字符串来自模型 bash 调用，含 `;` / `&&` / `|` /
// 重定向 / 变量展开时，重放等于把整条 shell 脚本再执行一遍（且不受 sandbox 约束）。
// 这里只接受「显式 argv + 空白/引号」这一安全子集；任何 shell 语法一律返回 null，
// 由上层拒绝重启（缺少安全 argv）。带凭据的命令也不记录 argv（见 ledger）——它们
// 需要原样重放密钥，改为拒绝重启而不是把密钥写进会话投影。

/** 引号外出现的 shell 元字符 / 展开符：一律视为不可安全重放的 shell 语法 */
const SHELL_META = /[;&|<>(){}[\]*?~#!$`\\\n\r\0]/
/** 双引号内的展开/转义字符（shell 会解释；保守拒绝整条命令） */
const DOUBLE_QUOTE_META = /[$`\\!\n\r\0]/

const SHELL_BUILTINS = new Set([
  'cd', 'export', 'source', '.', 'eval', 'exec', 'command', 'builtin', 'set', 'unset',
  'alias', 'sh', 'bash', 'zsh', 'dash', 'fish', 'ksh', 'csh', 'cmd', 'powershell', 'pwsh',
  'sudo', 'su', 'doas', 'nohup', 'time', 'watch', 'env', 'xargs',
])

const ENV_ASSIGNMENT = /^[A-Za-z_][A-Za-z0-9_]*=/

const MAX_ARGV_TOKENS = 128
const MAX_ARGV_TOKEN_LEN = 4096

/**
 * 严格解析：只接受简单命令 `prog [arg ...]`（允许单/双引号包裹含空格的值）。
 * @returns 安全 argv；含 shell 语法、环境赋值前缀、shell 内建/包装器或无法解析时返回 null。
 */
export function parseSafeArgv(command: unknown): string[] | null {
  if (typeof command !== 'string') return null
  if (command.length === 0 || command.length > 8192) return null

  const tokens: string[] = []
  let current = ''
  let started = false
  let quote: '"' | "'" | null = null
  for (let i = 0; i < command.length; i += 1) {
    const ch = command[i] as string
    if (quote !== null) {
      if (ch === quote) { quote = null; continue }
      // 单引号内一切字面；双引号内拒绝变量展开/命令替换/转义
      if (quote === '"' && DOUBLE_QUOTE_META.test(ch)) return null
      current += ch
      continue
    }
    if (ch === '"' || ch === "'") { quote = ch; started = true; continue }
    if (ch === ' ' || ch === '\t') {
      if (started) { tokens.push(current); current = ''; started = false }
      continue
    }
    if (SHELL_META.test(ch)) return null
    current += ch
    started = true
  }
  if (quote !== null) return null
  if (started) tokens.push(current)
  if (!isSafeArgv(tokens)) return null
  return tokens
}

/** 校验一个 argv（来自台账投影/checkpoint 的不可信输入）是否可安全重放 */
export function isSafeArgv(argv: unknown): argv is string[] {
  if (!Array.isArray(argv) || argv.length === 0 || argv.length > MAX_ARGV_TOKENS) return false
  let total = 0
  for (const token of argv) {
    if (typeof token !== 'string') return false
    if (token.length > MAX_ARGV_TOKEN_LEN) return false
    if (/[\0\r\n]/.test(token)) return false
    total += token.length
  }
  if (total > 8192) return false
  const head = argv[0] as string
  if (head === '' || head.startsWith('-')) return false
  const base = (head.split('/').pop() ?? head).toLowerCase()
  if (SHELL_BUILTINS.has(base)) return false
  if (ENV_ASSIGNMENT.test(head)) return false
  return true
}
