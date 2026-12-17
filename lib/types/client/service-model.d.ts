/**
 * 服务面板的纯数据层：类型、范围过滤、归属分组、路径压缩。
 *
 * 全部是无副作用函数，供组件与单测共用；组件只负责渲染。
 * 归属级别判定复用 `service-list-view` 的 `ownershipLevel`（未知值降级 unknown），
 * 避免面板与聊天卡片对同一份扫描结果给出不同结论。
 */
import type { Ownership } from '../host/types';
import type { ConsoleKey } from './dictionaries';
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
    /** 保护状态无法判定（宿主扫描不完整，fail-closed：UI 必须禁止操作） */
    protectionUnknown?: boolean;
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
/** 每组首屏渲染行数，也是每次「加载更多」的增量 */
export declare const GROUP_PAGE_SIZE = 40;
/** 每个归属分组的渲染上限（level → 当前允许渲染的行数） */
export type GroupLimits = Partial<Record<Ownership, number>>;
export interface PagedServiceGroup {
    level: Ownership;
    /** 当前渲染的行（可能少于 total） */
    rows: Service[];
    /** 该组过滤后的真实总数（组头计数使用它） */
    total: number;
    /** 尚未渲染、可通过「加载更多」取出的行数 */
    hidden: number;
}
/**
 * 分组 → 有界渲染计划。
 * @param groups `groupServices` 的结果（每组已排序）
 * @param limits 各分组当前上限；缺省为 `GROUP_PAGE_SIZE`
 */
export declare function pageGroups(groups: readonly ServiceGroup[], limits?: GroupLimits): PagedServiceGroup[];
/** 下一次「加载更多」应使用的上限（非法值回退到首屏值 + 一页） */
export declare function nextGroupLimit(current: number | undefined): number;
/** 扫描错误码 → 提示键；未知/缺失返回 null（不发散猜测） */
export declare function scanErrorHintKey(code: string | null | undefined): ConsoleKey | null;
export interface ServiceEndpoint {
    port: number;
    /** lsof 报告的监听地址（`127.0.0.1` / `*` / `::1`）；空串表示未知 */
    host: string;
    protocol: string;
    /** 宿主给出的可打开地址（仅回环监听） */
    url: string | null;
}
/**
 * 一行里最多展示 3 枚端口胶囊，其余收进 `+N`；检查器需要能看全。
 * 按端口去重（同一端口的 v4/v6 双监听只留一条），优先保留带 URL 的监听。
 */
export declare function listeningEndpoints(svc: Pick<Service, 'listeners'>): ServiceEndpoint[];
export interface AutoScanInput {
    /** 侧栏 tab 是否可见（折叠 / 后台会话为 false） */
    tabVisible: boolean;
    /** 浏览器页面是否隐藏（最小化 / 切到别的窗口） */
    pageHidden: boolean;
    /** 设置里的自动刷新间隔（0 表示关闭） */
    refreshInterval: number;
    /** 当前扫描阶段（扫描进行中不叠定时器） */
    phase: string;
}
/** 是否应该武装下一次自动扫描：只在用户看得见、且没有扫描在途时轮询 */
export declare function shouldScheduleAutoScan(input: AutoScanInput): boolean;
/** 失败后第一次自动重试的等待时间（确定性错误不重试） */
export declare const SCAN_BACKOFF_BASE_MS = 30000;
/** 自动重试等待时间上限 */
export declare const SCAN_BACKOFF_MAX_MS = 300000;
/** 该错误是否值得自动重试（确定性错误一律不自动重试） */
export declare function isDeterministicScanError(code: string | null | undefined): boolean;
export interface AutoScanDelayInput extends AutoScanInput {
    /** 当前展示的错误码（scan 失败时由宿主/客户端预算填入） */
    errCode?: string | null;
    /** 连续失败次数（成功扫描后归零），用于指数退避 */
    failureStreak?: number;
}
/**
 * 下一次自动扫描的延迟（毫秒）；返回 null 表示不再武装定时器。
 *
 * 失败态不再沿用普通刷新间隔：确定性错误（如权限被拒）直接停试；
 * 其余错误按 30s 起、逐次翻倍、上限 5 分钟退避——避免每 5 秒重挂一次
 * `role="alert"` 的错误块。空白期由用户点「重试」手动恢复。
 */
export declare function autoScanDelay(input: AutoScanDelayInput): number | null;
