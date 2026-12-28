# Changelog

## 0.16.9 (2026-12-28)

**适配 DSH 0.4.0-rc.1（适配最新 RC）。** 版本 0.16.8 → 0.16.9；`engines.dsh` `^0.3.0-rc.1` → `^0.4.0-rc.1`；`@deepseek-ai/cordis` dev/peer `~4.2.0` → `~4.3.0`；14 个 `@deepseek-ai/dsh-*` devDependencies 与精确 peer `@deepseek-ai/dsh-tools` 升到 `0.4.0-rc.1`（保留原 `^` / 精确风格）；`@deepseek-ai/schemastery` 随 0.4 基线 `~3.20.0` → `~3.21.0`；`pnpm-lock.yaml` 重算。历史遗留的 `package-lock.json` 未修改。

### 0.4 破坏面与迁移

- **Timer 服务键迁到 `std:timer`**（`v0.4.0-alpha.2/cordis-std-timer`）：Host `src/index.ts` 的 `inject` `['timer', 'webServer']` → `['std:timer', 'webServer']`，改为 `ctx.get('std:timer')` 读取（缺失时明确抛错，不再读取已移除的 `ctx.timer`）；客户端 `src/client/index.tsx` 优先 `ctx.get('std:timer')`、保留旧 `timer` 键回退，并在两者皆无时使用浏览器全局定时器兜底。
- **Workspace 不再带 `path`**（`v0.4.0-alpha.1/workspace-environment`）：新增 `src/host/workspaces.ts`，按 `ctx.workspaceRegistry.environments.mainDirectory(workspace.defaultEnvironmentId)` 生成内部 `{ id, path, title }` 快照（`mainDirectory` 保持 `this` 绑定）。单个工作区环境缺失/解析失败只跳过该工作区，注册表/环境存储缺失或 `list()` 异常安全降级为空；`workspace-inferred` 归属与证据文案保持可用。`src/index.ts` 每次扫描读取注册表，允许其晚于本插件就绪。
- **关联服务键 `:` 化**（`v0.4.0-alpha.1/cordis-associate-colon`）：全仓检索无 `remote.<namespace>` / `connection.authentication` / `uiSession.*` 键；插件不使用 Remote / Typert / 关联子服务，无需迁移。
- **客户端命令与输入触发组合**（`v0.4.0-alpha.2/client-commands`、`v0.4.0-alpha.2/input-trigger`）：插件不挂载 `ui-commands` / `ui-input-trigger`、不调用 `ctx.commandUi` / `inputTriggers`，`cordis.patch.yml` 仍只插入自身一行；标准 Web 组合（`@deepseek-ai/dsh-web-app@0.4.0-rc.1` 的 `cordis.patch.yml`）已按 `input-trigger → ui-input-trigger → client-commands → ui-commands` 排列，**未新建组合**。`dsh.client.inject` 的 11 个 owner 包均在 0.4 标准 Web 组合中。
- **其他 0.4 破坏面审计**：
  - `ctx.on()` / `ctx.once()` 布尔 `prepend`（`cordis-event-options`）：唯一的 `ctx.on('tools/result', …)` 为两参监听，无布尔第三参；无 `ctx.once`。
  - `JobRegistry.detach()` / `'detached'` 事件（`job-registry-detach`）：未依赖 `@deepseek-ai/dsh-jobs`，`lifecycle.ts` 的 `detached` 是 Node `spawn` 选项，与 jobs 无关。
  - `workspace.rename` / `workspace/follow` / `IWorkspaces` / 目录选择器（`workspace-identity-by-id`、`workspace-client-environments`）：未使用；Host 只读 `workspaceRegistry.list()` 与 `environments.mainDirectory`。
  - `workspace/session-stop` 多会话请求（`workspace-session-stop-session-ids`）：未监听。
  - 其余 `v0.4.0-alpha.1` / `alpha.2` / `alpha.3` 指南（`agentCarrier`、`ctx.agentLoop.create`、forge 子服务、workspaceFiles/officeKit、PTC executionMode、session search、subagent fork、auxiliary model、LLM 类型映射声明、`transcript-width-variables` 等）均不适用：插件未使用这些面；`--dsh-composer-*` 仅用于 composer 停靠区（引导明确不受正文宽度变量影响）；`tools/result`、`tool/ptc-dispatch*`、`sessionProjections` 与 `sessions` 在 0.4 仍在，`register` 仍返回 `Promise<ProjectionHandle>`。

### 测试

- 新增 `test/workspaces.test.mjs`（4 例）：0.4 工作区快照映射并与 `classifyOwnership` 联动（验证 `mainDirectory` 的 `this` 绑定）、单环境失败隔离、异常注册表/旧 `path` shape 安全降级，以及**真实 `lsof` + 临时 HTTP 服务**的 Host 扫描路由集成测试（断言进程被标为 `workspace-inferred`，且按 `defaultEnvironmentId` 调用 `mainDirectory`）。
- 扩展 `test/hot-reload.test.mjs`（+2 例）：断言 Host `inject` 含 `std:timer` 且不含 `timer`、apply 只经 `ctx.get('std:timer')` 读取；并用真实 `@deepseek-ai/cordis@4.3.0` 验证「仅旧 `timer` 键 → 插件保持 PENDING、不注册路由；提供 `std:timer` → 注册 6 条路由，dispose 后注销」。
- 更新 `test/client-slots.test.mjs`：timer 用例覆盖 0.4 `std:timer` 优先（旧 `timer` 键即使抛错也不读取）、仅旧 `timer` 时回退、两者皆无时仍完成全部注册；fake ctx 不再暴露 `ctx.timer`。
- 新增 `test/release-baseline.test.mjs`（4 例）：锁定 0.16.9 / `engines.dsh` / cordis / dsh-* / schemastery 基线、CHANGELOG 顶部、README / README.zh / 兼容矩阵同步，以及 `cordis.patch.yml` 不接管 `client-commands` / `input-trigger` 组合。
- 更新 Host 测试假 ctx（`test/hot-reload.test.mjs`、`test/api-hardening.test.mjs`）提供 `std:timer`。

### 验证

- `pnpm install --registry=https://registry.npmmirror.com`：通过；实际安装 `@deepseek-ai/cordis@4.3.0`、`@deepseek-ai/dsh-*@0.4.0-rc.1`、`@deepseek-ai/schemastery@3.21.0`，`pnpm-lock.yaml` 已更新。
- `pnpm typecheck`：0 错。
- `pnpm test`：**224/224**（214 → 224，新增 10 例；含真实 `lsof` 集成用例）。
- `pnpm build`：0 错；`lib/` 已重建（新增 `lib/host/workspaces.js`，Host 入口与客户端 bundle 随之更新）。
- `git diff --check`：无输出；`git status --short` 仅含预期文件。
- **验证边界**：已在隔离的 DSH 0.4.0-rc.1 测试 profile 中完成插件装载验证（`listBundles`/`listPlugins` 显示 `enabled` + `fiberPhase: active`）；未运行 `smoke:gui`、完整浏览器点击回归，也未在真实 0.4 工作区存储上运行（工作区注册表集成使用 0.4 形状桩 + 真实 `lsof`）。

## 0.16.8 (2026-12-25)

**恢复设置页底部的 Star 引导（纯前端外链）。** 0.15.0 重建设置页时移除了 Star 区块，本次把 0.3.2 引入的「给一颗 Star」引导恢复到 `ServiceConsoleSettings` 底部（`settings.note` 之后）：一行本地化 `star.ask` 提示 + 一个普通 `<a>` CTA（`star.cta`），指向本仓库 GitHub 主页，`target="_blank"`、`rel="noreferrer"`。复用既有的 8 语言 `star.ask` / `star.cta` 词典，**不改任何文案**；不新增依赖，不改 `@deepseek-ai/*` 版本，不改 Host 路由、工具 schema 或配置字段；README / README.zh 顶部既有 Star CTA 保持原样。

### UI

- 设置页底部新增 Star 块（`starSection` / `starRow` / `starInfo` / `starLabel` / `starLink`），带 `data-dsh-sc="star"` 稳定测试钩子。沿用设置页卡片的边框 / 背景 / 字号 token；链接蓝复用 `.console` 同一套 `--dsh-sc-link` 自适应混色（`business-primary` 70% + `label-primary` 30%，浅色白底 ≥6:1、深色更亮），不使用 `business-primary` 原色（12px 浅色白底仅 4.23:1，不过 AA）。
- 窄宽度可换行：`.starRow` 允许 `flex-wrap`，提示与长文案 `overflow-wrap: anywhere`，链接不设 `white-space: nowrap`，不横向溢出。
- 链接有 `:focus-visible` 2px 可见轮廓（`outline-offset: 2px`）；纯外链，无 `onClick` / 网络请求 / 文件写入 / 插件 Remote。

### 测试

- 新增 `test/star-cta.test.mjs`（8 例）：用真实 `lib/client.js` factory + 捕获 `settings.section` 注册 + 仓库已有 `react-dom/server` 渲染「配置已加载」的设置页，断言 Star 块位于 `settings.note` 之后与页面末尾、CTA 的 `href` / `target="_blank"` / `rel="noreferrer"` 与无内联事件、8 语言分别渲染本地化 `star.ask` / `star.cta` 且不回显键名、既有 8 语言文案不漂移、源码无网络副作用、CSS 走设计 token / 可换行 / 有 `:focus-visible`、构建产物内联同一套样式与链接。

### 验证

- `pnpm run build`：0 错，`lib/client.js` 重建（tracked 产物与源码一致）。
- `pnpm run typecheck`：0 错。
- `pnpm test`：**214/214**（206 → 214，新增 8 例）。
- 版本号 0.16.7 → **0.16.8**（`package.json`）。

## 0.16.7 (2026-12-25)

