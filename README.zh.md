# DSH Service Console

[English](./README.md) | **简体中文**

[![License](https://img.shields.io/github/license/Jiyr0119/dsh-service-console)](LICENSE)
[![npm](https://img.shields.io/npm/v/@jiyr0119/dsh-service-console)](https://www.npmjs.com/package/@jiyr0119/dsh-service-console)
[![npm downloads](https://img.shields.io/npm/dt/@jiyr0119/dsh-service-console)](https://www.npmjs.com/package/@jiyr0119/dsh-service-console)
[![Awesome DSH Plugin](https://awesome-dsh-plugin.com/badge.svg)](https://awesome-dsh-plugin.com)
[![Last commit](https://img.shields.io/github/last-commit/Jiyr0119/dsh-service-console)](https://github.com/Jiyr0119/dsh-service-console)
[![GitHub stars](https://img.shields.io/github/stars/Jiyr0119/dsh-service-console?style=social)](https://github.com/Jiyr0119/dsh-service-console/stargazers)

<p align="center">
  ⭐ 顺手留颗 Star，作者能高兴一整天 · <a href="https://github.com/Jiyr0119/dsh-service-console">行，给你一颗 Star</a>
</p>

> A local development service console for DSH: discover listening ports, identify services related to the current conversation or workspace, and safely inspect, stop, or restart them.
>
> **DSH 本地开发服务控制台：发现监听端口，识别与当前对话或工作区相关的服务，并安全地查看、停止和重启。**

面向 DeepSeek Harness Web UI 的单职责插件。当模型（或你）启动本地开发服务（`npm run dev`、Vite、Next.js、Uvicorn、Express、Rust 等）时，Service Console 在一个地方把它们展示出来：监听了哪些端口、由什么命令和目录启动、是否属于当前对话或工作区、能否安全停止或重启。

## 功能

- **服务发现** — 扫描监听 TCP 端口，关联 PID、PPID、命令、工作目录、进程组与启动时间（macOS/Linux）。服务名取自可执行文件或 App 包（`postgres`、`rapportd`、`DeepSeek Harness`），不再是一列原始路径。
- **归属与风险** — 五级归属：`本次对话`（与会话启动台账匹配，并按调用方会话收窄）、`工作区`、`本机其他`、`未知`、`受保护`。面板按这五档分组；`受保护` 收进一个默认折叠的分组，系统进程不会再淹没开发服务。
- **端口面板** — 每个监听端口是一枚紧凑胶囊，点击即打开 `localhost:<port>`；每行保持两行密度：可读名称、端口、PID 与工作目录。
- **受控操作** — 对进程组优雅停止；对保存了安全启动命令的服务重启。每个动作均二次确认，并在操作前重新校验快照。
- **安全防护** — 任何信号前校验 PID 复用 / fingerprint；未知与受保护服务只读；强制终止默认关闭；无隐式自动清理；命令输出脱敏。
- **全量本机服务** — 本机全部监听服务仍然可达：`本机其他` 与 `未知` 在「本机」范围出现，`受保护` 留在自己的折叠分组里，不再挤满工作区视图。
- **搜索 / 配置 / 国际化** — 搜索覆盖名称、端口、PID、命令与路径；空状态和扫描失败状态都给出下一步（重新扫描 / 清空搜索 / 切换范围）。支持优雅超时 / 强制终止、自动刷新间隔；**DSH 全部 8 种语言**（`zh en ja es fr de ru pt`）通过平台 `t` seat 跟随当前语言。
- **扫描** — 打开控制台时获取快照；刷新按钮按需重扫，可选的自动刷新间隔（关闭 / 2 / 5 / 10 / 30 秒）在面板打开期间保持列表最新。
- **DSH 原生检查器** — 展开任意一行，可查看命令、工作目录、PID/PGID/PPID、启动时间、服务 ID 与完整归属证据，并可一键复制启动命令。
- **聊天卡片 + 模型工具** — 只读 `service_list` 模型工具（呈现载荷有界），以及带独立导航图标的设置页。
- **远程安全** — 停止 / 重启 / 配置写入拒绝非回环来源：把 Web UI 暴露到网络接口也不会变成远程进程杀手。

## 安装

原生安装（推荐）：

```bash
dsh plugin --profile web add -w @jiyr0119/dsh-service-console@latest
```

安装后刷新 DSH Web UI。控制台是一个**右侧栏 tab**，从以下位置打开：

- 右侧栏 **Start 页的卡片**（`Service Console`）；
- **`⌘⇧S`**（macOS；Windows Web 为 `Ctrl+Shift+S`，可在 DSH 快捷键设置里改键）；
- 本会话有归属服务时，输入框上方的 **「后台服务」面板**：直接列出本会话启动的服务，行内停止/重启不经过模型；
- 模型列出服务时的 **`service_list` 聊天卡片**。

会话头部不再保留常驻入口：那一行与官方插件的胶囊共用，而控制台本来就只隔一个 tab。

> 注意：插件被 dsh-market/awesome 收录 ≠ 浏览器自动出现 UI。本包同时提供 Host 路由与浏览器 bundle，`dsh plugin add` 后面板即可用。支持 macOS / Linux；Windows 暂不支持。

要求 DSH `^0.3.0-rc.1`（见 `engines.dsh`；即 `0.3.0` 这条线，含 `rc.2`/`rc.3` 与正式版）与 Node.js `>=24.22.3`。

> 从 0.13.x 升级？那一版面向 `0.2.2-rc.5`。本次适配的变更见 [docs/0.3.0-rc-upgrade.zh.md](./docs/0.3.0-rc-upgrade.zh.md)。

## 界面预览

![Service Console 0.15.0：按归属分组的端口面板与可点击端口胶囊](./assets/service-console-0.15.0.png)

预览展示右侧栏里的控制台：服务按归属分组（本次对话 / 工作区 / 本机其他 / 未知 / 受保护），每行是可读名称、可点击端口胶囊、PID 与工作目录；受保护进程收在一个折叠分组里。

![展开详情：命令、工作目录、进程身份、启动时间与归属证据](./assets/service-console-0.15.0-detail.png)

展开任意一行可查看命令（一键复制）、工作目录、PID/PGID/PPID、启动时间、服务 ID 与归属证据。

## 权限与安全

- Client 不直接传任意 PID 或 Shell 命令，只以 service ID 为目标，Host 在操作前重新校验 PID / 启动时间 / fingerprint。
- 优先优雅终止（SIGTERM 到进程组）；SIGKILL 仅在显式开启并确认后使用。
- 命令摘要中的敏感 token/密码会脱敏。
- 本插件**不是**通用进程管理器：系统关键、高权限、未知和受保护进程一律只读。

## 文档

- [使用指南](docs/user-guide.zh.md) · [兼容矩阵](docs/compatibility.zh.md) · [故障排查](docs/troubleshooting.zh.md)
- [四种形态：右侧栏标签 / 后台服务面板 / 聊天卡片 / 快捷键](docs/DETAIL.zh.md)

## 开发

```bash
pnpm install
npm run typecheck
npm run build
npm test          # 单元 + 集成测试（node --test）
```

## 测试

`npm test` 会先构建一次，再用 Node 内置测试运行器（`node --test`）执行整个测试套件，无需额外测试框架。

| 文件 | 类型 | 覆盖内容 |
| --- | --- | --- |
| `test/process-inspector.test.mjs` | 单元测试 | 平台输出解析（`parseLstart`、`parseListenRows`、`parsePsRows`、`parseAddress`）、命令脱敏、五级归属分类 |
| `test/host-more.test.mjs` | 单元测试 | 配置校验、会话台账、基于 fake 依赖的生命周期状态机（停止/重启）、服务聚合与 fingerprint 稳定性 |
| `test/integration.test.mjs` | 集成测试 | 真实系统命令 + 测试自建的临时 HTTP 服务；只对测试自有进程发信号 |

```bash
npm test                                                       # 全部用例
npm run build && node --test test/process-inspector.test.mjs   # 单独运行某个文件
```

单元测试直接 import 构建产物（`lib/`），因此需要先编译源码——`npm test` 会自动完成。

## 许可证

MIT
