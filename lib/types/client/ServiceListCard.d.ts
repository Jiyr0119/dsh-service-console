/**
 * service_list 的聊天卡片（`tool.call.toolview`，keyed by wire tool name）
 *
 * 数据来自工具 `output.presentationMeta`（随会话日志持久化 → 视为不可信），
 * 投影成视图模型由纯函数 `projectServiceListMeta` 完成；任何坏形状都回退成
 * 纯文本行，**绝不抛错**——toolview 抛错会让该 key 粘性空白。
 *
 * 交互约束（与面板同一语义，不新增策略）：
 * - 受保护目标只读；「重启」还要求 meta 里的 `restartable`（无安全启动记录不提供）；
 * - 停止/重启二次确认 + 在途去重；错误码走词典；
 * - 卡片是一次调用的**快照**，不轮询；折叠状态由平台的 `useDisclosure` 拥有。
 */
import * as React from 'react';
import type { PropsLocale } from '@deepseek-ai/dsh-client-ui-slots';
import type { ToolCallViewProps } from '@deepseek-ai/dsh-client-ui-tool/client';
export type ServiceListCardProps = ToolCallViewProps & PropsLocale<'dsh-service-console'> & {
    /** 会话作用域 inject face 注入（M3：重启只允许当前会话台账） */
    sessionId?: string;
};
export declare function ServiceListCard(props: ServiceListCardProps): React.ReactElement;