**适配 DSH 0.3.0-rc.5（适配最新 RC）。** 14 个 `@deepseek-ai/dsh-*` 平台 devDependencies 由 `^0.3.0-rc.4` 升到 `^0.3.0-rc.5`，精确 peer `@deepseek-ai/dsh-tools` 同步为 `0.3.0-rc.5`；`@deepseek-ai/cordis` 在 package.json 中保持不变（dev/peer 均 `~4.2.0`），因 rc.5 各包统一要求 peer `~4.2.1`，lock 将已安装版本由 4.2.0 解析到 4.2.1（两版代码与类型完全相同，仅 peer 范围变化；`~4.2.0` 同时兼容 rc.1 的 4.2.0 与 rc.5 的 4.2.1）。`engines.dsh` 保持 `^0.3.0-rc.1` 不变，经 semver 核对接受 `0.3.0-rc.5`。

**rc.4→rc.5 变更面核对（实际发布包对比）：** 14 个直接平台依赖中只有 `dsh-client-ui-tool` 有运行时改动——终端卡片适配 pwsh 省略 `description` 及 `[still running after …; moved to background job …]` 后台状态标记（对应官方发布说明的 pwsh 参数兼容与后台状态显示），`dsh-client-ui-settings-general` 仅内嵌版本号变化；其余包仅版本号/依赖版本变化。插件使用的 slot 注册（右侧栏 tab、设置页、`tool.call.toolview`、`conversation.input.dock`）、`ToolCallViewProps`、`sidebarRight`/`sidebarRightTabs`、`shortcuts.register`、`webServer.register`、`tools/result`、`sessionProjections.register`、`defineTool`/`ctx.tools.register` 均无接口变化；未使用 Typert Remote / API Gateway 面，无需改 `src/`。

**验证（Node 24.22.3、pnpm 11.28.5，实际安装 rc.5）：** 清空 `node_modules` 后 `pnpm install --frozen-lockfile` 通过（`node_modules` 与 lock 中无 rc.4 残留）；`build` 0 错，`lib/client.js` 重建（对比 HEAD：仅 132 条 CSS Module 类名映射键顺序变化，条目集合与非映射内容逐字节一致，无语义差异）；`typecheck` 0 错；`pnpm test` **206/206**；`pnpm peers check` 无问题。未在 rc.5 真机运行 `smoke:gui`（本机桌面/CLI 仍为 rc.3，本轮不改/不重启 DSH）。

## 0.16.6 (2026-12-22)

**适配 DSH 0.3.0-rc.4（适配最新 RC）。** 平台 devDependencies 升到 DSH 0.3.0-rc.4；测试与类型检查通过。

## 0.16.5 (2026-12-22)

**UI 规范统一：** 面板加可见标题（原先只有 sr-only h2）；刷新失败时在错误框里注明「显示的是上一份结果」（8 语言字典同步 `status.staleHint`）。

## 0.16.4 (2026-12-22)

**0.16.4 = UI 规范统一（无功能变更）。** UI 统一：刷新失败时保留上一份快照，不再清空面板。

## 0.16.3 (2026-12-18)

**0.16.3 = 客户端 CSS 注入热更新修复（无功能变更）。** 同级插件热更新后旧 `<style data-plugin-css>` 标签仍在文档里，而 `tsdown.config.ts` 的 `dsh-css-modules-inline` 只在 `document.querySelector('style[data-plugin-css=...]') === null` 时创建并写入——新 bundle 判定「已存在」直接跳过注入，CSS 改动要整页刷新才生效。类名 `[hash]_[local]` 由文件名派生且稳定，因此现象是「旧样式滞留」而非丢样式。

### 修复

- `tsdown.config.ts` 的 `dsh-css-modules-inline` 生成代码改为：`document.querySelector` 命中已有 `<style data-plugin-css=...>` 时，仅当 `textContent !== css` 才原地替换 `textContent`（保留原节点、`data-plugin` / `data-plugin-css` / tagId）；不存在时才创建并 `appendChild` 到 `document.head`；`document === undefined` 时仍安全跳过。
- `lib/` 重建：`lib/client.js` 中两个 CSS 模块（`service-console.module.css` / `service-list-card.module.css`）的注入片段均切换为新语义，不再以 `querySelector(...) === null` 包裹 `textContent` 写入。

### 回归测试

- 新增 `test/css-hot-reload.test.mjs`（9 例，先红后绿）：
  - 直接调用 `dsh-css-modules-inline` 的 `load()` 并执行返回代码：预置旧 `<style>` 时断言原地替换、`textContent` 等于本次构建 CSS、标签唯一、dataset/tagId 保留、仅写一次；内容相同时不重写；无标签时创建并 append；`document` 缺失不抛错。
  - 静态断言：`lib/client.js` 不再以 `querySelector(...) === null` 包裹 `textContent` 写入，且两个 CSS 模块各有一处内容差异判断。
  - 在带旧 `<style>` 的假 document 里执行真实 `lib/client.js` factory：两个旧标签均被原地更新、标签唯一、dataset 保留；再次热更新（内容未变）不重复写、不新增标签。
  - 修复前红：**9 例中 5 通过 / 4 失败**（2 个旧标签替换用例 + 静态断言 + 真实产物用例）；修复并重建后 9/9 通过。

### 验证

- `npm run typecheck`：0 错。
- `npm run build`：0 错，`lib/`（含 `lib/client.js`）已重建。
- `npm test`：**206/206**（197 → 206，新增 9 例）。
- `npm run smoke:gui`：**17/17** 通过（真实 DSH + 隔离 home + 真实浏览器；插件激活、扫描、面板对比度/语义、dock 停止等，无 console error）。
- 版本号 0.16.2 → **0.16.3**（`package.json` / `package-lock.json`）。

## 0.16.2 (2026-12-18)

**0.16.2 = 安全纵深收尾（M2/M3/M4/L8/L9/L11/M12）+ 对比度与面板语义 AA 收口。** 不新增功能面：把安全审计「上线前必须修」里本仓的 4 项（M2/M3/M4/L11）与纵深项（L8/L9）落到实现与测试，并把 M12 的平台依赖写成残余；同时修复 11px 信息文本/结果字形/链接在浅色主题的对比度、tabpanel 的 `aria-controls` 对齐与面板 `h2` 标题。

### 安全纵深

- **M2 · 发信号前复核身份与进程组**：`lsof` 扫描新增 `u` 字段（uid），`ps` 身份行解析 `pid/pgid/uid/user/lstart/command`；`stopService` 在 SIGTERM 前、以及 forceKill 的 SIGKILL 前重新 `ps`，要求 `pid + lstart + uid` 与快照一致、脱敏命令摘要一致，且目标属于当前用户（`hostUid`）。新错误码 `PID_REUSED` / `NOT_OWNER` / `TARGET_UNVERIFIED` / `PROTECTED_GROUP` / `PROTECTION_UNKNOWN`；8 语言均有本地化文案。目标为进程组时枚举全组：任一成员为受保护进程（宿主 PID、DSH Web 端口对应服务、root/其他用户、快照受保护 PID、系统关键进程/二进制/目录、组过大或不可枚举）即**拒绝整组操作**，绝不降级为只杀目标 PID。其他用户进程在快照保护分类层即标为 `protected`（`ProtectionGuard.hostUid`）。
- **M3 · 重启只重放当前会话的安全 argv**：新增 `src/host/argv.ts`（严格简单命令解析，拒绝 `;`/`&&`/`|`/重定向/变量展开/环境赋值前缀/shell 包装器）；内存台账与 projection 只对「无 shell 语法且脱敏无改动」的命令记录 `argv`，含凭据命令不记录（也拒绝重启）；`restartService` 要求服务端确认的当前会话、目录边界（`path.relative`，`/ws` 不再命中 `/ws-other`）、10 分钟窗口、运行中命令摘要 === 台账命令摘要、`argv` 与记录命令严格一致。随后先 `stopService`（含 M2 复核），再 `spawn(argv[0], argv.slice(1), { cwd, detached })`，绝不 `/bin/sh -c`。命令不一致 → `RESTART_MISMATCH`；缺 argv / 他会话 / 无会话 / 被篡改 checkpoint → `RESTART_UNSAFE`；启动失败 → `START_FAILED`。确认条展示完整（已脱敏、上限 400 字）命令，并进入 live 区与 `aria-label`。
- **M4 · 脱敏规则补齐 + 投影不落原文**：覆盖空白分隔 flag（`--token abc`、`-p pass`）、引号多词值、环境式赋值（`AWS_SECRET_ACCESS_KEY`、`*_TOKEN`/`*_SECRET`/`*_KEY` 等）、头字段（`X-Api-Key`/`Authorization`/`Cookie`）、非 JWT `Bearer`/`Basic`、任意 scheme 的 `scheme://user:pass@`、URL query 凭据（`token`/`sig`/`X-Amz-Signature`…）与 JSON 凭据字段。`redactSummary` 在脱敏失败或非字符串时返回 `[redacted]`，绝不回退原文；内存台账与 projection 状态只写脱敏命令，旧 checkpoint 读取时再脱敏一次且不继承 argv；`tools/result` 观察忽略 `isError` 调用。`service_list` 不再回传命令/cwd/证据原文：`evidence` 改为固定归属/保护标签，`query` 不再匹配命令或路径。
- **L11 · 路由显式认证 + 回环 fail-closed**：全部 6 条 `/dsh-sc/api/*` 路由显式 `auth: 'required'`；非 owner principal 在插件内也 403；`isLoopbackCaller('')`/缺失地址改为 `false`（同进程直调应走内部函数）；README / README.zh 重写信任模型：**平台认证 + 同 Host/Origin 栅栏（第一层）+ 本机回环（第二层）**。
- **L8/L9 · 输入 / 资源 / 持久化边界**：请求体上限 64 KiB（超限 413 + `connection: close`）；扫描 / 变更 / 配置 / 读接口分别令牌桶限流（429 `RATE_LIMITED`，8 语言文案）；扫描缓存键只由服务端 `sessions.get(id)` 确认的规范会话 id 或固定 `machine` 构成，缓存键 LRU 有界；`observedSessions` 改有界 LRU（32）；配置写改同目录临时文件 + `rename`，权限 `0600`。
- **M12 · 会话绑定评估（残余）**：DSH exact 路由只提供 `PeerScope`（owner principal + 连接 id），不暴露请求方会话。插件把 wire `sessionId` 校验为服务端已知会话（未知/非法退化为无会话、不制造缓存键），并用于归属收窄、缓存键与重启的会话内台账校验；但无法证明调用方拥有该会话。绑定需平台在 `PeerScope` 或路由守卫暴露请求级会话身份；当前在 owner-only 前提下记录为残余（README / 兼容矩阵 / 收尾报告）。

