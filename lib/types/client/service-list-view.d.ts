/**
 * service_list 的呈现投影（纯函数，无 React / 无 DOM）
 *
 * 模型工具 `service_list` 的 `output.presentationMeta` 会随会话日志**持久化**，
 * 因此这里把它当作**不可信输入**：旧会话（无 meta）、被截断的记录、未来版本新增
 * 字段、手工篡改都可能出现。任何坏形状都必须降级成可见的纯文本行，绝不抛错
 * ——toolview 组件抛错会让该 key 的整行粘性空白（框架放弃该 entry）。
 */
import type { Ownership } from '../host/types';
import type { ConsoleKey } from './dictionaries';
/** 卡片最多展示多少行（meta 由宿主限长，这里再兜一次，防止回放旧数据） */
export declare const MAX_CARD_ROWS = 20;
/** 归属 → 主题色（两处 UI 共用，避免各写一份） */
export declare const OWNERSHIP_COLOR: Record<Ownership, string>;
/** 归属 → 词典键 */
export declare const OWNERSHIP_KEY: Record<Ownership, ConsoleKey>;
/** API 字符串 → 归属级别（未知值降级 unknown，不炸 UI） */
export declare function ownershipLevel(value: string): Ownership;
export interface ServiceListRow {
    id: string;
    name: string;
    /** 逗号分隔的端口（与工具输出同形） */
    ports: string;
    ownership: Ownership;
    protected: boolean;
    /** 能否安全重启（meta 缺失时保守为 false：不提供重启入口） */
    restartable: boolean;
    /** 可打开的 localhost URL；非本机监听 / 旧 meta 为 null */
    url: string | null;
}
export interface ServiceListViewModel {
    /** 扫描时刻（epoch ms）；缺失或非法时为 null */
    scannedAt: number | null;
    /** 过滤前总数 */
    total: number;
    /** 实际返回数 */
    count: number;
    /** 有界行（≤ MAX_CARD_ROWS） */
    rows: ServiceListRow[];
    /** 被截断的行数（count - rows.length，≥0） */
    truncated: number;
}
/**
 * 只接受 http(s) + 回环主机；其余（含 `javascript:`、`data:`、外部域名）一律 null。
 * @param value meta 里的 url 字段（unknown）
 */
export declare function safeServiceUrl(value: unknown): string | null;
/**
 * `presentationMeta` → 卡片视图模型。
 * @param meta 持久化的 meta（`unknown`：旧会话可能没有，或形状已变）
 * @returns 可渲染模型；`null` 表示「没有可用 meta」，调用方应回退到纯文本内容
 */
export declare function projectServiceListMeta(meta: unknown): ServiceListViewModel | null;
/** 端口去重后的一行摘要片段（最多 6 个，避免撑爆行宽）；语言无关 */
export declare function serviceListPorts(model: ServiceListViewModel): string;
/** 行是否可执行生命周期操作（与面板同一判定：受保护目标只读） */
export declare function canControlService(row: ServiceListRow): boolean;
