/**
 * 服务面板的纯数据层：类型、范围过滤、归属分组、路径压缩。
 *
 * 全部是无副作用函数，供组件与单测共用；组件只负责渲染。
 * 归属级别判定复用 `service-list-view` 的 `ownershipLevel`（未知值降级 unknown），
 * 避免面板与聊天卡片对同一份扫描结果给出不同结论。
 */
import type { Ownership } from '../host/types';
export interface Listener {
    host: string;
    port: number;
    protocol: string;
    url?: string | null;
}
export interface Service {
    id: string;
    name: string;
    pid: number;
    ownership: string;
    restartable: boolean;
    protected: boolean;
    commandSummary?: string | null;
    cwd?: string | null;
    listeners: Listener[];
    processGroupId?: number | null;
    parentPid?: number | null;
    startedAt?: number | null;
    ownershipEvidence: string[];
}
export interface ScanData {
    scannedAt: number;
    count: number;
    services: Service[];
    partialWarnings: string[];
    ledgerCount: number;
}
export type ServiceScope = 'conversation' | 'workspace' | 'machine';
export declare const SCOPE_VALUES: readonly ["conversation", "workspace", "machine"];
/** 分组展示顺序：用户自己的服务在前，系统/受保护进程在后 */
export declare const GROUP_ORDER: readonly ["conversation-confirmed", "workspace-inferred", "other-local", "unknown", "protected"];
export interface ServiceGroup {
    level: Ownership;
    rows: Service[];
}
export interface GroupOptions {
    scope: ServiceScope;
    showUnknown: boolean;
    /** 搜索词（已 trim；空串表示不过滤） */
    query: string;
}
/**
 * 范围过滤：本对话 / 工作区 / 本机。
 * 受保护进程不属于任何归属范围，但也不该消失在界面里——它在每个范围下都保留，
 * 由列表把它收进默认折叠的「受保护」分组。
 */
export declare function scopeIncludes(level: Ownership, scope: ServiceScope): boolean;
/** 搜索：服务名、pid、命令、cwd、端口（大小写不敏感） */
export declare function matchesQuery(svc: Service, query: string): boolean;
/** 组内排序：展示名优先（数字感知），同名按 pid */
export declare function compareWithinGroup(a: Service, b: Service): number;
/**
 * 一次投影：范围 → 未知开关 → 搜索 → 按归属分组 → 组内排序。
 * 返回的组只包含有行的档位，调用方按顺序渲染即可画出分组计数。
 */
export declare function groupServices(services: readonly Service[], options: GroupOptions): ServiceGroup[];
/** 分组内行数合计（搜索/范围过滤后） */
export declare function countRows(groups: readonly ServiceGroup[]): number;
/** 去重后的端口（保持监听顺序；同一端口 v4/v6 双监听只留一次） */
export declare function uniquePorts(svc: Service): number[];
/** 可打开的本机地址（宿主只会给回环监听生成 url） */
export declare function primaryUrl(svc: Service): string | null;
/**
 * 路径压缩：把用户主目录写成 `~`，让长 cwd 在窄栏里保留有信息量的尾部。
 * 兼容 macOS/Linux（/Users/x、/home/x）与 Windows（C:\Users\x）。
 */
export declare function shortPath(value: string | null | undefined): string;
/** 行副标题：优先工作目录；根目录/缺失时退回命令（比 ` / ` 更有信息量） */
export declare function serviceSubtitle(svc: Service): string;