### AA 对比度与面板语义（final-ux / a11y 成本低项）

- **11px 文本与链接**：`business-primary`（浅色 `#4176e6` 白底 4.23:1）用于 11px 链接/端口 hover 时，改为与 `label-primary` 自适应混合（浅色 6.3:1、深色 8.5:1）；`.portArrow` 去掉 `0.55` 透明度；告警图标改 `warn-primary` + `label-primary` 混合（浅色底 ≥3:1）；归属圆点成功/未知色同样自适应混合（浅色 4.7:1 / 深色 10:1）；`.resultMark` 从 10px 绿色字形改为「状态色 tint 圆徽 + `label-primary` 字形」（不再用 2.28:1 的浅绿小字）；`.notice` / `.confirm` / `.svcBlocked` 统一走 `warn-tertiary` 实底，`.port:hover` 走 `business-tertiary`。
- **A1 tabpanel 语义对齐**：可见滚动区 id 改为平台 SegmentedControl 当前 tab 的 `aria-controls` 目标（`${id}-${scope}-panel`），`aria-labelledby` 指向活动 tab id；删除另外两个空 `hidden` tabpanel；焦点回退（结果 / 取消 / 行消失）统一落到该面板。
- **A2 标题层级**：面板新增视觉隐藏 `h2`（本地化 `panel.title`）。
- **文档 / 配图**：README 配图更新为 0.16.2 面板与确认条（含完整命令），`docs/awesome-submission.yml` 同步；README 测试表与中文 README 对齐；ROADMAP 基线、兼容矩阵与 user-guide/troubleshooting 同步。
- **README：加入真实运行面板截图** — README/README.zh 新增「真实运行面板 / Live panel」一节，引用 DSH `0.3.0-rc.3` 隔离 profile 的 0.16.2 中文界面实拍（`assets/service-console-panel-0.16.2.png`，1280×800 深色整页，左下角标注插件名/版本）；原有 0.16.2 预览图保留并改标为「历史截图（旧版）」。

### 验证

- `typecheck` 0 错、`build` 0 错、单测 **197/197**（147 → 197，新增 50 例：`redaction.test.mjs` 9、`lifecycle-hardening.test.mjs` 21、`api-hardening.test.mjs` 8、`limits.test.mjs` 5、`process-inspector.test.mjs` +2、`ledger-projection.test.mjs` +2、`integration.test.mjs` +2、`i18n-dictionaries.test.mjs` +1；旧用例按新语义收紧而非删除；另修掉 `fingerprint` 用例跨秒边界的既有偶发失败——固定 fixture 的 `startedAt`）。
- `npm run smoke:gui` **17/17**：真实 DSH + 隔离 home + 真实浏览器；新增「aria-controls/labelledby 对齐 + h2」「真实计算色值文本对比度 AA（浅色主题）」「确认条完整命令 + 取消后焦点归还」「确认条文本对比度 AA」四项门禁，另保留真实扫描/分页/fail-closed/dock 停止等；无 console error。
- 真实进程集成用例：独立进程组临时服务经 M2 复核后按组停止；快照 lstart 与真实进程不一致时 `PID_REUSED` 且不发送任何信号（只碰测试自建进程）。
- 版本号 0.16.1 → **0.16.2**。

## 0.16.1 (2026-12-17)

**0.16.1 = 客户端 slot 注册的崩溃安全加固 + `timer` 可选化（无功能变更）。** 五仓 slot 审计发现本仓 6 处 slot 注册省略 priority、重复 apply 静默，且 `slots.inject` 的「owner 声明晚到」失败路径会把异常送进平台的 `queueMicrotask(() => { throw })` 裸抛——任何插件 try/catch 都接不住，等于 web boot 级崩溃。本版把 6 处注册统一收口到 `registerSlot`，并把 `timer` 从静态 inject 降级为可选依赖，保证任意组合下面板/dock 都能激活并工作。

### 崩溃安全

- 新增 `src/client/register-slot.ts`：每处注册 = **显式 priority** + cell 占用预检（自己已挂 → 幂等跳过并 `console.warn`；他人占用 → `console.error` 点名后跳过）+ 注册回调内层 try/catch（异常绝不冒进 `queueMicrotask`）+ `ctx.effect` 生命周期。单点注册失败只影响该点，其余注册继续。
- 6 处注册（`sidebar.right.pane.tab` / `.title`、`settings.section` / `.icon`、`tool.call.toolview`、`conversation.input.dock`）统一显式 `priority: 0` 并自报 `registrant`。依据：这 6 个 cell 都是平台**未占用**的新 cell（tab key = 插件包名；settings / dock id = `dsh-service-console`；toolview key = host 工具 wire 名 `service_list`），0 是「同层追加」而非替换；`-1` 是抢占平台已有 cell 的语义，不滥用。
- 重复 apply（dshmarket 双装载 / 组合重复行）不再依赖 catch 吞错：同 cell 同 priority 已由本插件注册 → warn + 跳过；他人占用 → error + 跳过。dispose 后重新 apply 可正常重装。
- `dsh.client.inject` 补两个 slot owner 包：`@deepseek-ai/dsh-client-ui-tool`（`tool.call.toolview` 的 owner）与 `@deepseek-ai/dsh-client-ui-settings-general`（`settings.section` / `.icon` 的 factory owner）。owner 模块先到，注册走同步路径，冲突会出现在本插件日志里而不是平台延迟路径。
- 核对 `tool.call.toolview` key：`service_list` 与平台 70 个已占工具名无交集，且与 host 工具 wire 名严格一致（有契约测试锁定）；`settings.section` 与 `.icon` 的 id 都是 `dsh-service-console`，与平台 5 个 section id 不相交。本仓未注册 `conversation.session.header.utilities` / `conversation.composer.dock`。

### timer 可选化

- 插件静态 `inject` 移除 `timer`：静态依赖会让**没有 timer provider** 的组合把整个插件永远卡在 PENDING（面板 / 设置页 / dock 静默消失，且无报错）。改为 apply 内可选 `ctx.get('timer')`，拿不到就退回浏览器 `globalThis.setTimeout/clearTimeout/setInterval/clearInterval` 的本地实现（语义一致：返回取消函数）。
- `bindTimer` 类型放宽为可空；面板的扫描预算 / 自动轮询与会话 dock 的后台服务轮询统一走 `src/client/client-timer.ts` 的 `schedulePanelTimeout` / `scheduleDockInterval`，两条路径都能被假 timer 断言调度参数与清理。

### 验证

- `typecheck` 0 错、`build` 0 错、单测 **147/147**（132 → 147，新增 13 例 slot 崩溃安全 + 2 例 timer 调度）。slot 用例以**平台真 `SlotCore`** 为账本、按 ui-renderer `inject` 语义逐行复刻替身，覆盖顺序置换（先 apply 后声明 / 先声明后 apply / 逆序逐个声明）、重复 apply + dispose、单点失败隔离、声明晚到 + 注册抛错不产生不可捕获 microtask、owner 包注入与 key/id 契约；先红后绿：旧实现下 12 例中 11 例失败（含 1 次 `uncaughtException`）。
- `npm run smoke:gui` **13/13**：真实 DSH + 隔离 home + 真实浏览器，覆盖激活、扫描、分页、title i18n、toggle/close、快捷键、dock 停止链路，无 console error；临时 profile 安装的是含本修复的 0.16.1 产物。
- 版本号 0.16.0 → **0.16.1**。

## 0.16.0 (2026-12-17)

**0.16.0 = 展示元数据统一 + 大列表分页 + 三处体验打磨。** 图标并入五枚插件统一家族（墨色 `#7C8698` + 品牌蓝 + 状态绿），8 个 locale 的 `meta.description` 按统一声线重写（做什么 / 在哪找 / 数据与平台边界）；产品面补上 M7 的「超大列表」残余项：控制台按分组分页渲染，繁忙机器不再一次把几百行塞进 DOM。功能面不变（发现、归属、停止 / 重启与安全语义全部保留）。

### 展示元数据

- `icon.svg` 按统一家族重绘：`36×36`、圆头圆角 `2px`、墨色 `#7C8698`、`>` 提示符用品牌蓝 `#247BBF`、右下角在线状态绿 `#3FBF7F`；保留「显示器 + 终端提示符 + 状态点」母题，去掉旧稿的深色描边与独立画风。
- 8 个 `locale/*.json` 的 `meta.title` 保持已发布值；`meta.description` 统一重写：列出监听端口与归属、右侧栏 `Service Console` /「服务控制台」标签页入口、大列表分页与扫描失败修复建议、只读本机数据 / 受保护进程只读 / macOS 与 Linux 边界。中文 103 字、英文 258 字符，落在规范区间；8 语言逐条对齐，避免某语言落后于新能力。
- `docs/DETAIL.md` / `DETAIL.zh.md` 的图片改为同目录 `preview.svg`；`preview.svg` 内缩，保证重要内容距边 ≥32。`exports`（`./icon`、`./locale/*.json`）与 `files`（`locale` / `icon.svg` / `docs`）复核无缺口。
- 元数据单测锁定：标题不漂移、描述长度与边界、detail 单图 + 语言指向、icon / preview 的可解析性与禁用元素。

### 大列表分页（M7 残余）

- 控制台每组首屏只渲染 40 行；组头计数仍是真实总数，分组底部「还有 N 项…」按需加载下一页。范围切换 / 搜索变化回到首屏。
- 为什么这样做：一台繁忙机器可能有几百个监听端口，旧实现把整份快照一次渲染成 DOM，面板打开与滚动都会变慢；分页不引入新依赖，且比虚拟滚动更能保证可变行高（展开检查器、确认条、错误块）与键盘焦点稳定。纯函数 `pageGroups` / `nextGroupLimit` 有单测。

### 体验打磨

