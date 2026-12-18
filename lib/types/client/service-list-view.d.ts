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
import type { TagTone } from '@deepseek-ai/dsh-client-ui-primitives';
/** 卡片最多展示多少行（meta 由宿主限长，这里再兜一次，防止回放旧数据） */
export declare const MAX_CARD_ROWS = 20;
/**
 * 归属 → 主题色（两处 UI 共用，避免各写一份）。
 *
 * 成功/告警两档在同色系里混入 label-primary（浅色主题里它接近黑、深色里接近白），
 * 让 6px 圆点在浅色底上也达到图形对比 3:1（平台 success-primary 白底仅 2.28:1）。
 */
export declare const OWNERSHIP_COLOR: Record<Ownership, string>;
/**
 * 归属徽标的 tone：统一 `neutral`。
 *
 * 平台 Tag 的语义色（success/warning/danger）在浅色主题下实测对比度不足
 * （success 2.09:1 / warning 1.96:1 / danger 3.80:1，均低于 AA 4.5:1），
 * 而 `neutral` 为 5.36:1。归属的细粒度语义由前面的彩色圆点承担（装饰性）。
 */
export declare const OWNERSHIP_TONE: Record<Ownership, TagTone>;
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
    /** 保护状态无法判定（宿主扫描不完整；卡片显示「无法判定」而不是「受保护」） */
    protectionUnknown?: boolean;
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
/** 会话 dock 一次最多展示多少行（扫描结果再大也只渲染这些，防止撑爆输入区） */
export declare const MAX_DOCK_ROWS = 20;
/** 扫描接口返回的服务行（会话 dock / 旧 pill 共用） */
export interface ScanServiceLike {
    id: string;
    name: string;
    ownership: Ownership;
    protected: boolean;
    /** 保护状态无法判定（宿主扫描不完整；UI 显示「无法判定」而不是「已保护」） */
    protectionUnknown?: boolean;
    /** 逗号分隔端口 */
    ports: string;
    /** 进程 pid（缺失为 0，仅用于展示） */
    pid: number;
    /** 是否具备安全重启条件（宿主台账里有启动命令） */
    restartable: boolean;
    /** 可打开的本地 URL（有端口时按 localhost 生成；没有端口为 null） */
    url: string | null;
}
export interface SessionPillModel {
    /** 本会话名下的服务数 */
    count: number;
    /** 去重后的端口片段（`:3000 :5173`，最多 4 个） */
    ports: string;
}
/**
 * 从一次扫描快照里挑出「属于本会话」的服务。
 * 归属判定在宿主完成（scan 带 sessionId 时按台账 sessionKey 收窄），
 * 这里只做防御式读取：坏行丢弃，未知归属不计数。
 * @param services 扫描接口的 `data.services`（不可信：可能缺失/坏形状）
 */
export declare function selectSessionServices(services: unknown): ScanServiceLike[];
/**
 * 本会话服务摘要；`count === 0` 时 pill 不渲染。
 * @param services `selectSessionServices` 的结果
 */
export declare function summarizeSessionServices(services: readonly ScanServiceLike[]): SessionPillModel;
