# 服务控制台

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

> **DSH 本地开发服务控制台：发现监听端口，识别与当前对话或工作区相关的服务，并安全地查看、停止和重启。**

面向 DeepSeek Harness Web UI 的单职责插件。当模型（或你）启动本地开发服务（`npm run dev`、Vite、Next.js、Uvicorn、Express、Rust 等）时，「服务控制台」在一个地方把它们展示出来：监听了哪些端口、由什么命令和目录启动、是否属于当前对话或工作区、能否安全停止或重启。

## 功能

- **服务发现** — 扫描监听 TCP 端口，关联 PID、PPID、命令、工作目录、进程组与启动时间（macOS/Linux）。服务名取自可执行文件或 App 包（`postgres`、`rapportd`、`DeepSeek Harness`），不再是一列原始路径。
- **归属与风险** — 五级归属：`本次对话`（与会话启动台账匹配，并按调用方会话收窄）、`工作区`、`本机其他`、`未知`、`受保护`。面板按这五档分组；`受保护` 收进一个默认折叠的分组，系统进程不会再淹没开发服务。
- **端口面板** — 每个监听端口是一枚紧凑胶囊，点击即打开 `localhost:<port>`；每行保持两行密度：可读名称、端口、PID 与工作目录。
- **大列表** — 每个归属分组首屏只渲染前 40 行，其余按需加载；几百个监听端口的繁忙机器也能即刻打开。
- **可操作错误与完整端点** — 扫描超时 / 失败 / 无权限各自给出具体下一步；检查器列出全部监听端点（不再只有前 3 枚胶囊），页面隐藏时暂停自动刷新。
- **受控操作** — 对进程组优雅停止；重启按当前会话启动台账保存的 **argv** 直放（绝不走 `/bin/sh -c`）。每个动作均二次确认，确认框展示完整脱敏命令，Host 在发信号前对运行中进程重新校验身份。
- **安全防护** — 任何信号前（含强制终止前二次）复核 `pid + lstart + uid` 与命令摘要；进程组内含受保护进程时拒绝整组操作；未知、其他用户与受保护服务只读；强制终止默认关闭；无隐式自动清理；命令/请求头/URL 与会话投影均脱敏。
- **全量本机服务** — 本机全部监听服务仍然可达：`本机其他` 与 `未知` 在「本机」范围出现，`受保护` 留在自己的折叠分组里，不再挤满工作区视图。
- **搜索 / 配置 / 国际化** — 搜索覆盖名称、端口、PID、命令与路径；空状态和扫描失败状态都给出下一步（重新扫描 / 清空搜索 / 切换范围）。支持优雅超时 / 强制终止、自动刷新间隔；**DSH 全部 8 种语言**（`zh en ja es fr de ru pt`）通过平台 `t` seat 跟随当前语言。
- **扫描** — 打开控制台时获取快照；刷新按钮按需重扫，可选的自动刷新间隔（关闭 / 2 / 5 / 10 / 30 秒）在面板打开期间保持列表最新。
- **DSH 原生检查器** — 展开任意一行，可查看命令、工作目录、PID/PGID/PPID、启动时间、服务 ID 与完整归属证据，并可一键复制启动命令。
- **聊天卡片 + 模型工具** — 只读 `service_list` 模型工具（呈现载荷有界，只回传**固定**归属/保护标签，不含命令、cwd 或证据原文），以及带独立导航图标的设置页。
- **信任模型** — 每条 API 路由显式 `auth: 'required'`（DSH 平台认证 + 同 Host/Origin 栅栏）**加上**变更类操作的本地回环第二层；见[信任模型与远程安全](#信任模型与远程安全)。

## 安装

原生安装（推荐）：

```bash
dsh plugin --profile web add -w @jiyr0119/dsh-service-console@latest
```

安装后刷新 DSH Web UI。控制台是一个**右侧栏标签页**，从以下位置打开：

- 右侧栏引导页的 **Start 卡片**（`服务控制台`）；
- **`⌘⇧S`**（macOS；Windows Web 为 `Ctrl+Shift+S`，可在 DSH 快捷键设置里改键）；
- 本会话有归属服务时，输入框上方的 **「后台服务」面板**：直接列出本会话启动的服务，行内停止/重启不经过模型；
- 模型列出服务时的 **`service_list` 聊天卡片**。

会话头部不再保留常驻入口：那一行与官方插件的胶囊共用，而控制台本来就只隔一个 tab。

> 注意：插件被 dsh-market/awesome 收录 ≠ 浏览器自动出现 UI。本包同时提供 Host 路由与浏览器 bundle，`dsh plugin add` 后面板即可用。支持 macOS / Linux；Windows 暂不支持。

要求 DSH `^0.3.0-rc.1`（见 `engines.dsh`；即 `0.3.0` 这条线，含 `rc.2`/`rc.3` 与正式版）与 Node.js `>=24.22.3`。

> 从 0.13.x 升级？那一版面向 `0.2.2-rc.5`。本次适配的变更见 [docs/0.3.0-rc-upgrade.zh.md](./docs/0.3.0-rc-upgrade.zh.md)。

## 真实运行面板

![DSH 0.3.0-rc.3 中运行的「服务控制台」v0.16.2 真实面板（中文界面）](./assets/service-console-panel-0.16.2.png)

当前构建的实拍：**DSH 0.3.0-rc.3** web、隔离 profile、`@jiyr0119/dsh-service-console` **v0.16.2**
（0.x.2 构建）、**中文界面**。1280×800 深色主题整页截图，右侧栏打开「服务控制台」标签页、范围选中
「当前工作区」：扫描摘要「3 项服务」（扫描于 `10:14:27`），以及折叠的「受保护」分组（3 项受保护服务）。
左下角的标注写着插件名与版本；面板随 DSH 的界面语言切换。

## 历史截图（旧版）

下面三张图是 0.16.2 发布周期里的旧版预览渲染（浅色主题、注入夹具服务的组件截图，不是真实 profile 实拍），
只作参考；当前实拍见上方。

![Service Console：按归属分组的端口面板与可点击端口胶囊](./assets/service-console-0.16.2.png)

预览展示右侧栏里的控制台：服务按归属分组（本次对话 / 工作区 / 本机其他 / 未知 / 受保护），每行是可读名称、可点击端口胶囊、PID 与工作目录；受保护进程收在一个折叠分组里。

![确认条展示完整脱敏命令（停止/重启前）](./assets/service-console-0.16.2-confirm.png)

停止或重启前，行内确认条会展示将被发送信号/重放的完整脱敏命令；展开详情保留在下方。

![展开详情：命令、工作目录、进程身份、启动时间与归属证据](./assets/service-console-0.16.2-detail.png)

展开任意一行可查看命令（一键复制）、工作目录、PID/PGID/PPID、启动时间、服务 ID 与归属证据。

## 权限与安全

### 信任模型与远程安全

- **两层都显式声明。** 每条 `/dsh-sc/api/*` 路由都显式 `auth: 'required'`：先经过 DSH 平台认证与同 Host/Origin 准入（已认证调用方为 owner principal；其他 principal 在插件内也会被拒绝）；插件再叠加第二层——停止 / 重启 / 配置写入只接受回环 socket 地址，**缺失或空地址按非回环 fail-closed**，绝不信任 `X-Forwarded-For` 之类请求头。实现见 `src/index.ts`（`isLoopbackCaller`、路由注册）与平台 webserver 默认策略。
- **平台依赖残余——会话绑定（M12）。** DSH 的 exact HTTP 路由只提供 `PeerScope`（owner principal + 连接 id），**不提供请求方会话 id**。插件因此先把 wire 上的 `sessionId` 拿服务端会话注册表验证：未知、非法或超长 id 一律退化为「无会话」；扫描缓存键只由服务端已知会话或固定 `machine` 桶组成；observedSessions 走有界 LRU。这能阻止缓存键轮换与跨会话**缓存**混用，但无法证明调用方拥有该会话；重启还额外要求运行中命令与「该服务端已知会话」的台账一致。要把 `sessionId` 绑定到已认证调用方，需要 DSH 暴露请求级会话身份（例如在 `PeerScope` 上，或提供按会话的路由守卫）；在此之前这是有文档记录的 **owner-only 残余风险**（同源 client bundle 在 DSH 的 owner 模型下受信）。
- **每次发信号前复核（M2）。** Client 不传原始 PID 或 Shell 命令，只以 service ID 为目标。SIGTERM 前——启用强制终止时 SIGKILL 前再复核一次——Host 重新 `ps`，要求 `pid + lstart + uid` 与快照一致、脱敏**命令摘要**一致，且目标属于当前用户。目标为进程组时枚举整组：任一成员为受保护进程（宿主 PID、DSH Web 端口、其他用户/root、快照中的受保护 PID、系统关键进程/二进制/目录、组过大或无法枚举）就**拒绝整组操作**，绝不降级为只杀目标 PID。
- **重启重放 argv，而不是 shell（M3）。** 启动台账只对「无 shell 语法且不含凭据」的命令记录 `argv`；重启要求服务端已知会话、该会话的台账条目、目录边界内且运行中命令摘要一致的记录，以及 `argv` 与记录命令严格对应，然后先停旧进程，再直接 `spawn(argv[0], argv.slice(1))`（detached、cwd 取台账目录），绝不走 `/bin/sh -c`。shell 语法、含凭据命令、命令不一致、他会话记录与被篡改的 checkpoint 一律拒绝（`RESTART_UNSAFE` / `RESTART_MISMATCH`）。
- **脱敏与模型面（M4）。** flag 值（空白或 `=`/`:` 分隔）、引号内多词值、环境式赋值（`*TOKEN` / `*SECRET` / `*PASSWORD` / `*KEY` 等）、头字段（`X-Api-Key` / `Authorization` / `Cookie`）、非 JWT 的 `Bearer`/`Basic`、URL userinfo、URL query 凭据（`token` / `sig` / `X-Amz-Signature` 等）与 JSON 凭据字段都会在命令摘要、内存台账与会话投影状态中脱敏；脱敏失败输出 `[redacted]`，绝不回退原文。`service_list` 模型工具只回传固定归属/保护标签，不含命令、cwd 或证据原文；其 `query` 也不再匹配命令或路径。
- **边界与限流。** 请求体上限 64 KiB（超限 413）；扫描 / 变更 / 配置读写各走令牌桶限流；扫描缓存键由服务端会话派生并有界 LRU；会话观察集合有界；配置文件原子写入（临时文件 + rename，权限 `0600`）。
- **不是通用进程管理器。** 系统关键、高权限、其他用户、未知与受保护进程一律只读；优先优雅终止，强制终止需显式开启。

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
| `test/process-inspector.test.mjs` | 单元测试 | 平台输出解析（`lsof` u 字段/uid、身份行、`parseLstart`、`parseListenRows`、`parsePsRows`、`parseAddress`）、命令脱敏、五级归属分类 |
| `test/host-more.test.mjs` | 单元测试 | 配置校验、会话台账、生命周期状态机（停止/重启 + 身份复核）、服务聚合与 fingerprint 稳定性 |
| `test/redaction.test.mjs` | 单元测试 | 完整脱敏规则（flag / 环境式赋值 / 头字段 / URL query / JSON）、脱敏失败回退、安全 argv 解析与校验 |
| `test/limits.test.mjs` | 单元测试 | 有界 LRU、令牌桶限流、缓存键上限、原子 `0600` 配置写、服务端会话解析 |
| `test/lifecycle-hardening.test.mjs` | 单元测试 | M2 发信号前复核与进程组保护、M3 当前会话 + 命令摘要 + argv 重放、可重启判定 |
| `test/api-hardening.test.mjs` | 单元测试 | 显式 `auth: 'required'`、64 KiB 请求体上限、限流、principal / 回环守卫 |
| `test/ledger-projection.test.mjs` | 单元测试 | 会话日志 reducer：结算语义、PTC 事件、上限、TTL、坏状态降级、投影脱敏与 argv |
| `test/service-list-view.test.mjs` | 单元测试 | 聊天卡片/pill 投影、回环 URL 白名单、原型注入防护 |
| `test/snapshot-cache.test.mjs` | 单元测试 | TTL、single-flight、出错保留旧值、失效、键上限 |
| `test/service-model.test.mjs` | 单元测试 | 范围 / 归属投影、展示名、大列表分页、端点去重、扫描错误提示、自动轮询调度 |
| `test/i18n-dictionaries.test.mjs` | 单元测试 | 8 语言键集与占位符一致 |
| `test/plugin-metadata.test.mjs` | 单元测试 | locale 元数据、单图 DETAIL、`exports` 完整性 |
| `test/hot-reload.test.mjs` | 单元测试 | 重复注册 / 路由 / 工具的热装载幂等、loopback 守卫、config 路由 |
| `test/protection.test.mjs` | 单元测试 | 受保护进程分类与快照集成 |
| `test/locale-race.test.mjs` | 单元测试 | locale 服务晚到、双装载卸载顺序、provider 重启 |
| `test/service-tool.test.mjs` | 单元测试 | `service_list` schema、过滤、渲染文本、呈现载荷（固定证据标签、无命令/cwd 原文） |
| `test/client-slots.test.mjs` / `test/client-timer.test.mjs` | 单元测试 | slot 注册崩溃安全、timer 可选化与调度 |
| `test/integration.test.mjs` | 集成测试 | 真实系统命令 + 测试自建临时 HTTP 服务；真实 M2 身份复核与进程组停止；只对测试自有进程发信号 |

```bash
npm test                                                       # 全部用例
npm run build && node --test test/process-inspector.test.mjs   # 单独运行某个文件
```

单元测试直接 import 构建产物（`lib/`），因此需要先编译源码——`npm test` 会自动完成。

`scripts/gui-smoke.mjs`（`npm run smoke:gui`）是发布门禁：在隔离 `DSH_HOME` 启动真实 DSH web profile、安装打包产物，用 Chromium 断言激活、projection 注册、侧栏 tab、真实扫描、tablist/tabpanel 与标题语义、实际计算文本对比度、分页、fail-closed 行、完整命令确认条、公开关闭事件与 dock 停止链路。

## 许可证

MIT

<!-- family:start -->
## DSH 插件系列

同一作者（@jiyr0119）的其余插件（GitHub · npm）：

- [任务舱 · Mission Deck](https://github.com/Jiyr0119/dsh-mission-deck) · [npm](https://www.npmjs.com/package/@jiyr0119/dsh-mission-deck) — 会话级任务卡：冻结验收、记录证据、stale 校验、关闭校验
- [工作区文件检索 · Workspace Explorer](https://github.com/Jiyr0119/dsh-workspace-explorer) · [npm](https://www.npmjs.com/package/@jiyr0119/dsh-workspace-explorer) — 右侧栏文件树、搜索、@ 引用与冲突检测编辑
- [Git 审阅 · Git Review](https://github.com/Jiyr0119/dsh-git-review) · [npm](https://www.npmjs.com/package/@jiyr0119/dsh-git-review) — 右侧栏逐文件 diff、按 hunk 暂存提交
- [写入前审阅闸门 · Write Gate](https://github.com/Jiyr0119/dsh-write-gate) · [npm](https://www.npmjs.com/package/@jiyr0119/dsh-write-gate) — write / edit / apply_patch 执行前人工放行或拒绝
- [插件起步模板 · Plugin Starter](https://github.com/Jiyr0119/dsh-plugin-starter) · [npm](https://www.npmjs.com/package/@jiyr0119/dsh-plugin-starter) — 原生插件 Host/Client 脚手架与构建测试模板
<!-- family:end -->