- **扫描失败给出下一步**：错误块新增按错误码区分的处理提示（超时 → 调大扫描预算；失败 → 在终端跑 `lsof` 看真实报错；无权限 → 换有权限的用户或只读查看），8 语言齐全。
- **检查器显示全部监听端点**：展开详情新增「端口」区块，列出全部监听端口（不再只有行内前 3 枚 + `+N`），回环监听可直接打开；按端口去重并优先保留可打开地址。
- **页面隐藏时暂停自动轮询**：最小化 / 切到其他窗口不再每 5 秒打一次本机 `lsof`，回到前台立即补扫一次；与「后台服务」dock 的可见性策略一致。

### 验证

- `typecheck` 0 错、`build` 0 错、单测 **117/117**（新增 13 例：分页 / 提示 / 端点 / 轮询边界 + 元数据规范与 8 语言同步校验）。
- `npm run smoke:gui` **12/12**：新增「300 条服务首屏 40 行 → 加载更多 80 行」真实浏览器断言；隔离 profile 的默认插件 `cua-macos` 在本机安装包里缺少签名 helper（与插件无关的环境告警）已单独识别，不计入门禁。
- `npm pack --dry-run` 复核：tarball 含 `icon.svg`、`docs/DETAIL*.md`、`docs/preview.svg`、8 个 `locale/*.json` 与 `lib/`。
- 版本号 0.15.0 → **0.16.0**。

## 0.15.0 (2026-12-15)

**0.15.0 = 控制台重做：从「一行一张卡片」到工具型端口面板。** 功能面不变（发现、归属、停止 / 重启与安全语义全部保留），重做的是信息架构与视觉：先按归属分组，再把每个服务压成两行，端口成为可点击的主入口；系统进程收进默认折叠的「受保护」组，不再淹没用户自己的开发服务。

### 面板

- 列表按五级归属分组：本次对话 → 工作区 → 本机其他 → 未知 → 受保护。分组头带计数、归属色点与可折叠箭头；`受保护` 默认折叠，但计数始终可见。搜索时自动展开全部匹配分组。
- 每个服务两行：第一行是可读名称、可点击的端口胶囊（`localhost:<port>`）与行尾动作（打开 / 停止 / 重启 / 详情）；第二行是 `pid` 与压缩后的工作目录（`~` 代替主目录）。受保护进程用锁图标而不是逐行「受保护」标签表达只读。
- 详情检查器改为定义列表：命令（一键复制）、工作目录、PID / PGID / PPID、启动时间、服务 ID、归属证据。移除了 `SERVICE RECORD` 式的装饰性大写英文。
- 状态区统一为一行：扫描时间、当前条数、扫描中细进度条；扫描失败 / 超时是带「重试」的错误块；空列表区分「没有服务」「当前范围没有服务」「搜索无匹配」三种下一步。
- 设置页改为分组卡片（通用 / 高级），行间发丝线分隔，控件右对齐；移除了设置页里的 Star 推广区块。
- 会话「后台服务」dock 同步收敛：数量徽标、端口入口、行间发丝线、更小的操作控件；聊天卡片中的受保护徽标由红色告警改为中性描边。

### 功能与修复

- **服务名可读化**：新增 `displayNameOf()`，从可执行路径 / `.app` 包推导展示名（`postgres`、`rapportd`、`DeepSeek Harness`），完整命令仍保留在 `commandSummary` 与详情里。Windows 引号路径也覆盖。
- **修复 Homebrew 服务被误判为受保护**：`SYSTEM_CWD_RE` 的 `/usr/` 分支排除了 `/usr/local/`，`/usr/local/var/postgresql@16` 这类 cwd 不再命中「系统目录」。`/usr/bin`、`/System`、`/Library` 等仍受保护。
- **归属分组替代「受保护永远置顶」**：受保护目标仍在每个范围可见（折叠分组），但工作区视图不再被系统进程占满；`本机其他` / `未知` 只在「本机」范围出现。
- 宿主排序从「只把本次对话排前面」改为「归属档位 → 名称（数字感知）→ pid」；客户端组内使用同一规则。
- 版本号 0.14.0 → **0.15.0**。

### i18n

- 新增 10 个键 × 8 语言：`status.scannedAt`、`empty.hint`、`empty.filter`、`empty.scope`、`empty.clear`、`action.refresh`、`action.retry`、`result.copied`、`detail.copyCommand`、`settings.advanced`；占位符一致性由既有单测锁定。
- 详情区标签去英文化：`PROCESS / PARENT / STARTED / SERVICE ID / SERVICE RECORD` 在 8 种语言下分别本地化；中文「工作区推断」简化为「工作区」。

### 验证

- `typecheck` 0 错、`build` 0 错、单测 **104/104**（新增 `service-model` 7 例、`displayNameOf` 1 例，补一条 Homebrew cwd 反例）。
- GUI 门禁 **11/11**：真实 DSH + 隔离 home + 真实浏览器，覆盖激活、扫描、tablist/tabpanel、标题 i18n、toggle/close、快捷键、dock 停止链路，无 console error。
- GUI 烟测新增不计入门禁的「视觉样例」步骤：注入五级归属快照，产出 `test-artifacts/visual/panel-{fixture,detail,confirm,machine,protected}.png`（README 预览图即来自 `panel-crop.png`）。

### 兼容性

- 无 API、工具 schema、宿主路由或配置字段变更；`ownership` 仍是五级联合类型，`protected` 仍是独立布尔位。客户端只消费既有扫描结果。
- 已知边界：`Protected` 判定修复只覆盖 cwd；`/usr/local/...` 下的 `root` 进程与 `/usr/libexec` 系统二进制仍按原规则受保护（符合预期）。扫描接口按「有监听即给 `url`」生成地址，数据库等非 HTTP 端口也会出现打开入口。

## 0.14.0 (2026-12-15)

**0.14.0 = 适配 DSH 0.3.0-rc**：把兼容声明与依赖基线从 `0.2.2-rc.5` 抬到 `0.3.0` 这条线（本机安装版 `0.3.0-rc.1`，类型基线 npm 上最新的 `0.3.0-rc.2`）。插件调用面在 0.3 上没有硬性破坏，本次是**声明与基线**的适配，外加一条把「工具没注册」从静默降级变成门禁失败的新断言。

### 兼容性声明

- `engines.dsh`：`>=0.2.2-rc.5 <0.3.0` → **`^0.3.0-rc.1`**。旧写法能装上 rc.1 纯属 semver 前发布排序（`0.3.0-rc.1 < 0.3.0`），`0.3.0` 正式版一发布就会被判 `incompatible-version`；新范围覆盖 `rc.1`/`rc.2`/`rc.3` 与 `0.3.0`，不再声称支持 `0.2.x`。
- `engines.node`：`>=24.9.0` → **`>=24.22.3`**（DSH 自 `0.2.3-alpha.1` 起的要求下限）。

### 依赖与类型基线

- 全部 `@deepseek-ai/*` devDeps 由 `0.2.2-rc.5` 升到 **`^0.3.0-rc.1`**（锁文件解析到 `0.3.0-rc.2`，与 `engines.dsh` 的下界一致）；`@deepseek-ai/cordis` `~4.1.0` → **`~4.2.0`**（0.3 各包 peer 要求）；`@deepseek-ai/schemastery` `~3.19.0` → **`~3.20.0`**。
- 新增 `pnpm-workspace.yaml`（`packages: []` + `minimumReleaseAgeExclude`）：pnpm 11 的 24 小时新鲜度策略会拒绝锁文件里刚发布的 `0.3.0-rc.2`，这份白名单是官方给出的放行方式；`packages: []` 让 CI 的 pnpm 9 也能正常读它（缺了会报 `packages field missing`）。rc.2 发布满 24 小时后该白名单即可删除。
- 客户端运行时由 React 18 升到 **React 19**：`react`/`react-dom` `^18.2.0` → `^19.3.1`，`@types/react` `^18.3.1` → `~19.3`，新增 `@types/react-dom ~19.3`。本插件没有用到 React 19 移除的 API（`ReactDOM.render`/`findDOMNode`/`defaultProps`/字符串 ref 等），客户端仍把 `react` 系列保持 external，由宿主的模块表提供。
- peer 同步：`@deepseek-ai/cordis ~4.2.0`、`@deepseek-ai/dsh-tools ^0.3.0-rc.1`、`react ^19.3.1`。
- `dsh.client.inject` 补 `@deepseek-ai/dsh-client-ui-primitives`（客户端 bundle 唯一的值级平台依赖）。

### 0.3.0 破坏面审计（结论：0 处命中）

按 `docs/upgrade-guide` 从 `v0.2.2-rc.5` 顺序读到 `v0.3.0-rc.1`，逐条对照插件用到的面（3 个 `ctx.slots.register` 面 + `tool.call.toolview` + `ctx.shortcuts.register` + `ctx.sidebarRight*` + `ctx.sessionProjections.register` + `tools/result` 事件 + `ctx.tools.register` + `ctx.webServer.register` + `defineTool` + schemastery 配置 schema）：全部仍在且形状兼容。0.3.0-rc.1/rc.2 新增的两条 guide（`cua-bundle-retired`、`cua-native-cleanup`）只涉及 Computer Use，与本插件无关。逐条明细见 `docs/0.3.0-rc-upgrade.zh.md`。

### 验证

- `typecheck` 0 错、`build` 0 错、单测 **96/96**（Node 24.22.3）。
- GUI 门禁 **11/11**（真实 `dsh` rc.1 + 隔离 home + 真实浏览器）：插件激活、台账 projection 注册、`service_list` 进入 rc.1 工具注册表、右侧栏 Start 卡片打开控制台、真实 `/dsh-sc/api/services/scan`、范围 tablist 语义、zh 标题、`toggle`/`close`、`⌘⇧S`、后台服务 dock 停止链路、无 console error。
- GUI 门禁新增第 1 步的第 4 条断言：`[dsh-sc] service_list registered: true`。此前工具注册失败只打一条告警就静默降级（热更新双装载的幂等处理），没有任何门禁会红。

### 未做（有意）

