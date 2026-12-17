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
export declare const PLUGIN_ID = "@jiyr0119/dsh-service-console";
/** slots 服务的声明种类（平台 SlotSpec.kind 的类型擦除面）。 */
export type SlotKind = 'single' | 'list' | 'keyed' | 'chain' | 'hoc' | (string & {});
export interface SlotSpecLike {
    readonly kind: SlotKind;
}
/** 注册条目在平台账本里的只读面（`StoredEntry` 的类型擦除子集）。 */
export interface SlotEntryLike {
    readonly component?: unknown;
    readonly registrant?: string;
    readonly options: {
        readonly key?: string;
        readonly id?: string;
        readonly order?: number;
        readonly priority?: number;
    };
}
/** 本模块对 `ctx.slots` 的最小依赖面：真服务与测试替身都满足。 */
export interface SlotsProbe {
    spec(key: string): SlotSpecLike | undefined;
    entries(key: string): readonly SlotEntryLike[];
    inject(key: string, callback: () => (() => void) | void): () => void;
}
/**
 * 本模块对 ctx 的最小依赖面：只需要 effect 生命周期。
 * 参数/返回放宽成 unknown 以兼容 cordis `SyncEffect | AsyncEffect` 的真实签名
 * （我们只接受同步 disposer，异步 effect 不在本模块的用法面内）。
 */
export interface SlotHost {
    effect(fn: () => unknown): unknown;
    slots: unknown;
}
/** 注册目标 cell：keyed 看 key，list 看 id，single/chain 看槽本身。 */
export interface SlotCell {
    readonly name: string;
    readonly key?: string;
    readonly id?: string;
}
export interface SlotRegistration {
    /** 日志标签：出现在告警/错误里，方便定位是哪一个注册点。 */
    readonly label: string;
    /** 目标 cell。 */
    readonly cell: SlotCell;
    /**
     * 必填的显式 priority（冲突安全值）。缺省 0 与平台内置条目同层：同 cell 同
     * priority 必 throw，因此不写清楚比写 0 更危险——写 0 至少让冲突在预检/留痕里可见。
     */
    readonly priority: number;
    /** 真正的 `ctx.slots.register(...)` 调用（保留调用点的 SlotMap 类型检查）。 */
    readonly register: () => (() => void) | void;
    /** 可选：组件引用，用于识别「跨模块副本重复装载」时仍是自己注册的。 */
    readonly component?: unknown;
}
/**
 * 崩溃安全注册一个 slot 条目：逐点隔离 + 幂等 + 冲突留痕 + 显式 priority。
 *
 * @param ctx - 插件 ctx（只用 `effect`）或等价测试替身。
 * @param registration - 目标 cell、显式 priority、真正的 register 调用。
 * @returns disposer：交给 `ctx.effect` 管理（这里已代为建立；返回便于测试/手动回收）。
 */
export declare function registerSlot(ctx: SlotHost, registration: SlotRegistration): () => void;
