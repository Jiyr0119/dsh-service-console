# DSH 0.2.2-rc.5 兼容性审计与功能跟进建议

审计对象：`@jiyr0119/dsh-service-console` 0.7.2（当前工作树）
审计基准：本机安装的 DSH **0.2.2-rc.5**（`DeepSeek Harness.app/.../dsh/package.json`，Cordis `@deepseek-ai/cordis@4.1.0`）
审计日期：2026-11-28
方法：安装版 rc.5 的 340 个 `@deepseek-ai/*` 包源码 + `docs/upgrade-guide/**`（v0.2.0-rc.2 → v0.2.2-rc.4 共 143 条）+ 从 npm `next` tag 取的 5 个未随包发布的客户端包 tarball；插件侧逐文件与 `lib/` 产物对照；另在 `/tmp` 副本里用 rc.5 依赖做了 typecheck / build / test 实测。

---

## 0. 结论

**没有硬性破坏（0 BREAKS）。** 插件调用的 9 个 rc.5 面（3 个 slot、`webServer.register`、`defineTool`、timer、`Toast`、`__ModuleLoader__.load`、`locale.bind/subscribe`、`workspaceRegistry.list`）全部仍在且形状兼容。把 devDeps 换成 rc.5 后：`typecheck` 0 错、`build` 0 错、`test` 38/39（唯一失败项与基线逐字相同，是依赖真实 `lsof` 的环境用例，非 rc.5 引起）。

但有 **10 项需要适配**，其中 **2 项是真 bug（且从 0.2.0-rc.2 起就一直是坏的）**，1 项是安全缺口，其余是类型/打包债。

---

## 1. 必须修的（P0）

### P0-1 会话启动台账读错字段 → 「本次对话」归属与「重启」能力全废

- `src/host/ledger.ts:11,25` 读 `exec.args`；rc.5 的 `ToolExecution` 只有 **`arguments`**（`dsh-tools/src/contracts.ts:186`）。
- 已验证该字段从 **0.2.0-rc.2 起就叫 `arguments`**（`dsh-tools@0.2.0-rc.2` 的 `lib/types/index.d.ts:227` 同样是 `readonly arguments: unknown`），所以这不是 rc.5 回归，而是 v0.6.0 升级时漏掉的既有 bug。
- 后果链：台账恒空 → `classifyOwnership` 永不返回 `conversation-confirmed` → `restartable` 恒 false → 面板「重启」按钮不出现、`restartService` 永远走 `RESTART_UNSAFE`（`src/host/lifecycle.ts:54-56`）；「本次对话」范围也恒为空。
- 单测没抓到，是因为 `test/*.test.mjs` 自己构造的假 exec 对象也用 `args`，自洽。
- 修法：`const args = (exec as { arguments?: Record<string, unknown> }).arguments ?? {}`（`exec.agent.id` 在 rc.5 仍有效，`dsh-agent/src/types.ts:16-19`）。

### P0-2 面板定位测的是一个 `display: contents` 元素 → 恒在 `top: 8px`

- `src/client/ServiceConsole.tsx:107-112` 用 `[data-slot="conversation.session.header"]` 的 `getBoundingClientRect().bottom`。
- rc.5 每个 slot 渲染点都是 `<Anchor data-slot={key} style={{display:'contents'}}>`（`dsh-client-ui-renderer/src/client/scoped-slots.tsx:1319,1348`）；`display:contents` 没有盒子，`getBoundingClientRect()` 全 0 → `top = 0 + 8 = 8`。
- 同样是 rc.2 就存在（repo 里 rc.2 的 renderer 产物也是 `display: "contents"`），即既有视觉缺陷：面板压住会话 header。
- 修法：量真实盒子（`anchor.firstElementChild` 或 `anchor.closest('header')`，兜底 48），或直接换 rc.5 的 `useAnchoredMaxHeight()`（`@deepseek-ai/dsh-client-ui-primitives` 导出）。

### P0-3 macOS 桌面拖拽区域：浮层需要 `data-window-drag-exclude`

- rc.5 起，macOS Desktop 只在 `data-window-drag` 行/`data-window-drag-controls` 作用域内自动 `no-drag`；覆盖到拖拽行的自定义浮层必须自己声明排除区（`docs/upgrade-guide/v0.2.2-rc.1/window-drag-regions/guide.md`）。
- 会话 header 就是拖拽行（`dsh-client-ui-conversation/src/client/skeleton/ConversationHeader.tsx:18` → `data-window-drag`），而 P0-2 让面板正好压在它上面。
- 修法：给 `.popup`（可见交互盒，不是 click-through 的 `.layer`）加 `data-window-drag-exclude`。修完 P0-2 后这条仍建议保留作防御。

