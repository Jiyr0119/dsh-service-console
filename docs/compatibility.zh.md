# 兼容矩阵

## 支持的运行环境

| 维度 | 要求 | 说明 |
|---|---|---|
| DSH | `>=0.2.2-rc.5 <0.3.0` | 由 `package.json` 的 `engines.dsh` 声明；不匹配时 DSH 的安装/启动检查会拒绝该插件 |
| Node.js | `>=24.9.0` | DSH 0.2.2-rc.5 自身的运行时下限；本插件是纯 ESM，无原生依赖 |
| 平台 | macOS / Linux | 依赖 `lsof` 与 BSD/GNU `ps`；**Windows 暂不支持**（等待 `Get-NetTCPConnection` 实现） |
| DSH 界面 | Web（含 Desktop 内置 Web 视图） | 注册的是一组 Web 插槽：右侧栏 tab、composer dock、header 工具区、设置页 |
| 所需宿主能力 | `webServer`、`timer`；可选 `tools`、`sessionProjections`、`sessions`、`workspaceRegistry` | 缺少可选能力时对应功能降级：无 `tools` 不注册模型工具；无 `sessionProjections` 退回内存台账 |

## 实测过的版本

| DSH | 结果 |
|---|---|
| 0.2.2-rc.5 | 全部功能；GUI 自动烟测 9/9、单测 94/94（0.11.0） |
| 0.2.0-rc.2 及更早 | 未验证；`engines.dsh` 会拒绝安装 |

## 已知边界

- 冷会话（从未在本进程里恢复过）没有可读的 projection，归因退化为启发式（`workspace-inferred` / `other-local` / `unknown`），不会伪造「本次对话」。
- 本插件的「重启」需要台账里有该服务的启动命令；没有记录时返回 `RESTART_UNSAFE`（只读提示，不猜测命令）。
- 扫描依赖 `lsof` 的权限：无权限时返回 `PERMISSION_DENIED`，不会把失败伪装成「没有服务」。
- 快捷键默认只绑定 macOS 与 Windows Web（`⌘⇧S` / `Ctrl+Shift+S`）：Web + Linux 只允许少数组合键，默认不绑定，可在 DSH 快捷键设置里自行指定。
