// T1-8 Config：配置读写与合并（默认值来自 config-schema.ts 的 Config 声明）
import { randomBytes } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, renameSync, unlinkSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { dirname, join } from 'node:path'
import { Config as ConfigSchema, REFRESH_INTERVAL_CHOICES } from './config-schema'
import type { Config, ServiceScope } from './types'

export { REFRESH_INTERVAL_CHOICES }

/** schema 默认值（唯一声明处） */
export const DEFAULT_CONFIG: Config = ConfigSchema({}) as Config

export const CONFIG_LIMITS: Record<string, [number, number]> = {
  gracefulTimeout: [1000, 15000],
  // 面板「高级 → 扫描超时预算」与 host/config-schema.ts 的 scanTimeoutMs 一致
  scanTimeoutMs: [1000, 30000],
  commandTimeoutMs: [500, 15000],
}

// T2-4 配置持久化：本地文件（~/.dsh/plugins/dsh-service-console/config.json）
export function configFilePath(): string {
  return join(homedir(), '.dsh', 'plugins', 'dsh-service-console', 'config.json')
}

/**
 * 读取 UI 覆盖文件，并用同一份 schema 校验/补默认值。
 * @returns 合并后的配置（坏文件退化为默认值，不抛）
 */
export function loadConfigFromFile(): Config {
  return normalizeConfig(readConfigFile())
}

/** 读原始文件（失败返回空对象） */
export function readConfigFile(file: string = configFilePath()): Partial<Config> {
  try {
    if (!existsSync(file)) return {}
    const parsed = JSON.parse(readFileSync(file, 'utf8')) as unknown
    return typeof parsed === 'object' && parsed !== null ? (parsed as Partial<Config>) : {}
  } catch {
    return {}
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
export function normalizeConfig(overrides: Partial<Config> = {}, rowConfig: Partial<Config> = {}): Config {
  const base = { ...DEFAULT_CONFIG, ...stripUnknown(rowConfig) }
  // 逐字段降级：一个坏字段只丢弃它自己，不应把整份配置（含组合行基线）重置成默认
  const safeOverrides: Partial<Config> = {}
  for (const [key, value] of Object.entries(stripUnknown(overrides))) {
    const candidate = { ...base, [key]: value }
    try {
      safeOverrides[key as keyof Config] = (ConfigSchema(candidate) as Record<string, unknown>)[key] as never
    } catch {
      /* 该字段非法：跳过，保留基线 */
    }
  }
  const merged = { ...base, ...safeOverrides }
  try {
    const validated = ConfigSchema(merged) as Config
    // PRD：refreshInterval 只允许离散档位（schema 只约束范围，装载器不做档位校验）
    if (!REFRESH_INTERVAL_CHOICES.includes(validated.refreshInterval)) {
      validated.refreshInterval = DEFAULT_CONFIG.refreshInterval
    }
    return validated
  } catch {
    return { ...DEFAULT_CONFIG }
  }
}

/** 只保留 schema 声明的键（未知键忽略而不是写进运行时） */
function stripUnknown(input: Partial<Config>): Partial<Config> {
  const out: Record<string, unknown> = {}
  for (const key of Object.keys(DEFAULT_CONFIG)) {
    if (key in input) out[key] = (input as Record<string, unknown>)[key]
  }
  return out as Partial<Config>
}

/**
 * 持久化 **UI 覆盖补丁**（不是合并后的配置）。
 * 只写用户真正改过的字段：把合并结果写回文件会把部署行的值冻结成用户覆盖，
 * 之后组合行的修改就再也影响不到运行时。
 */
export function saveConfigToFile(overrides: Partial<Config>, filePath: string = configFilePath()): void {
  let tmp: string | null = null
  try {
    const dir = dirname(filePath)
    mkdirSync(dir, { recursive: true })
    // L9：同目录临时文件 + 0o600 + rename——崩溃不会留下截断的配置，
    // rename 原子替换目标且新 inode 权限为 0600（不沿用旧文件更宽的权限）。
    tmp = join(dir, '.config.' + String(process.pid) + '.' + randomBytes(6).toString('hex') + '.tmp')
    writeFileSync(tmp, JSON.stringify(overrides, null, 2), { encoding: 'utf8', mode: 0o600 })
    renameSync(tmp, filePath)
    tmp = null
  } catch {
    // 持久化失败不阻断运行
    if (tmp !== null) {
      try { unlinkSync(tmp) } catch { /* ignore */ }
    }
  }
}

export function validateConfigPatch(
  patch: Record<string, unknown>,
): { ok: true; next: Partial<Config> } | { ok: false; message: string } {
  const next: Partial<Config> = {}
  for (const key of Object.keys(patch)) {
    if (!(key in DEFAULT_CONFIG)) return { ok: false, message: 'unknown config key: ' + key }
    const v = patch[key]
    if (key === 'refreshInterval') {
      if (typeof v === 'number' && REFRESH_INTERVAL_CHOICES.includes(v)) {
        next.refreshInterval = v
        continue
      }
      return { ok: false, message: 'invalid value for: ' + key }
    }
    if (typeof v === 'number' && CONFIG_LIMITS[key]) {
      if (v < CONFIG_LIMITS[key][0] || v > CONFIG_LIMITS[key][1]) return { ok: false, message: 'config out of range: ' + key }
      ;(next as Record<string, unknown>)[key] = v
      continue
    }
    if (key === 'defaultScope' && (v === 'conversation' || v === 'workspace' || v === 'machine')) {
      next.defaultScope = v as ServiceScope
      continue
    }
    if (typeof v === 'boolean') {
      ;(next as Record<string, unknown>)[key] = v
      continue
    }
    return { ok: false, message: 'invalid value for: ' + key }
  }
  // 最后再过一遍 schema：任何 schema 不接受的组合都在这里被拒绝
  try {
    ConfigSchema({ ...DEFAULT_CONFIG, ...next })
  } catch (error) {
    return { ok: false, message: 'invalid config: ' + String((error as Error)?.message ?? error) }
  }
  return { ok: true, next }
}