### P0-4 兼容性门禁形同虚设：`engines.dsh` 写在没人读的文件里

- `package.json` 里**没有** `engines`；`>=0.2.0-rc.2` 只写在 `dsh.plugin.json:6-8`。
- rc.5 的兼容性检查只读插件自己的 `package.json`（`docs/upgrade-guide/v0.2.1-alpha.3/plugin-engines-dsh/guide.md`；`dsh-app-boot/src/plugin-compatibility.ts:56-60`），而全树 grep 证明 `dsh.plugin.json` **0 处被引用**。
- 现状：任何 DSH 版本都能装上，包括未来不兼容的版本。
- 修法：`package.json` 加 `"engines": { "dsh": ">=0.2.2-rc.5 <0.3.0" }`（或至少 `>=0.2.0-rc.2` 保持现状语义）。

### P0-5 变更类路由没有 loopback 校验（安全）

- `src/index.ts:147-174` 的 `services/stop`、`services/restart`、`config` 无调用方来源校验。
- rc.5 的 `dsh-host-webserver` 允许绑非 loopback 地址（容器/Pod 场景，`dsh-host-webserver/README.md:39-45`），此时同网段任何客户端都能停本机进程。
- 修法：在共用 route wrapper 里按 peer socket 地址 + `ctx.webServer.host` 拒绝非 loopback（含 `::ffff:127.0.0.1`），错误码如 `FORBIDDEN_REMOTE`；桌面/本机行为不变。

---

## 2. 需要适配的（P1，类型与打包债）

| # | 问题 | 证据 | 修法 |
|---|---|---|---|
| A7 | devDeps 仍钉 `^0.2.0-rc.2`、cordis `~4.0.4`；rc.5 各包 peer 要求 `~4.1.0` | `package.json:60-102` | 全部升 `0.2.2-rc.5`、`@deepseek-ai/cordis@~4.1.0`（npm 上在 `next` dist-tag） |
| A7b | 唯一的 `@deepseek-ai` **运行时** import（`@deepseek-ai/dsh-tools`，`src/host/service-tool.ts:5` → `lib/host/service-tool.js:1`）只写在 devDependencies | 同上 | 提升到 `peerDependencies`（rc.5 要求「peer + dev 双写」） |
| A6 | `import type { Context } from 'cordis'` + `declare module 'cordis'` 指向 rc.5 不发布的裸 `cordis` | `src/index.ts:2,12-21` | 改 `@deepseek-ai/cordis`；`timer` 无需自声明（`@deepseek-ai/cordis-plugin-timer` 已 merge） |
| A4 | 词典用 3 参 `locale.register(ns, code, dict)`，绕过 rc.5 的类型化对象式 | `src/client/i18n.ts:35-50` | 改 `locale.register('dsh-service-console', { zh: ZH_DICT, en: EN_DICT })`；`/already has locale/` 幂等兜底保留 |
| A2 | 没有 Plugin Manager 显示元数据：无 `locale/*.json` 的 `meta.title/description/detail`、无 `./icon` 导出 | `package.json:8-19,35-47` | 加 `locale/{en,zh}.json` + `icon.svg` + `exports["./locale/*.json"]`/`["./icon"]` + `files` 同步 |
| A3 | `dsh.client.inject` 漏了两个 slot 的 owner 包 | `package.json:52-59` vs `src/client/index.tsx:70,85,95` | 补 `dsh-client-ui-layout`（`shell.overlay`）、`dsh-client-ui-settings`（`settings.section`）、`dsh-client-ui-renderer` |
| A9 | `dsh.plugin.json`、`manifest.json`、`dynamic/`、`package.json.dsh.plugin.*` 在 rc.5 全树 **0 引用**，却仍随包发布 | 全树 grep | 删除（保留 `dsh.bundle` + `dsh.client`）；`files` 相应精简 |
| A10 | `tsdown.config.ts:23-29` 的 `PLATFORM_MODULES` 比 rc.5 种子少 `zod`、`@tanstack/react-virtual` | rc.5 shell bundle 的 `qJ()` | 补齐。当前不炸（插件不 import 它们），但将来静默内联不会有任何告警 |

另：CI/开发环境 Node 22 通过属于**假绿**——rc.5 要求 Node ≥ 24.9（`docs/upgrade-guide/v0.2.1-rc.2/node-24/guide.md`）。建议 `@types/node` 升 `^24.9.0`，CI 用 24。

---