- 客户端的 `@deepseek-ai/*` 值/类型 import 仍是包根写法（`@deepseek-ai/dsh-client-ui-primitives`），未改成推荐的 `<pkg>/client`：0.2.3-alpha.2 起包根与 `/client` 由平台的双兼容承诺同时保证（类型合并 + 浏览器同一份导出），改子路径需要额外在 `dsh.client.external` 里逐条声明，收益是未来性、风险是高版本早期。留作 0.3 稳定版后的跟进项。
- 聊天卡片（`tool.call.toolview`）只做了类型级迁移，仍需一次真实模型回合的真机确认（隔离 home 无模型凭据）。

## 0.13.0 (2026-12-02)

**0.13.0 = 对话内后台服务**：把 composer 常驻 pill 升级为输入框上方的会话级「后台服务」面板——本会话启动的服务直接列在对话里，行内停止/重启走 Host 路由，**不产生模型回合、不消耗 token**；同时修正中文界面里插件标题仍显示英文的问题，并补上 zh 下的真实 GUI 门禁。

### 会话后台服务面板（`conversation.input.dock`）

- 注册位置从 `conversation.composer.dock`（输入卡片内的胶囊）迁到 `conversation.input.dock`（输入框正上方、与平台 TodoPanel / QueueDock 同层的会话面板），视觉与宽度对齐平台 composer dock。
- 折叠态：`后台服务 · 2 个运行中 · :5173 :3000`，无本会话服务时渲染 `null`（不占位、不抢焦点）。
- 展开态：逐行显示服务名、端口、pid；行内 **停止 / 重启**（重启仍需宿主 `restartable`），受保护目标只读，二次确认；操作后立即重扫，服务消失即行消失。
- **不经过模型**：停止/重启直接 `POST /dsh-sc/api/services/{stop,restart}`，不触发 tool call、不写会话日志、不消耗 token。
- 轮询：展开 10s / 折叠 30s，页面隐藏跳过、回到前台立即补扫；会话切换清空并重扫。
- 无障碍：`aria-expanded`/`aria-controls`、确认组 `role="group"`、操作结果 `role="status"`、按钮带服务名的可访问名、焦点可见。

### i18n

- `panel.title` 按 8 种语言本地化（zh 由 `Service Console` 改为 **服务控制台**，ja/es/fr/de/ru/pt 同步），不再出现「中文界面 + 英文标签标题」。
- 新增 dock 词典键（title/summary/confirm/stopped/restarted/failed）8 语言齐全，占位符一致由既有单测锁定。
- 说明：整界面英文的根因通常是 **DSH 全局 locale**（Settings → General → Language 或 profile 的 `locale.preference`），不是本插件词典；本仓库不改变宿主语言。

### 验证

- typecheck 0 错、build 0 错、单测 **96/96**。
- GUI 门禁升级为 **11/11**：浏览器 locale 切到 zh-CN，断言标签标题为「服务控制台」；新增 dock 场景（拦截 Host 路由注入两条会话服务）验证展开、行内停止、行消失，且过程中没有模型调用。
- 仍未真机验证：真实台账驱动的 dock 行为（隔离 home 无模型凭据）、桌面端 Electron 的全局语言设置（属宿主设置）。

## 0.12.0 (2026-11-30)

**0.12.0 = 入口收敛**：去掉会话头部的常驻「服务」按钮——它和官方插件的胶囊挤在同一行，而控制台本身已经是右侧栏 tab；改为「侧栏 Start 卡片 + `⌘⇧S` 快捷键」两个稳定入口，pill 与聊天卡片保持不变。

### 变更

- **移除 header 常驻入口**（`conversation.session.header.utilities`）：右侧栏 tab 已由侧栏 Start 页的卡片、composer pill、`service_list` 聊天卡片覆盖，头部不再占位。
- **新增快捷键**：`⌘⇧S`（macOS）/ `Ctrl+Shift+S`（Windows Web），可在 DSH 快捷键设置里改键；无会话时返回 blocked（提示「请先打开一个会话」），侧栏折叠时按一次会展开并打开控制台。
  - Web + Linux 的组合键被平台规则限制，默认不绑定（用户在设置里自行指定）。
- **注册健壮性**：快捷键注册失败只告警、不再影响其余注册（评审实测：声明 `web:linux` 会让整条注册被 registry 拒绝，进而静默丢掉快捷键）。
- **测试**：GUI 门禁升级为「侧栏 Start 卡片打开控制台」+「`⌘⇧S` 打开控制台」两条真实路径断言（10/10）。
- **文档**：README 双语、`docs/user-guide.zh.md`、`docs/troubleshooting.zh.md`、`docs/rc5-upgrade-review.zh.md` 状态表同步；`dsh.client.inject` 增加 `@deepseek-ai/dsh-client-shortcuts`。

### 验证

- typecheck 0 错、build 0 错、单测 **94/94**、GUI 门禁 **10/10**（连跑两次）。
- 仍未真机验证：Linux Web 下的快捷键（默认不绑定）；其余同 0.11.0。

## 0.11.0 (2026-11-30)

**0.11.0 = 生态一轮**：界面补齐 DSH 全部 **8 种语言**，Plugin Manager 详情页与图标终于能正确解析（修掉一个真实打包缺陷），并把使用/兼容/排障三份文档和分发材料补齐。

### 国际化（M11 · 8 种语言）

- 补齐 DSH 内置的全部 8 种语言：`zh en ja es fr de ru pt`（新增 `src/client/locales/{ja,es,fr,de,ru,pt}.ts`，每种语言 `satisfies Record<ConsoleKey, string>`，编译期保证键集齐全）。
- `attachLocale` 一次注册 8 份词典；缺词条时按 DSH 的 fallback 链回退英文。
- 新增单测：**8 语言键集必须完全一致**、**每个键的占位符（`{n}`/`{name}`/`{action}`/`{pid}`/`{count}`/`{total}`）必须一致**、不得有空值或直接回显键名。

### 插件详情页（M12 · 单图详情 + 元数据修复）

- **修复一个真实缺陷**：`package.json` 的 `exports` 之前缺少 `./locale/*.json` 与 `./icon`，Plugin Manager 解析不到显示元数据（标题/描述退回包名、图标退回默认插画）。已补齐，并加测试锁住。
- 8 份 `locale/*.json` 全部带本地化 `meta.title` / `meta.description`；`meta.detail` 中文指向 `docs/DETAIL.zh.md`、其余语言指向英文 `docs/DETAIL.md`（rc.5 允许的回退方式）。详情文档严格只有一行图片；预览图 `docs/preview.svg` 按 rc.5 规范（640×300、自包含、无脚本/样式/文字、明暗主题可读），并把图形与 `icon.svg` 的对比度提到非文本 3:1 以上。
- README 截图从过期的 0.2.0 GIF 换成 0.11.0 真实界面截图（右侧栏标签 + 归属徽标 + 受保护胶囊）。

### 文档（M13）

- 新增 `docs/user-guide.zh.md`（安装、三种入口、列表阅读、安全规则、设置、重启/fork 行为）、`docs/compatibility.zh.md`（DSH/Node/平台矩阵与降级边界）、`docs/troubleshooting.zh.md`（扫描失败三类错误、看不到服务、重启不可用、远程只读、配置覆盖语义）。
- README 双语补文档入口与 8 语言说明。

### 分发（M14）

- `docs/awesome-submission.yml` 更新到 0.11.0 能力面（三种入口、8 语言、真实截图 URL）；`keywords` 按实际能力复核（新增 `dsh`、`service-console`、`i18n`，去掉未作为能力承诺的 `session-projection`）。

### 验证

- typecheck 0 错、build 0 错、单测 **94/94**、GUI 门禁 **9/9**。
- 仍未真机验证：详情页在 Plugin Manager 里的实际渲染与明暗主题观感（按规范自检了路径、图片存在性与文档单图约束，但无浏览器控制权）。

## 0.10.0 (2026-11-30)

**0.10.0 = 运行时一轮**：扫描变可取消、变快（3 条机器可读命令 + 缓存）、失败不再伪装成「没有服务」；配置走 rc.5 的 `Config` 契约；**会话台账迁到 session projection**——重启不再丢归属、fork 也能继承（这是 0.9.0 之前做不到的）。

### 运行时健壮性（M6 · 可取消扫描 + 预算）

- 扫描链路全部改走可取消的 `execFile`（`runCommandAsync` + `AbortSignal`）：`scanRaw` 的**默认 runner** 换成它，所以面板 8s deadline 与模型 `exec.signal` 现在真的会中止子进程（此前默认仍是 `execFileSync`，deadline 形同虚设）。
- `service_list` 声明 `timeoutMs: 15_000` 并把 `exec.signal` 一路传到 shell；HTTP 路由按请求建 `AbortController`（客户端断开 / 超时即中止），扫描 deadline 8s。

### 性能（M7 · 机器可读输出 + 缓存）

- 扫描从 4 条 human 格式命令降为 **3 条机器可读命令**：`lsof -Fpcn`（LISTEN）、`lsof -a -p … -d cwd -Fpcn`（cwd）、`ps -o pid=,ppid=,pgid=,user=,lstart=,command=`（合并原两次 ps）。root 判定所需的 user 来自同一次 ps，不再依赖 lsof 的 human USER 列。
- 新增 `SnapshotCache`：1s TTL + single-flight + stale-while-error（5s），按 `sessionId` 分键；`stop`/`restart` 后立即失效。控制台 tab 与 composer pill 的轮询因此合并成一次扫描。
- 新增纯解析器 `parseLsofFieldOutput` / `parsePsCombined` / `protocolOfAddress`，单测覆盖坏输入。

### 配置（M8 · rc.5 `Config` 契约）

- 声明 `Config`（Schemastery）作为默认值/取值范围的**唯一来源**，交给 Loader 校验组合行的 `config:`；运行时用同一 schema 校验 UI 覆盖文件。
- 合并顺序明确为 **schema 默认 ← 组合行（部署基线）← UI 覆盖文件（用户显式选择）**。此前「组合行最高」会让 UI 写入永远不可达——因为 rc.5 的 Loader 总是传入补全后的完整 config。
- 组合行里的非法值由 Loader 拒绝（激活失败而非静默降级）；文件里的非法值归一回默认。

### 错误分类（M9）

