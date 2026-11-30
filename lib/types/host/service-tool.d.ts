import type { Snapshot } from './types';
export interface ServiceToolDeps {
    /**
     * 与 API scan 路由同源的快照函数（含受保护判定 guard）。
     * @param sessionId 调用方会话 id（`exec.agent.id`，rc.5 起就是 `SessionId`）；
     *   提供时「本次对话」归属按台账 sessionKey 收窄，避免同工作区另一会话的
     *   启动记录被误判成本次对话。
     */
    snapshot(sessionId?: string | null, signal?: AbortSignal): Promise<Snapshot>;
}
export declare function buildServiceTool(deps: ServiceToolDeps): import("@deepseek-ai/dsh-tools").ToolDefinition;