## 3. 值得跟着新版本加的（按 价值/成本 排序）

rc.5 把过去只能手搓的东西做成了平台能力，本插件正好是重灾区：

### A1 · 用 `locale:` 注册选项 + 框架合成的 `t` seat（高价值 / S）
`ctx.slots.register({ name, id, order, label, locale: 'dsh-service-console' }, Component)` 会给组件注入 namespace 类型化的 `t`（`@deepseek-ai/dsh-client-ui-slots` 的 `BaseOptions.locale` / `PropsLocale`；渲染器 `scoped-slots.tsx:604-612` 在缺 locale 面时**大声抛错**而不是回退原始键）。
可删掉：`ServiceConsole.tsx:19-30` 的模块级 `tr`/`timerCtx`/`localeSubscribe` 三件套、`:258-263` 的 `setLangTick` 重渲染 hack、`i18n.ts:66-99` 的 `bindTranslator`（含手写 `{param}` 插值）、`index.tsx:47-50` 的 `labelT`/`labelFn`。0.7.1/0.7.2 两个版本围绕 i18n 打的补丁，本质都是在 rc.5 已经原生解决的问题上做自定义实现。

### A2 · Plugin Manager 元数据 + 详情页 + 图标（高 / S）
现在插件在「插件」页显示为包名 + 通用占位图。补 `locale/*.json` 的 `meta`、`./icon`、可选 `meta.detail`（单图 Markdown）即可获得与官方插件一致的行/详情页。

### A6 · 注册 `settings.section.icon`（中 / S）
一个 root 级 list slot，按 section id 对齐，props `{ size, active }`。设置页导航就能显示监视器图标而不是默认字形；`ServiceConsole.tsx:536-540` 的 SVG 直接复用。

### A3 · 让「本次对话」归属真正按会话判定（高 / S–M）
现状只用 `cwd` 前缀 + 10 分钟窗口猜（`src/host/ownership.ts:12,26-31`），**从未比较台账里的 `sessionKey`**——同一工作区里另一个会话十分钟前起的服务会被标成「本次对话」。
rc.5 给了两条正路：tool 侧 `exec.agent.id` 就是 `SessionId`；client 侧 session 作用域 slot 天然带 `sessionId` 标准 prop。改法：台账命中且 `sessionKey` 匹配才算 `conversation-confirmed`，不匹配降级 `workspace-inferred`，无 session id 的旧调用方保留现启发式。

### A5 · 用右侧栏 tab 取代 `shell.overlay` 抽屉（高 / L，结构性）
`ctx.sidebarRightTabs.register(...)` + `sidebar.right.pane.tab` / `.tab.title` / `sidebar.right.tab.guide.entry`，`ctx.sidebarRight.openTab(kind)` 打开（rc.5 终端插件就是这条路的现成范例）。
一次删掉：`measurePopup()`（P0-2 的根源，也是插件指南明确禁止的「读别的插件 DOM 估位置」）、模块级 open store、抽屉动画与 document 级 Escape、面板里重复的「设置」tab。换来可拖宽/可停靠/按会话记忆/键盘可达。
代价：console 变成 session 作用域（今天 header 入口本来也只在会话里存在）；「设置」页保持全局。

### A4 · 把 `service_list` 渲染成真正的聊天卡片（高 / M）
rc.5 的 `tool.call.toolview`（keyed by 工具名）+ `output.presentationMeta` / `presentCall` / `presentResult`（`dsh-tools/src/schema.ts:492-545`，`dsh-tool-bash` 与 `dsh-tool-fs-search` 是现成范例）。
现在只有一段 `output.render` 纯文本（`src/host/service-tool.ts:99-107`）。改成：`presentationMeta` 带**有界**的结构化摘要，客户端一行一个服务（归属 Tag、端口、URL、受保护标记），行内提供「打开 URL」「停止/重启」（复用面板同一套二次确认 + `PROTECTED_PROCESS` 拒绝）、「打开控制台」。注意 meta 会随会话日志持久化，必须限长；toolview 抛错会让整行空白，需要纯文本兜底。

### A8 · composer 上方常驻状态 pill（中 / S–M）
`conversation.composer.dock`（rc.5 的 `ActivityPill`/`UsagePill` 同款）。只在「本会话有归属服务」时出现，显示 `2 services · :3000, :5173`，点开即用。不新增轮询，复用现有扫描。

### A9/A10 · 小件安全与可达性（中 / S）
- loopback 守卫见 P0-5；
- `ctx.shortcuts.register(...)` 注册「打开服务控制台」命令（可被用户改键，自动出现在快捷键参考里）。