- 新增结构化 `scanError`（`SCAN_TIMEOUT` / `SCAN_FAILED` / `PERMISSION_DENIED`）：扫描失败不再伪装成「0 个服务」。`lsof` 退出码 1 且 stderr 非空、code 125（取消/超时）、权限拒绝各自归类。
- 错误码 → HTTP 状态映射（404/403/409/504/500），不再一律 400；`service_list` 在扫描失败时抛出带错误码的工具错误。
- 词典补齐 `err.SCAN_FAILED` / `err.SCAN_TIMEOUT`。

### 持久化（M10 · 台账迁移到 session projection）

- 会话启动台账从内存改为 rc.5 的 **projection 单元**（`ctx.sessionProjections`，key `serviceConsoleLedger`，`stateVersion: 1`）：纯 reducer 折叠 `tool/call` 事件（`arguments` 是 JSON 字符串，坏 JSON 忽略；非 bash/非 dev 命令返回同一引用）。
- **重启**：projection 由会话日志重建（含 checkpoint 加速），归属仍然正确。
- **fork**：子会话继承父会话的事件前缀，折叠后父子启动的服务都算在同一血脉名下——这正是 0.9.0 之前做不到的。
- **降级**：没有 projection 服务的组合继续用内存台账（`ctx.inject(['sessionProjections'])` 等待服务，注册失败只告警不阻断），插件其余功能不受影响。
- **门禁**：GUI 烟测新增断言「台账 projection 真的注册上了」（`DSH_SC_DEBUG` 标记），避免静默降级被当成成功。
- 依赖：新增 devDeps `@deepseek-ai/dsh-session-projection@0.2.2-rc.5`、`zod@4.6.6`、`@deepseek-ai/schemastery@~3.19.0`；其中 `zod` / `schemastery` 同时进 `peerDependencies`（宿主提供）。

### 验证

- typecheck 0 错、build 0 错、单测 **88/88**、GUI 门禁 **9/9**（含 projection 注册断言）。
- **仍未真机验证**：pill 与聊天卡片（隔离环境无模型凭据/台账）；projection 在**真机重启/fork** 后的归属（需人工构造场景，代码路径按 rc.5 契约实现并有纯 reducer 覆盖）；500 服务规模下的扫描耗时；8s deadline 的端到端表现（单测证明信号能中止子进程）。
- **本轮未做（评审记录在案）**：M8 的 `.volatile()` + `configEditor.edit` 写入路径（当前仍是「组合行基线 + 面板写 JSON 覆盖文件」的单一写入者方案）；M7 的超大列表虚拟滚动；M9 的 `HarnessError` 结构化工具错误（扫描失败目前以带码 message 抛出）。
- **隐私提示**：projection 的持久化缓存（`~/.dsh/storages/session_projcache/`）会保存脱敏前的原始命令（`restartService` 需要它），仅在本机、仅限 dev 命令特征命中的调用。

## 0.9.0 (2026-11-30)

**0.9.0 = 平台化一轮**：控制台从自造浮层迁进**右侧栏 tab**，模型的服务清单变成**可操作聊天卡片**，composer 多了一枚**会话级常驻 pill**，控件全面换成平台 primitives，并做了无障碍与对比度收口。发布门禁（`npm run smoke:gui`）在这一轮建立并全程护航。

### 体验（M3 · composer 常驻 pill）

- 注册 `conversation.composer.dock`（会话作用域 list）：**只有本会话有归属服务时**才出现一枚紧凑 pill（`2 个会话服务 · :5173 :3000`），点击打开控制台 tab。无归属时渲染 `null`，不占位、不抢焦点。
- 数据与面板同源（`/dsh-sc/api/services/scan` 带 `sessionId`，宿主按台账 `sessionKey` 收窄归属）；选择与摘要走纯函数（`selectSessionServices` / `summarizeSessionServices`，单测覆盖坏行、去重、上限）。
- 轮询**慢且可停**：30 s 一次（宿主一次扫描是 4 条同步 shell 调用）、页面隐藏时跳过、回到前台立即补扫、在途请求去重、卸载即清；会话切换先清空避免短暂显示上一个会话的计数。

### 一致性（M4 · 采用平台 primitives）

- `SegmentedControl` 替换手写范围分段：真实 `tablist` 语义、方向键/Home/End 漫游、roving tabindex；活动面板带 `role="tabpanel"` 与 `aria-labelledby`，其余范围用隐藏占位面板保证 `aria-controls` 不悬空；id 基座改用 `useId()`（同一会话可能在两个 pane 里各有一个控制台）。
- `Input` 替换搜索框、`Switch` 替换两处设置开关（自带 `role="switch"` 与必需的可访问名）、`Tag` 替换手写归属徽标、`StateDot` 替换提示点与 pill 圆点、`Pill` 替换 composer 胶囊、`Button` 替换确认/取消按钮（平台 token 的对比度与焦点环）。
- **归属徽标统一 `Tag tone="neutral"`**：平台语义色在浅色主题实测不达 AA（success 2.09:1 / warning 1.96:1 / danger 3.80:1，neutral 为 5.36:1）；归属的细粒度语义由前面的彩色圆点（装饰性）承担。
- 删除两处 CSS 模块里的死类（`segGroup/segBtn/segBtnOn/switch/badge/liveDot/dockPillDot` 等），类名引用与定义已对齐（0 未定义 / 0 未使用）。

### 无障碍（M5 · WCAG 2.2 AA 收口）

- 搜索框补可访问名；扫描状态改为 `role="status" aria-live="polite"`（`aria-busy` 移到面板容器，避免静音 live region）；详情展开按钮补 `aria-expanded`/`aria-controls` 且详情区**常驻**（`hidden` 控制显隐，`aria-controls` 不再悬空）；确认行补 `role="group"` 与可读标签。
- **对比度**：说明/状态文字从 `label-caption`（实测 2.13:1）改为 `label-secondary`，语义色降为左侧 2px 色条（非文本），因此不再依赖低对比度的彩色正文；`.setInput` 去掉 `outline:none` 并补可见焦点环；新增全局 `prefers-reduced-motion` 收口。
- **焦点**：确认/取消后焦点回到该行「详情」按钮（原来会掉到 `<body>`）；pill 去掉与可见文字不一致的 `aria-label`（2.5.3 Label in Name），改用文字本身为名称。
- 行内「停止/重启/打开」补**含服务名**的可访问名（一排「停止」对读屏无意义）；装饰性圆点 `aria-hidden`；pill 有 `aria-label`。
- GUI 门禁新增断言：范围分段控件必须暴露 `tablist` + 3 个 `tab` + 恰好一个 `aria-selected` + 一个可见 `tabpanel`（现 9/9）。

### 验证与已知缺口

- typecheck 0 错、build 0 错、单测 **63/63**、GUI 门禁 **9/9**（连跑两次；新增 tablist/tabpanel 语义断言）。
- **仍未真机验证**：pill 的出现/计数（隔离 home 没有台账，本会话归属不会成立）与 M2 卡片的渲染；证据为纯函数单测 + 编译期类型 + bundle 内注册存在。这两个面在路线图里明确标注为「运行时待验证」。

### 功能（M2 · `service_list` 聊天卡片）

- **工具调用变成可操作卡片**：注册 `tool.call.toolview`（key = wire 工具名 `service_list`），用平台 `DisclosureRow` + `useDisclosure` 渲染可折叠卡片：服务名、端口、归属徽标、受保护汇总、可点 localhost URL、行内「停止 / 重启」（与面板同一语义：受保护只读、**重启要求 `restartable`**、二次确认、在途去重、错误码本地化）、以及「打开控制台」（走 M1 的公开集成点）。
- **纯投影层**（`src/client/service-list-view.ts`）：`presentationMeta` 随会话日志持久化，按**不可信输入**处理——缺失/损坏/旧会话/超长/NaN 一律降级，绝不抛错（toolview 抛错会让该 key 粘性空白）。**9 条单测**覆盖空列表、坏行、截断、非法数字、长文本、`__proto__` 注入、URL 回环白名单（只放行 `http(s)` + `localhost/127.0.0.1/[::1]`，`javascript:`/`data:`/外部域名一律清空）。
- **回退路径**：`preparing`/`start` 阶段与无 meta 的旧回放渲染纯文本（模型面 `content`），错误调用显示错误行。
- **宿主 meta 增补 `url` 与 `restartable`**：工具输出与其 `output.schema` 增加两个必填字段（`url` 仅 loopback 监听时给出可点地址，否则空串；`restartable` 来自启动台账），`presentationMeta` 归一（`url` 空串→`null`），并保持「≤20 条 / 名称 ≤80 / URL ≤2048 / lossless JSON」的有界契约。
- **共用层**：抽出 `src/client/api.ts`（`api()` + `Envelope`）与归属色/词典键映射，面板与卡片共用单一真相，删除重复实现。
- **依赖**：新增 devDep `@deepseek-ai/dsh-client-ui-tool@0.2.2-rc.5`（toolview props 类型，纯类型导入，不改客户端模块表）。
- **验证与已知缺口**：typecheck 0 错、build 0 错、单测 **61/61**、GUI 门禁 8/8。**GUI 门禁不覆盖本卡片**——隔离 home 没有模型凭据，无法产生一次真实的 `service_list` 工具调用；卡片的渲染、确认→API→Toast 往返与 slot 派发目前只有「纯函数单测 + 编译期类型 + bundle 内注册存在」三层证据，**真机验证仍待补**（已在路线图标注）。

### 架构（M1 · 迁移到右侧栏页面型 tab）

