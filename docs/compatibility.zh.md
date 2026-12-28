# 兼容矩阵

## 支持的运行环境

| 维度 | 要求 | 说明 |
|---|---|---|
| DSH | `^0.4.0-rc.1` | 由 `package.json` 的 `engines.dsh` 声明；不匹配时 DSH 的安装/启动检查会拒绝该插件。`^` 覆盖 `0.4.0-rc.1`、后续 `0.4.0-rc.*` 预发布与 `0.4.0` / `0.4.x`，**不含** `0.3.x` 及更早版本 |
| Node.js | `>=24.22.3` | 沿用 DSH 0.4.0-rc.1 的 24.x 运行时下限（其 `engines.node` 为 `^24.22.3 \|\| >=26.13.1`）；本插件是纯 ESM，无原生依赖 |
| 平台 | macOS / Linux | 依赖 `lsof` 与 BSD/GNU `ps`；**Windows 暂不支持**（等待 `Get-NetTCPConnection` 实现） |
| DSH 界面 | Web（含 Desktop 内置 Web 视图） | 注册的是一组 Web 插槽：右侧栏 tab、输入框上方 dock、设置页、`tool.call.toolview` 聊天卡片 |
| 所需宿主能力 | `webServer`、`std:timer`；可选 `tools`、`sessionProjections`、`sessions`、`workspaceRegistry` | 0.4 起 Timer 服务键为 `std:timer`（Host `inject` 声明、客户端优先 `ctx.get('std:timer')` 并保留 `timer`/全局回退）。缺少可选能力时对应功能降级：无 `tools` 不注册模型工具；无 `sessionProjections` 退回内存台账（不含安全 argv，重启不可用）；无 `sessions` 时 wire 里的 `sessionId` 不被采用（「本次对话」归属与重启退化）；`workspaceRegistry` 不可用或默认环境主目录不可解析时，对应工作区不参与「工作区」归属（不再读取已移除的 `Workspace.path`） |

## 实测过的版本

| DSH | 结果 |
|---|---|
| 0.4.0-rc.1（0.16.9 依赖/类型基线） | 实际安装 rc.1 依赖后 typecheck / build / 单测 **224/224** 全绿；运行期未在 0.4.0-rc.1 真机验证（本机运行中的 DSH 仍为 0.3.0-rc.5，本轮不升级/不重启 DSH，不改本地 profile/桌面） |
| 0.3.0-rc.5（0.16.8，沿用 0.16.7 依赖/类型基线） | 仅恢复设置页 Star 引导（未改依赖）；typecheck / build / 单测 214/214 全绿；运行期未在 rc.5 真机验证（本机桌面仍为 rc.3，本轮不升级/重启 DSH） |
| 0.3.0-rc.5（0.16.7 依赖/类型基线） | 实际安装 rc.5 依赖后 typecheck / build / 单测 206/206 全绿、`pnpm peers check` 无问题；运行期未在 rc.5 真机验证（本机桌面仍为 rc.3，本轮不升级/重启 DSH） |
| 0.3.0-rc.4（0.16.6 类型基线） | 升级前基线 typecheck、单测 206/206；rc.4→rc.5 的运行时变化仅限 pwsh 参数兼容与终端卡片的后台状态显示 |
| 0.3.0-rc.1（本机安装版） | 全部功能；GUI 自动烟测 17/17、单测 197/197（0.16.2，客户端按 0.3.0-rc.2 类型编译） |
| 0.3.0-rc.2（类型基线） | typecheck / build / 单测全绿；运行期与 rc.1 同一套契约（rc.2 的 break 仅涉及 Computer Use） |
| 0.3.0-rc.* 及更早 | 不再支持：`engines.dsh` 会拒绝安装 |

## 已知边界

- 冷会话（从未在本进程里恢复过）没有可读的 projection，归因退化为启发式（`workspace-inferred` / `other-local` / `unknown`），不会伪造「本次对话」。
- 0.4 的 `Workspace` 不再记录目录：工作区主目录由 `ctx.workspaceRegistry.environments.mainDirectory(workspace.defaultEnvironmentId)` 读取，并使用该环境返回的物理绝对路径。`workspaceRegistry` 缺失、默认环境缺失或 `list()` / `mainDirectory()` 抛错时，对应工作区被跳过（不猜测路径）；其余工作区与其他归属档不受影响。
- 本插件的「重启」需要当前会话台账里有与运行中命令一致的记录，且命令无 shell 语法/凭据、已记录安全 `argv`；否则返回 `RESTART_UNSAFE` / `RESTART_MISMATCH`（只读提示，不猜测命令、不拼 shell）。
- **M12 残余（平台依赖）**：DSH exact 路由只给 `PeerScope`（owner principal + 连接 id），不含请求方会话。插件会校验 wire `sessionId` 是否为服务端已知会话（未知/非法退化为无会话；缓存键只取服务端会话或固定 `machine`），但无法证明调用方拥有该会话；绑定需要平台暴露请求级会话身份。当前基线为 owner-only。
- 扫描依赖 `lsof` 的权限：无权限时返回 `PERMISSION_DENIED`，不会把失败伪装成「没有服务」。
- 快捷键默认只绑定 macOS 与 Windows Web（`⌘⇧S` / `Ctrl+Shift+S`）：Web + Linux 只允许少数组合键，默认不绑定，可在 DSH 快捷键设置里自行指定。