### A12 · `timeoutMs` + 可取消扫描（中 / M）
现在 `execFileSync` 跑 `lsof`/`ps`（`src/host/process-inspector.ts:22-39`），无法响应取消；面板 8s 超时到了命令还在跑。改成 promisified `execFile` + `AbortSignal`，再给 `service_list` 声明 `timeoutMs`（声明即承诺转发 `exec.signal`，必须真做到）。

### A13 · 补齐 rc.5 的 8 种语言（中 / M）
rc.5 内置 `zh, en, ja, es, fr, de, ru, pt`；现在只有 zh/en，其余回落英文。144 个 key × 6 语言，可分批。

---

## 4. 明确不建议做

| 能力 | 原因 |
|---|---|
| `deferLoading: true` | 一期工具里没有先例，providers 行为未验证；`service_list` 很便宜 |
| `tools.register(def, { when })` 门控 | 只读本地扫描在任何会话都安全，加了只有 step 开销 |
| 迁移到 API Gateway / Typert Remote | 认证类型化确实更好，但要生成 invocation descriptor + Remote 类 + client contribution，L 成本换单机单用户场景；P0-5 已覆盖安全价值 |
| `useSessionAccess` / `useRemoteAccess` | 它回答的是「能否调用某个 **Remote** 端点」，本插件没有 Remote 命名空间 |
| 把台账改成 session projection | 更 DSH-native 且 fork/重启友好，但 M–L；A3 已解决用户可见问题 |
| 用 `ctx.jobs` 跑 stop/restart | jobs 属于 agent，结算会往对话里塞通知；UI 触发的重启不是 agent 任务 |
| 直接依赖 `dsh-client-ui-dockkit` | 包自己声明是内部引擎、「任意版本可能变更」；用 `ctx.sidebarRight` |
| 占用 `root` / `main` / `shell.bottom` | 单占位 seat，会遮住内置 UI；`shell.overlay`（或右侧栏）才是正确形状 |
| terminal 在服务目录里开 shell | 公开 API 的 `TerminalCreateRequest` 没有 `cwd`；改用「复制命令/目录」 |

---

## 5. 建议落地顺序

1. **A7 / A7b / A6 / A10**（依赖与类型基线）→ 一次性 typecheck 全绿；这是后面所有改动的前提。
2. **P0-1**（`exec.arguments`）→ 补一条用真实 `ToolExecution` 形状的回归用例，锁住这次漏测。
3. **P0-4 + A9**（`engines.dsh` + 删死文件）→ 让兼容性可声明，发布物变干净。
4. **A2 + A6**（Plugin Manager 元数据、设置页图标）→ 小、独立、立刻可见。
5. **P0-2 + P0-3**（面板定位 + 拖拽排除区）→ 视觉/交互修复。
6. **A1**（`locale:` + `t` seat）→ 删掉最大一块 client 垫片。
7. **P0-5 + A9(loopback)**（安全）。
8. **A3**（会话准确归属）→ 先 tool 侧，UI 侧可等 A5。
9. **A4**（toolview 卡片）、**A5**（右侧栏 tab，连带删 `measurePopup`/全局 store/重复 settings tab）、**A8**（pill）。
10. **A12 / A13** 独立，随时落。

验收：`dsh plugin --profile <p> add ./` 后确认 —— 插件页显示本地化标题/描述/图标；header 入口 + 面板 + 设置页在中英文下文案正确；macOS 桌面上面板不再压住 header 且拖拽区正常；`/dsh-sc/api/services/scan` 在 rc.5 webServer 上正常应答；模型能看到 `service_list` 且 `output.schema` 通过校验；用 `bash` 起一个 dev server 后「本次对话」归属与「重启」按钮**真的出现**（这一条是 P0-1 的关键验收，此前从未真正跑通）。

---

## 6. 验证边界（不夸大）

- rc.5 的 **UI 结论**来自类型与源码契约，不是截图/真机渲染：本会话没有浏览器控制权，面板、pill、toolview 的视觉与键盘流程仍需在 rc.5 Web GUI 里实测。
- 5 个不随包发布的客户端包（`dsh-client-ui-slots`/`-primitives`/`-store`/`-dockkit`/`dsh-client-web`）取自 npm `next` dist-tag 的 `0.2.2-rc.5` tarball；rc.5 的模块表种子取自安装版 desktop 的 `dsh-web-frontend` bundle（11 项，与插件 9 项对比后确认只差 `zod`、`@tanstack/react-virtual`）。
- `typecheck`/`build`/`test` 是在 `/tmp` 副本上跑的真实结果（真实仓库未被改动；`git status` 干净）。