- **控制台成为右侧栏的一个页面型 tab**：`ctx.sidebarRightTabs.register` 声明类型（id `@jiyr0119/dsh-service-console`、kind `service-console`、本地化 `title()`、引导页入口），再把 body / 标题芯片注册进 `sidebar.right.pane.tab` / `.title`（按 **definition id** 分派，不是 kind）。
- **删除整条自造抽屉**：`shell.overlay` 注册、模块级 `store.open` 与 `subscribeOpen`/`toggleOpen`/`closePanel`、`measurePopup`/`realBox`/`popupAnchors`（rc.5 起 `[data-slot]` 锚点是 `display:contents`，量它恒为 0 的旧 bug 随代码一起消失）、抽屉动画与 Esc 监听、面板内重复的「设置」tab。面板的边框、拖拽、停靠、焦点、关闭、持久化全部交还侧栏。
- **header 入口改为打开 tab**：入口通过 slot 的 `inject` face 拿 `openConsole`，调用 `ctx.sidebarRight.openTab(kind)`；开合状态只有侧栏一份真相。
- **公开集成点**：`dsh-service-console:open|close|toggle` DOM 事件在无会话时**不再抛错**（先判 `ctx.sidebarRight.mounted`），`close` 通过 `tabsIn` 找到本 tab 再 `close`。
- **样式**：`.layer/.popup/.head*/.tabs*` 等抽屉 chrome 删除，改为填满侧栏的 `.console`（列布局 + 内部滚动）；入口按钮样式收敛为 28px 紧凑按钮。
- **依赖/打包**：新增 devDeps `@deepseek-ai/dsh-client-ui-sidebar-right@0.2.2-rc.5` 与 `@deepseek-ai/dsh-client-ui-dockkit@0.2.2-rc.5`（类型来源）；`dsh.client.inject` 补 `@deepseek-ai/dsh-client-ui-sidebar-right`（启动行顺序）；`tsdown.config.ts` **不动**（侧栏不是平台种子模块，类型导入会被擦除）。
- **验收**：`npm run smoke:gui` 升级为「建会话 → header 入口 → 打开右侧栏 tab → 真实扫描 → 服务行 → title seat 芯片 → `toggle` 关/开幂等 → `close` → 无 console error」，**8/8 通过**。
- **专家评审修复**（对抗式 review + 独立验证 8/8）：
  - **热更新双装载安全**：`sidebarRightTabs.register` 与 keyed slot 注册在第二次装载时抛 `already registered`，cordis 会 rethrow 并中止整个 `apply`（入口/设置页一起消失）。新增 `registerSafely(...)` 幂等包装（重复视为已注册、跳过并留痕），与既有 i18n 幂等一致。
  - **不可见时停止扫描**：`keepMounted` 之外的 body 在侧栏折叠时仍挂载，原实现会每 5s 打一次本机 `lsof`。改为读平台提供的 `tab.visible`（`useTabInfo()`），不可见时不启动扫描、不武装轮询。
  - **门禁去重言**：标题芯片断言从「文案相同」改为断言 `data-dsh-sc-title`（title seat 渲染），并新增 `toggle` 幂等、服务行非空断言；`skip` 不再算通过。
  - 公开事件在「已挂载但 store 尚未 adopted」窗口不再抛错；补 `.filterClear`/`.rowAct` 的 `:focus-visible`；清掉抽屉残留的死 CSS 规则；重新生成 `package-lock.json`。

### 工程（M15 · GUI 自动烟测 = 发布门禁）

- 新增 `scripts/gui-smoke.mjs` + `npm run smoke:gui`：真实 DSH CLI → 隔离临时 home + web profile → 打包安装插件 → 真实 Chromium（Playwright）→ 断言「插件激活 / 面板打开 / 真实扫描完成 / 服务行渲染 / 设置页 / Esc 关闭 / 无 console error」，结束自动清理。
- 隔离性：用 `DSH_HOME` 指向临时目录，会话、配置、插件都不落进真实 `~/.dsh`；删除前校验路径必须是 `$TMPDIR` 下的专用 profile，避免误删。
- 安装形态取**打包产物**（`npm pack` + `dsh plugin add`）而非 `link`：link 会跳过 peer 解析（插件唯一的运行时 `@deepseek-ai` import 正是 peer `dsh-tools`），tarball 安装同时验证了用户真正装到的东西。
- 新增公开集成点 `dsh-service-console:open|close|toggle` DOM 事件：既是未来快捷键（M10）与第三方入口的契约，也让冒烟不依赖会话上下文即可打开面板。
- 为冒烟补稳定测试缝：`data-dsh-sc="entry|panel|settings|row"`、`data-dsh-sc-phase`、`data-dsh-sc-title`、`data-dsh-sc-session`、`data-dsh-sc-ownership/ports`。
- 首跑即抓到真实行为：扫描把 DSH Web 控制台自身端口 `:3080` 正确判为 `protected`。

## 0.8.0 (2026-11-28)

**DSH 0.2.2-rc.5 适配**——按 `docs/rc5-upgrade-review.zh.md` 的审计结论实施：把类型/打包基线提到 rc.5，修掉两个从 0.2.0-rc.2 起就静默存在的真 bug，并跟进 rc.5 新提供的平台能力。

### 修复（两个既有真 bug）

- **会话启动台账读错字段（严重）**：`src/host/ledger.ts` 读 `exec.args`，而 `ToolExecution` 从 0.2.0-rc.2 起字段名就是 `arguments`。后果是台账恒空 → 「本次对话」归属永不成立 → `restartable` 恒 false → **「重启」按钮从未出现过**、`restartService` 恒走 `RESTART_UNSAFE`。单测没抓到是因为测试自造的假 exec 对象也用 `args`，与实现自洽。现按 rc.5 真实形状读取（`arguments` 优先，兼容 0.1.x 的 `args`），并新增两个用真实 `ToolExecution` 形状驱动的回归用例 + 一条「台账 → 归属 → restartable」端到端用例。
- **面板定位测的是 `display: contents` 元素**：`measurePopup()` 量 `[data-slot="conversation.session.header"]`，而 rc.5 每个 slot 渲染点都是无布局盒的 `display:contents` 锚点，`getBoundingClientRect()` 全 0 → 面板恒落在 `top: 8px`、压住会话 header。现量锚点里真正的元素子节点（无盒子时回退 48px），并给可见交互盒加 `data-window-drag-exclude`（rc.5 起 macOS Desktop 只对 `data-window-drag` 行内的控件自动 `no-drag`）。

### rc.5 适配

- **依赖与类型基线**：`@deepseek-ai/dsh-*` 全部 `^0.2.0-rc.2` → `^0.2.2-rc.5`，`@deepseek-ai/cordis` `~4.0.4` → `~4.1.0`；`@types/node` 升 `^24.9.0`；CI Node 22 → 24（rc.5 要求 ≥ 24.9，Node 22 的绿是假绿）。
- **运行时依赖 peer 化**：唯一的 `@deepseek-ai` 运行时 import（`@deepseek-ai/dsh-tools`，`lib/host/service-tool.js`）此前只在 devDependencies，现同时进 `peerDependencies`（rc.5 的「peer + dev 双写」要求）。
- **Cordis 模块身份**：`import type { Context } from 'cordis'` + `declare module 'cordis'` → `@deepseek-ai/cordis`（rc.5 不再发布裸 `cordis` 包，否则类型增广落在另一个模块身份上）。
- **兼容性门禁**：`package.json` 新增 `engines.dsh: ">=0.2.2-rc.5 <0.3.0"`。此前该范围只写在 `dsh.plugin.json` 里，而 rc.5 全树 0 处读取该文件——等于没有门禁。
- **客户端模块表**：`tsdown.config.ts` 的 `PLATFORM_MODULES` 补齐 rc.5 种子新增的 `zod` 与 `@tanstack/react-virtual`（此前会静默内联第二份副本）。
- **客户端激活边**：`dsh.client.inject` 补 `dsh-client-ui-renderer` / `-ui-layout` / `-ui-settings`（实际注册的三个 slot 的 owner 包）。

### 新增能力（跟进 rc.5）

- **框架合成的 `t` seat**：三个 slot 注册项声明 `locale: 'dsh-service-console'`，组件改从 props 取按 namespace 类型化的 `t`。删除模块级 `tr` 绑定、`bindLocale`、`localeSubscribe` 与 `setLangTick` 重渲染 hack；词典改用 rc.5 的类型化对象式注册（`register(ns, { zh, en })`，键域编译期校验）。
- **Plugin Manager 元数据**：新增 `locale/en.json` / `locale/zh.json`（`meta.title` / `meta.description`）与 `icon.svg`，并补 `exports` 的 `./locale/*.json`、`./icon`——插件在「插件」页不再显示包名 + 通用占位图。
- **设置页导航图标**：注册 `settings.section.icon`，设置导航显示监视器图标而非默认字形。
- **会话准确归属**：`classifyOwnership` 新增会话上下文——提供 `sessionId` 时只有台账 `sessionKey` 相等的条目才能确认「本次对话」，另一会话的同工作区启动记录降级为「工作区推断」并写明证据。`service_list` 工具用 `exec.agent.id`，面板用 header 入口（session 作用域）的 `sessionId` 标准 prop；无会话身份的旧调用方保持既有启发式。
- **变更路由 loopback 守卫**：停止/重启与配置写入只接受本机回环来源（`FORBIDDEN_REMOTE`），避免 Web UI 绑非 loopback 地址时被同网段用来停本机进程；只读接口保持可用。
- **`service_list` 呈现层**：新增 `presentCall` / `presentResult`（卡片标题与 `kind: 'execute'`）与 `output.presentationMeta`（有界结构化 meta，最多 20 条，可安全持久化到会话日志）。

### 清理

- 删除 `dsh.plugin.json`、`manifest.json`、`dynamic/`（含 `package.json` 的 `dsh.plugin` 块）——rc.5 全树 0 引用，保留只会形成「看起来是活契约」的第二份元数据；`files` 相应精简。
- 文档：README 移除「动态粘贴」备用路径并声明 DSH/Node 版本要求；`docs/release-checklist.md` 改为两处版本同步（`package.json` / `CHANGELOG.md`）。

### 验证

- `typecheck` 0 错、`build` 0 错、`test` **50/50**（rc.5 依赖 + Node 24.22.3）；`lib/client.js` 的外部请求集（`react`、`react/jsx-runtime`、`@deepseek-ai/dsh-client-ui-primitives`）仍是 rc.5 模块表种子的子集。
- 未做（需要真实 GUI 视觉/交互验证，见审计文档）：A5 右侧栏 tab 迁移、A8 composer dock 常驻 pill、A12 可取消扫描 + `timeoutMs`、A13 8 语言词典。

## 0.7.2 (2026-10-28)

