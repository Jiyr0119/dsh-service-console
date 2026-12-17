/**
 * dsh-service-console · 客户端 slot 注册的崩溃安全封装（0.16.1）
 *
 * ## 为什么需要它
 *
 * 平台 `ui-slots` 的 `register(options, component)` 在「同 cell + 同 priority」
 * 时**同步 throw**（single：同槽；keyed：同 key；list：同 id）。而
 * `slots.inject(name, cb)` 有两条完全不同的失败路径（ui-renderer `registry.ts`）：
 *
 * 1. **槽已声明**：cb 同步执行，异常同步抛给 `inject` 的调用栈 → 插件自己的
 *    try/catch 能接住。
 * 2. **槽尚未声明**（owner 包晚于本插件 apply，或 owner 在 HMR/重挂载中塌陷）：
 *    cb 推迟到声明事件；此路径里的异常会被平台 `stop()` 后
 *    `queueMicrotask(() => { throw failure })` 重抛 —— **任何插件/入口的
 *    try/catch 都兜不住**，等于 web boot 级崩溃（DSH 0.3.0-rc.3 的行为）。
 *
 * 因此真正的防线不是「apply 外层包一个 catch」，而是：
 * - 每个注册点**逐点**隔离（一个点失败只影响它自己）；
 * - 槽已声明时先做 cell 占用预检，自己已挂 → 幂等跳过，他人占用 → 留 error 跳过；
 * - 注册回调内部再包一层 try/catch，保证异常**永不**冒进 `queueMicrotask`；
 * - 显式 priority：平台内置条目默认 0，本仓注册的都是平台未占用的新 cell
 *   （keyed key = 插件包名 / 工具 wire 名；list id = `dsh-service-console`），
 *   属于追加而非替换，故取 `0`（见 index.tsx 的 `SLOT_PRIORITY` 注释）。
 *
 * ## 生命周期
 *
 * 返回的 disposer 直接交给 `ctx.effect(...)`：inject 控制器属于调用方 fiber，
 * 插件卸载会撤销等待与已生效的贡献；重复 apply 只留一条注册。
 */

/** 插件包名：注册项自报身份，也是「重复 apply 时判断是不是自己」的依据。 */
export const PLUGIN_ID = '@jiyr0119/dsh-service-console'

/** 平台「cell 已被占用」的 4 种错误文案（single/keyed/list/hoc 分支）。 */
const OCCUPIED_ERROR = /already has a registration|already has an entry/

/** 槽未声明时 `register()` 抛出的错误（不应在 inject 回调里出现，但声明塌陷竞态可能）。 */
const UNDECLARED_ERROR = /is not declared/

/** cordis：effect 所属 fiber 已卸载（平台 inject 内部也按静默处理）。 */
function isInactiveEffect(error: unknown): boolean {
  if (typeof error !== 'object' || error === null) return false
  const candidate = error as { code?: unknown; message?: unknown }
  return candidate.code === 'INACTIVE_EFFECT' || /inactive context|inactive effect/i.test(String(candidate.message ?? ''))
}

function messageOf(error: unknown): string {
  if (error instanceof Error) return error.message
  return String(error)
}

/** slots 服务的声明种类（平台 SlotSpec.kind 的类型擦除面）。 */
export type SlotKind = 'single' | 'list' | 'keyed' | 'chain' | 'hoc' | (string & {})

export interface SlotSpecLike {
  readonly kind: SlotKind
}

/** 注册条目在平台账本里的只读面（`StoredEntry` 的类型擦除子集）。 */
export interface SlotEntryLike {
  readonly component?: unknown
  readonly registrant?: string
  readonly options: {
    readonly key?: string
    readonly id?: string
    readonly order?: number
    readonly priority?: number
  }
}

/** 本模块对 `ctx.slots` 的最小依赖面：真服务与测试替身都满足。 */
export interface SlotsProbe {
  spec(key: string): SlotSpecLike | undefined
  entries(key: string): readonly SlotEntryLike[]
  inject(key: string, callback: () => (() => void) | void): () => void
}

/**
 * 本模块对 ctx 的最小依赖面：只需要 effect 生命周期。
 * 参数/返回放宽成 unknown 以兼容 cordis `SyncEffect | AsyncEffect` 的真实签名
 * （我们只接受同步 disposer，异步 effect 不在本模块的用法面内）。
 */
export interface SlotHost {
  effect(fn: () => unknown): unknown
  slots: unknown
}

/** 注册目标 cell：keyed 看 key，list 看 id，single/chain 看槽本身。 */
export interface SlotCell {
  readonly name: string
  readonly key?: string
  readonly id?: string
}

export interface SlotRegistration {
  /** 日志标签：出现在告警/错误里，方便定位是哪一个注册点。 */
  readonly label: string
  /** 目标 cell。 */
  readonly cell: SlotCell
  /**
   * 必填的显式 priority（冲突安全值）。缺省 0 与平台内置条目同层：同 cell 同
   * priority 必 throw，因此不写清楚比写 0 更危险——写 0 至少让冲突在预检/留痕里可见。
   */
  readonly priority: number
  /** 真正的 `ctx.slots.register(...)` 调用（保留调用点的 SlotMap 类型检查）。 */
  readonly register: () => (() => void) | void
  /** 可选：组件引用，用于识别「跨模块副本重复装载」时仍是自己注册的。 */
  readonly component?: unknown
}

function describeCell(cell: SlotCell): string {
  if (cell.key !== undefined) return `${cell.name}[key=${cell.key}]`
  if (cell.id !== undefined) return `${cell.name}[id=${cell.id}]`
  return cell.name
}