---

## 7. 实施状态（0.8.0）

按 §5 的建议顺序落地，`typecheck` 0 错 / `build` 0 错 / `test` **50/50**（rc.5 依赖 + Node 24.22.3）：

| 阶段 | 项 | 状态 | 落地位置 |
|---|---|---|---|
| 1 | A7 依赖与类型基线（rc.5 + cordis 4.1.0 + `@types/node` 24 + CI Node 24） | ✅ | `package.json`、`pnpm-lock.yaml`、`.github/workflows/publish.yml` |
| 1 | A7b `@deepseek-ai/dsh-tools` peer 化 | ✅ | `package.json` `peerDependencies` |
| 1 | A6 `cordis` → `@deepseek-ai/cordis` 模块身份 | ✅ | `src/index.ts` |
| 1 | A10 `PLATFORM_MODULES` 补 `zod` / `@tanstack/react-virtual` | ✅ | `tsdown.config.ts` |
| 2 | P0-1 `exec.arguments`（+ 真实 `ToolExecution` 形状与端到端回归） | ✅ | `src/host/ledger.ts`、`test/host-more.test.mjs` |
| 3 | P0-4 `engines.dsh` 入 `package.json` | ✅ | `package.json` |
| 3 | A9 删除 `dsh.plugin.json` / `manifest.json` / `dynamic/` / `dsh.plugin` | ✅ | 仓库根；README、release-checklist 同步 |
| 4 | A2 Plugin Manager 元数据（`locale/*.json` meta、`icon.svg`、exports/files） | ✅ | `locale/`、`icon.svg`、`package.json` |
| 4 | A6 `settings.section.icon` | ✅ | `src/client/index.tsx`、`ServiceConsole.tsx` |
| 5 | P0-2 面板定位（量真实盒子）+ P0-3 `data-window-drag-exclude` | ✅ | `src/client/ServiceConsole.tsx` |
| 6 | A1 slot `locale:` + 合成 `t` seat（删 `bindLocale`/`tr`/`setLangTick`/订阅） | ✅ | `src/client/index.tsx`、`ServiceConsole.tsx`、`i18n.ts` |
| 7 | P0-5 变更路由 loopback 守卫（`FORBIDDEN_REMOTE`） | ✅ | `src/index.ts`、`dictionaries.ts`、`test/hot-reload.test.mjs` |
| 8 | A3 会话准确归属（`sessionKey` 收窄 + `exec.agent.id` + 面板 `sessionId`） | ✅ | `ownership.ts`、`service-registry.ts`、`service-tool.ts`、`index.ts`、客户端 |
| 9 | A4 `service_list` 呈现层（`presentCall`/`presentResult`/`presentationMeta`） | ✅（宿主半） | `src/host/service-tool.ts` |
| 9 | A4 客户端 `tool.call.toolview` 自定义卡片 | ⏳ 待做（需真实 GUI 验证） | — |
| 9 | A5 右侧栏 tab 迁移 | ⏳ 待做（结构性重写，需视觉验收） | — |
| 9 | A8 composer dock 常驻 pill | ⏳ 待做 | — |
| 10 | A12 可取消扫描 + `timeoutMs` | ⏳ 待做 | — |
| 10 | A13 8 语言词典 | ⏳ 待做 | — |

未做项统一原因：它们改变可见 UI/交互或需要真机运行时验证，而本次会话没有浏览器控制权——按「先落地可类型化、可单测验证的部分」处理，其余留作下一轮（每项在 §3 都有完整实现要点）。


---

## 8. 截至 0.11.0 的实施状态（后续更新）

第 7 节写于 0.8.0 发布时，以下条目随后已落地，予以更新：

| 项 | 状态 | 版本 |
|---|---|---|
| A5 右侧栏 tab 迁移 | ✅ 已完成 | 0.9.0 |
| A8 composer 常驻 pill | ✅ 已完成 | 0.9.0 |
| A12 可取消扫描 + `timeoutMs` | ✅ 已完成（另加 3 条机器可读命令 + 缓存） | 0.10.0 |
| A13 8 语言词典 | ✅ 已完成 | 0.11.0 |
| A4 客户端 `tool.call.toolview` 卡片 | ✅ 已完成（宿主呈现层 + 纯投影 + 回退） | 0.9.0 |
| A10 快捷键命令 | ✅ 已完成（默认 `⌘⇧S` / `Ctrl+Shift+S`，头部常驻入口随之移除） | 0.12.0 |
| A2/A6/P0 全部 | ✅ 已完成 | 0.8.0 |
