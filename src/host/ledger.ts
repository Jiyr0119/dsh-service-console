// T1-3 Session Launch Ledger：会话启动台账（tools/result 观察）
import type { LedgerEntry } from './types'
import { REDACTED_FALLBACK, redact } from './redaction'
import { parseSafeArgv } from './argv'

// 常驻开发服务命令特征（命中才记录）
export const DEV_COMMAND_RE =
  /(npm (run|start|dev)|pnpm (run|dev|start)|yarn (dev|start)|next dev|vite|uvicorn|gunicorn|flask run|django runserver|cargo run|node (server|app|index)|python3? -m (http.server|uvicorn)|serve|http-server|nodemon|tsx watch|deno run)/

export interface ToolExecLike {
  name?: string
  /**
   * DSH ≥ 0.2.0：`ToolExecution.arguments`（executor 已解析、lossless JSON 快照的参数）。
   * 0.1.x 曾叫 `args`，0.2.0-rc.2 起改名为 `arguments`——读错字段会让台账恒空
   * （「本次对话」归属与「重启」能力静默失效），因此两个名字都读，优先新名。
   */
  arguments?: Record<string, unknown>
  /** @deprecated DSH 0.1.x 字段名，仅为跨版本兼容保留 */
  args?: Record<string, unknown>
  agent?: { id?: string; sessionId?: string } | null
}

/** tools/result 的第二参数（只读 isError；缺省视为成功，兼容旧调用/旧测试） */
export interface ToolResultLike {
  isError?: boolean
}

export class SessionLedger {
  private entries: LedgerEntry[] = []

  get list(): LedgerEntry[] {
    return this.entries
  }

  /**
   * 观察一次已结算的 bash 调用。
   * @param exec tools/result 的 ToolExecution
   * @param result tools/result 的结果（M3：失败/被拒绝的调用不落台账；缺省视为成功）
   */
  observe(exec: ToolExecLike | null, result?: ToolResultLike | null): void {
    try {
      if (!exec || exec.name !== 'bash') return
      if (result?.isError === true) return
      const args = exec.arguments ?? exec.args ?? {}
      const rawCommand = String(args.command || '')
      if (!DEV_COMMAND_RE.test(rawCommand)) return
      // M4：台账只保留脱敏文本（不再把原始凭据写进内存/会话投影）
      const command = redact(rawCommand) ?? REDACTED_FALLBACK
      const clean = command === rawCommand
      // M3：只有「无 shell 语法且不含凭据」的命令才记录 argv 供 execFile 直放
      const argv = clean ? parseSafeArgv(rawCommand) : null
      let sessionKey: string | null = null
      try {
        sessionKey = (exec.agent && (exec.agent.id || exec.agent.sessionId)) || null
      } catch {
        sessionKey = null
      }
      this.entries.push({
        at: Date.now(),
        command,
        cwd: typeof args.workdir === 'string' ? args.workdir : null,
        sessionKey,
        redacted: command,
        argv,
      })
      if (this.entries.length > 200) this.entries.shift()
    } catch (err) {
      // 观察失败不影响工具执行
    }
  }
}