**i18n 真修复**——修复用户下载安装后（桌面 dsh 客户端）界面退回 `entry.label` 等原始键。0.7.1 只覆盖了热挂载双装载的一半场景，以下两个根因当时均未修复。

- **根因 1 · 桌面竞态（0.7.1 未修复）**：桌面客户端由 `dsh-app:` 协议 preload 注入 `__DSH_LOCALE__` 原生桥，`dsh-client-locale` 的 apply 必须先 `await bridge.read()`（Electron IPC）才 `ctx.provide('locale')`；本插件 apply 先跑，0.7.1 的一次性 `ctx.get('locale')` 取到 `undefined` 即整体跳过 i18n（注册+绑定全部不做），UI 永久回显原始键。浏览器开发环境无该桥、provide 同步完成，所以本地验证“通过”；热挂载时服务早已就绪也会恢复——两者共同掩盖了竞态。另注：cordis `ctx.get`（strict）在 provider fiber 尚未落定时同样返回 `undefined`。
- **根因 2 · 热更新 dispose 顺序（0.7.1 未修复）**：dshmarket 更新双装载时第二次 `register` 抛 `already has locale` 被跳过，随后旧实例卸载把词典 disposer 撤走，留下没有词典的新实例回显原始键。
- **Client**：新增 `attachLocale`（`src/client/i18n.ts`）——改用 `ctx.inject(['locale'], …)` 平台注入等待语义，等 locale 服务真正可用后注册/绑定；provider 重启、热更新重载自动重绑；词典注册保持幂等且不再随实例卸载撤销（双装载安全）；非重复类注册错误不再被裸 catch 静默吞掉（`console.warn` 留痕）。
- **回归**：typecheck + 39 单测（新增 4 个真实 cordis fiber 驱动用例：locale 晚到、双装载 dispose 顺序、locale 服务重启、locale 缺失降级）；时序复现（真实 cordis + 真实词典/绑定代码）确认桌面时序下修复前回显 `entry.label`、修复后为 `服务`。

## 0.7.1 (2026-10-23)

**热挂载/双装载幂等**——修复桌面 dshmarket 更新后界面国际化丢失（UI 退回 `entry.label` 等原始键）。

- **事故链**：桌面 dshmarket 热更新会把插件装载两次，第二次 `locale.register` 抛 `already has locale`、`webServer.register` 抛 `duplicate exact route`。旧版客户端 i18n 初始化在异常后直接放弃绑定（`tr` 退回原始键），Host 侧直接激活失败还会导致更新验证失败、回滚进入脏状态。
- **Client**：词典注册逐条幂等（`already has locale` 视为已注册跳过），且无论注册是否抛错都完成翻译绑定（`src/client/i18n.ts`，含变量插值兜底与语言切换重绑）；locale 服务恢复可选注入（与 0.6.0 一致，缺失时插件其余功能不受影响）。
- **Host**：路由/工具注册包 `ctx.effect`（卸载即注销）+ 单条 try/catch（重复注册跳过而非炸掉整个激活）——dshmarket 更新验证可通过，历史脏状态下热挂载即恢复翻译。
- **回归**：typecheck + 35 单测（新增 6 个热挂载幂等用例）；真机 DSH 验证入口/面板/设置页文案与 `{n}` 插值全部正常。

## 0.7.0 (2026-10-14)

P0 功能/体验优化里程碑（真机 DSH 0.2.0-rc.2 全套验证通过）。

- **P0-1 受保护进程防护**：快照标记受保护目标（DSH Web 控制台端口、插件宿主进程），面板不显示其停止/重启按钮，API 层拒绝并返回 `PROTECTED_PROCESS`（纯函数 `classifyProtection` + 单测）。
- **P0-2 只读 `service_list` 模型工具**：注册 `service_list` 工具（`query`/`ownership`/`limit` 过滤，输出含 `protected` 标记与归属证据），无 `tools` 服务的组合下自动跳过，面板/API 不受影响。
- **P0-3 操作结果 Toast**：停止/重启结果使用平台 Toast 横幅（成功 tone、3 秒停留），不再随列表重扫而消失；操作在途去重。
- **P0-4 设置页补全 + 自动轮询 + 范围切换**：设置页补齐自动刷新间隔（关闭/2/5/10/30 秒离散档位，后端枚举校验）、默认范围、显示未知服务；面板按间隔自动重扫（面板关闭/切到设置 tab 即取消，与进行中的扫描不重叠）；范围分段控件（本次对话/当前工作区/本机，本机范围显示影响警示，受保护目标恒可见）；`恢复默认` 重置全部配置；配置说明修正为持久化路径。
- **P0-5 客户端类型化**：i18n 键域（`ConsoleKey`）与 DSH slot/locale 注册全链路类型化（缺键/多键/拼写错误=编译错误），翻译函数类型化。
- **依赖**：新增 devDeps `@deepseek-ai/dsh-tools`、`@deepseek-ai/dsh-client-ui-primitives`（`^0.2.0-rc.2`）；tsdown `external` 增加 `@deepseek-ai/*` 与 `cordis`，新入口文件显式加入 entry 列表。

## 0.6.0 (2026-09-30)

- **DSH 0.2.0 适配**：开发依赖升级到 `0.2.0-rc.2`（`dsh-client-locale` / `dsh-client-ui-conversation` / `dsh-client-ui-slots` / `dsh-host-webserver`）；`@deepseek-ai/cordis` peer/dev 范围改为 `~4.0.4`（0.2.0 平台包的 peer 要求）；`dsh.plugin.json` 的 `engines.dsh` 提升为 `>=0.2.0-rc.2`。
- **动态原型 Host 破坏性变更修复**：DSH 0.2.0 移除了 `ShellExecutor.run()/start()`，`dynamic/host.js` 的 `runCommand` 改用 `shell.execute()` + `execution.result()`；`shell.resolve()` 超时字段改为 `timeoutMs`；stdout/stderr 按 `CollectedOutput { text, truncated }` 读取（原先 `typeof res.stdout === 'string'` 分支永假，静态命令输出一直为空）。
- **构建配置对齐 0.2.0 module-table seed**：`tsdown.config.ts` 的 `PLATFORM_MODULES` 镜像 0.2.0 `staticModules`——新增 `@deepseek-ai/dsh-client-store`、`@deepseek-ai/dsh-client-ui-dockkit`，移除 0.2.0 中已不存在的 `dsh-client-web-react` / `dsh-client-ui-attachment` / `dsh-client-schema-form` / `dsh-client-runtime`。
- **清理**：移除未被使用 `@deepseek-ai/dsh-invariants` devDependency；同步 `manifest.json` 版本号（0.2.2 → 0.6.0，按 release checklist 四处同步）。

## 0.3.1 (2026-08-21)

- **README 中英文切换**：修复 README.md 中缺失的语言切换链接。
- **交互式演示**：新增 `demo/index.html`，提供无需安装的浏览器内 UI 体验。
- **文档更新**：README 中添加交互式演示链接。

## 0.3.0 (2026-08-21)

- **i18n 修复**：采用 `locale.register` + `locale.bind` 机制（对齐 dsh-workspace-explorer），支持 DSH 语言切换实时跟随。
- **UI 重设计**：面板改为抽屉式弹窗（动画 + 动态定位），Tab 栏（服务 / 设置），卡片式服务列表。
- **本地调试**：新增 `docs/local-debugging.md`，记录 symlink 链接本地插件到 3090 环境的方法。
- **API 直连**：客户端通过 `fetch` 直连 Host HTTP 路由，停止/重启操作不经过 LLM。
- **卡片优化**：内容自动换行，高度自适应，移除横向滚动条。

## 0.2.2 (2026-08-19)

- README 增加 License、npm、下载量、Awesome DSH Plugin 与最近提交徽章。
- 向 awesome-dsh-plugin 提交 Service Console 收录 PR。

## 0.2.1 (2026-08-19)

- 面板仅在打开时扫描，移除自动 / 定时刷新；保留手动刷新按钮。
- 语言跟随 DSH locale 自动切换，仅支持中文和英文，不再提供语言切换按钮。
- English README 改为纯英文内容。

## 0.2.0 (2026-08-19)

- 面板视觉重做：采用 DSH Web 风格的 graphite surface、token 化颜色、工具栏与 inspector detail card。
- 端口列表改为展示本机全部监听服务；归属仅作为安全提示，不再隐藏服务。
- 搜索继续支持服务名、PID、端口、命令与工作目录；保留停止前二次确认与 Host 侧安全校验。
- 补充响应式布局、键盘可见焦点与 reduced-motion 兼容。

## 0.1.0 (2026-08-17)

- **首个版本**：DSH 本地开发服务控制台（macOS/Linux）。
- 服务发现：监听 TCP 端口 → PID/PPID/命令/工作目录/进程组/启动时间（`lsof`/`ps` 批量命令，单目标失败不中断）。
- 归属模型：会话启动台账（`tools/result` 观察）→ `本次对话`；工作区推断 / 本机其他 / 未知 / 受保护 五级归属与证据链。
- 控制：进程组优雅停止（SIGTERM）、安全重启（台账启动命令）；二次确认；操作前重扫校验；错误码（`TARGET_GONE`/`UNKNOWN_OWNERSHIP`/`GRACEFUL_TIMEOUT`/`RESTART_UNSAFE` 等）。
- 安全：命令脱敏；未知/受保护只读；强制终止默认关闭；无隐式自动清理；配置持久化（`~/.dsh/plugins/dsh-service-console/config.json`）。
- 面板：会话头部入口 + `shell.overlay` 浮层；范围筛选（对话/工作区/本机）、搜索、详情证据、URL 打开、配置、zh/en、深浅主题、5s 自动轮询。
- 原生包：Host `webServer` JSON 路由（`/dsh-sc/api/*`，逐条注册）+ Client `__ModuleLoader__` bundle（id = 包名）。
- 测试：单元 7 项 + Host 集成 2 项（`node --test`）。

## 动态原型阶段（M1，未发布）

- `scdev-2` 动态插件迭代（pkg-2 → pkg-18）：ProcessInspector → ServiceRegistry → 台账/归属/脱敏 → 生命周期/API/配置 → 服务级面板（范围/搜索/配置/i18n）。