/** 读 spec / entries 的防御式包装：平台升级若改了服务面，注册点也不至于把 apply 带崩。 */
function specOf(slots: SlotsProbe, name: string): SlotSpecLike | undefined {
  try {
    return slots.spec(name)
  } catch {
    return undefined
  }
}

function entriesOf(slots: SlotsProbe, name: string): readonly SlotEntryLike[] {
  try {
    return slots.entries(name)
  } catch {
    return []
  }
}

/** 注册项是否由本插件自己创建（显式 registrant 优先，跨模块副本用组件引用兜底）。 */
function isSelf(entry: SlotEntryLike, component: unknown): boolean {
  return entry.registrant === PLUGIN_ID || (component !== undefined && entry.component === component)
}

/**
 * 找出与本次注册「同 cell 同 priority」的占位者。
 * 平台全部槽种的 cell 规则：single = 槽本身；keyed = key；list = id；hoc = (id, key)。
 * `kind` 未知（声明塌陷竞态）时按 key/id 形状兜底。
 */
function occupantOf(
  kind: SlotKind | undefined,
  cell: SlotCell,
  entries: readonly SlotEntryLike[],
  priority: number,
): SlotEntryLike | undefined {
  return entries.find((entry) => {
    if ((entry.options.priority ?? 0) !== priority) return false
    switch (kind) {
      case 'single':
        return true
      case 'keyed':
        return cell.key !== undefined && entry.options.key === cell.key
      case 'list':
        return cell.id !== undefined && entry.options.id === cell.id
      case 'hoc':
        return cell.id !== undefined && entry.options.id === cell.id
          && (cell.key === undefined || entry.options.key === cell.key)
      case 'chain':
        // chain 槽按 select 路由，不做 cell 去重；这里只用于「同 priority 已存在」提示
        return true
      default:
        if (cell.key !== undefined) return entry.options.key === cell.key
        if (cell.id !== undefined) return entry.options.id === cell.id
        return true
    }
  })
}

/**
 * 崩溃安全注册一个 slot 条目：逐点隔离 + 幂等 + 冲突留痕 + 显式 priority。
 *
 * @param ctx - 插件 ctx（只用 `effect`）或等价测试替身。
 * @param registration - 目标 cell、显式 priority、真正的 register 调用。
 * @returns disposer：交给 `ctx.effect` 管理（这里已代为建立；返回便于测试/手动回收）。
 */
export function registerSlot(ctx: SlotHost, registration: SlotRegistration): () => void {
  const { label, cell, priority, register, component } = registration
  const where = describeCell(cell)
  const prefix = `[dsh-service-console] slot ${where} (${label})`
  const noop = (): void => {}

  const mount = (): (() => void) => {
    const slots = (ctx as { slots?: SlotsProbe }).slots
    if (slots === undefined) {
      console.error(`${prefix}: slots service unavailable — registration skipped`)
      return noop
    }

    /** 「已占用 / 未声明 / 其他」三类失败的统一处置：绝不把异常抛回 inject 声明栈。 */
    const handleFailure = (error: unknown): void => {
      if (isInactiveEffect(error)) return // fiber 已卸载：平台同路径也静默
      const message = messageOf(error)
      if (OCCUPIED_ERROR.test(message)) {
        // 预检与注册之间被抢占：可能是自己（双装载竞态）也可能是他人
        const kind = specOf(slots, cell.name)?.kind
        const occupant = occupantOf(kind, cell, entriesOf(slots, cell.name), priority)
        if (occupant !== undefined && isSelf(occupant, component)) {
          console.warn(`${prefix}: already mounted by this plugin — duplicate apply skipped`)
        } else {
          console.error(
            `${prefix}: cell is occupied by ${occupant?.registrant ?? 'another plugin'} at priority ${priority}`
            + ' — registration skipped (use a fresh key/id, or an explicit shadow priority)',
          )
        }
        return
      }
      if (UNDECLARED_ERROR.test(message)) {
        console.warn(`${prefix}: slot declaration is not live (owner entry unmounted) — waiting for the next declaration`)
        return
      }
      // 非预期失败：留痕但不抛，保证其余注册点继续
      console.error(`${prefix}: registration failed — ${message}`, error)
    }

    // 预检只对「槽已声明」有意义：未声明时无法判断占用，交给 inject 的声明回调。
    const spec = specOf(slots, cell.name)
    if (spec !== undefined) {
      const occupant = occupantOf(spec.kind, cell, entriesOf(slots, cell.name), priority)
      if (occupant !== undefined) {
        if (isSelf(occupant, component)) {
          console.warn(`${prefix}: already mounted by this plugin — duplicate apply skipped`)
        } else {
          console.error(
            `${prefix}: cell is occupied by ${occupant.registrant ?? 'another plugin'} at priority ${priority}`
            + ' — registration skipped (use a fresh key/id, or an explicit shadow priority)',
          )
        }
        return noop
      }
    }

    try {
      const controller = slots.inject(cell.name, () => {
        try {
          return register()
        } catch (error) {
          // 关键：声明晚到路径里的异常在这里被吃掉，绝不进入平台的
          // `queueMicrotask(() => { throw failure })`（那会崩掉整个 web boot）。
          handleFailure(error)
          return noop
        }
      })
      return typeof controller === 'function' ? controller : noop
    } catch (error) {
      // 槽已声明时 inject 同步执行回调；走到这里只可能是 inject 自身失败。
      handleFailure(error)
      return noop
    }
  }

  try {
    const dispose = ctx.effect(mount)
    return typeof dispose === 'function' ? (dispose as () => void) : noop
  } catch (error) {
    // effect 建立期失败（fiber 已卸载等）同样不得中止 apply
    if (!isInactiveEffect(error)) {
      console.error(`${prefix}: effect setup failed — registration skipped`, error)
    }
    return noop
  }
}
