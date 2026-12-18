# dsh-service-console 路线图

> 基线：**v0.16.2**（2026-12-18 工作版本，待发布）+ **DSH 0.3.0-rc.3**
> 上游依据：`docs/0.3.0-rc-upgrade.zh.md`（DSH 0.3.0-rc 兼容性审计与实施状态）
> 本文件是「接下来做什么、为什么、怎么验收」的唯一来源；`PRD.zh.md` 保留产品定义，`TASKS.zh.md` 保留历史任务。

---

## 0. 当前基线

| 维度 | 现状 |
|---|---|
| 版本 | 0.16.2（`engines.dsh: ^0.3.0-rc.1`，Node ≥ 24.22.3） |
| 测试 | 197 个用例：纯函数（发现/归属/脱敏/保护/argv）→ 契约（真实 `ToolExecution`、slot props、loopback、路由加固、生命周期）→ 集成（真实 `lsof` + 临时 HTTP server + 真实进程组停止/竞态拒绝） |
| 客户端面 | 右侧栏页面型 tab（`sidebarRightTabs` + `sidebar.right.pane.tab`/`.title`）、`conversation.session.header.utilities`（入口）、`settings.section` + `settings.section.icon`（设置页） |
| 宿主面 | 6 条 `webServer` JSON 路由（scan/detail/stop/restart/config/actions）、1 个只读模型工具 `service_list`、`tools/result` 台账监听、配置持久化 |
| 已知缺口 | 卡片的**真实运行时**尚未验证（隔离 smoke home 无模型凭据，无法产生工具调用）；无 composer 常驻 pill；Windows 不支持；7 种语言缺词典 |

v0.8.0 的关键成果是两个**静默真 bug** 的修复（台账读错字段导致「重启」从未可用；面板定位测 `display:contents` 锚点），以及把整条工具链对齐 rc.5。

---

## 1. 产品定位与原则

**一句话**：DSH 里「本机开发服务」的发现、归属与安全生命周期面板。

**原则（不随版本漂移）**

1. **只读优先**：默认只读，变更操作必须二次确认 + 受保护判定 + 来源校验。
2. **受保护进程永不操作**：系统关键进程、root 进程、DSH 自身端口/宿主进程。
3. **不做通用进程管理器**：只覆盖「开发服务」这一窄场景，其余交给系统工具。
4. **模型不给杀进程能力**：`service_list` 永远只读；生命周期只走 UI/API。
5. **不自建 UI 词表**：能用 `@deepseek-ai/dsh-client-ui-primitives` 就不手写，减少每次 DSH 升级的漂移面。
6. **质量门**：`typecheck` + `build` + `test` 全绿 **且** 真机 GUI 验收；每次 DSH 新 rc 走一遍兼容审计。

---

## 2. 版本线路

### 2.1 0.9.0 — UI 收口（视觉与交互对齐平台）

**目标**：把「自造浮层抽屉」升级为平台原生面板，消灭所有自造 UI 与模块级可变状态。

| ID | 项 | 内容 | 价值 | 成本 | 风险 |
|---|---|---|---|---|---|
| M1 | 右侧栏 tab 迁移 ✅ **已完成** | `ctx.sidebarRightTabs.register` + `sidebar.right.pane.tab`/`.title` + 引导页入口；抽屉/`measurePopup`/全局 store/重复设置 tab 全部删除；开合与持久化交还侧栏 | 可拖宽/停靠/按会话记忆/键盘可达；删掉插件指南禁止的「读其他插件 DOM 估位置」 | L | 中（结构性） |
| M2 | `service_list` 聊天卡片 ✅ **已完成（运行时待真机验证）** | `tool.call.toolview` keyed `service_list`：服务行（归属徽标/端口/URL/受保护）+ 行内停止/重启（同一守卫与二次确认）+ 打开控制台；纯投影层防御坏 meta 与旧回放 | 模型的服务清单从文本墙变成可操作卡片，零跳转第二入口 | M | 中（已用纯函数 + 回退路径消化） |
| M3 | composer 常驻 pill ✅ **已完成（运行时待真机验证）** | `conversation.composer.dock`：仅当本会话有归属服务时出现「2 services · :3000, :5173」 | 起服务的那一刻就可见，无需开面板 | S–M | 低（无归属时隐藏） |
| M4 | 采用 primitives ✅ **已完成** | 已采用 `SegmentedControl`/`Input`/`Switch`/`Tag`/`StateDot`/`Pill`/`Button`/`DisclosureRow`；`RiskConfirmation`/`SettingsForm`/`useClipboardCopy` 评估后**不采用**（确认交互保持行内、设置页已有表单、无复制需求） | 焦点环/键盘模式/主题 token 自动对齐，升级漂移面归零 | M | 中（先小步替换单个组件） |
| M5 | 无障碍与主题收口 ✅ **已完成（AA 基线，axe 审计待补）** | 键盘可达、可见焦点、`prefers-reduced-motion`、深浅色 token、对比度 ≥ 4.5:1（WCAG 2.2 AA） | 与官方插件一致的可访问性 | S | 低 |

**验收**：真机清单（中/英 × 深/浅 × 125% 缩放；macOS 拖拽区；Esc 关闭；焦点回归；面板打开时列表自动刷新不叠定时器）；`grep` 确认 `src/` 不再出现其他插件的 DOM 选择器；无模块级可变状态。
**建议**：M1 与 M15（自动烟测）**配对做**——结构性改动没有自动验收就是赌博。

### 2.2 0.10.0 — 运行时健壮性

| ID | 项 | 内容 | 价值 | 成本 |
|---|---|---|---|---|
| M6 | 可取消扫描 + `timeoutMs` ✅ **已完成** | `execFile` + `AbortSignal` 替换 `execFileSync`；给 `service_list` 声明 `timeoutMs` | 面板 8s 超时、模型取消都能真正中止子进程 | M |
| M7 | 扫描性能 ✅ **已完成（3 条机器可读命令 + 缓存；0.16.0 起超大列表分组分页，首屏每组 40 行、按需加载）** | `lsof -F` 机器可读输出、`ps` 合并调用、结果缓存 + 去抖；>200 服务分页渲染 | 大机器不卡（当前每次 4 次进程调用） | M |
| M8 | 配置体系 ✅ **已完成（`Config` schema + 合并顺序；Settings 表单写入未接）** | 导出 Schemastery `Config`（rc.5 插件契约）替换手写 `validateConfigPatch`；配置迁到 profile 作用域存储 | 得到平台级校验/默认值/文档 | S–M |
| M9 | 错误分类统一 ✅ **已完成（scanError + HTTP 映射；词典保留码未全部产生）** | 错误码 → 词典键全量覆盖；补 `SCAN_FAILED`/`PERMISSION_DENIED` 真实路径 | 用户看到的是「为什么」而不是 `INTERNAL` | S |
| M10 | 台账持久化 ✅ **已完成（session projection；fork/重启语义按契约实现，真机验证待补）** | 用 `ctx.sessionProjections` 单元替代内存台账 | fork/重启后归属仍正确 | M |

**验收**：注入式故障（lsof 超时、部分输出、权限拒绝、进程刚退出）全部有确定行为；500 服务扫描 < 300ms；`service_list` 取消在 1s 内返回。

### 2.3 0.11.0 — 生态与可发现性

| ID | 项 | 内容 |
|---|---|---|
| M11 | 8 语言词典 ✅ **已完成** | `zh/en/ja/es/fr/de/ru/pt`（rc.5 内置语言集），可分批 |
| M12 | 插件详情页 ✅ **已完成（渲染待真机）** | `meta.detail` + 单图 preview；刷新 README 截图/GIF（当前 gif 还是 0.2.0） |
| M13 | 文档 ✅ **已完成** | 用户指南、故障排查、**兼容矩阵**（DSH 版本 × 平台） |
| M14 | 分发 ✅ **材料已更新（外部提交待执行）** | awesome-dsh-plugin / dsh-market 提交更新，keywords 复核 |

### 2.4 1.0.0 — 稳定契约

| ID | 项 | 内容 |
|---|---|---|
| M15 | GUI 自动烟测 ✅ **已完成（`npm run smoke:gui`）** | Playwright + 隔离 `DSH_HOME` + 临时 web profile + 打包安装：插件激活 / 面板 / 真实扫描 / 服务行 / 设置页 / Esc / console error。CI 待接入 |
| M16 | 兼容矩阵 CI | Node 24 × {macOS, Linux} × DSH {rc.5, 下一个 rc}；**并把 `npm run smoke:gui` 接进 GitHub Actions**（需 `npx playwright install --with-deps chromium`） |
| M17 | API 稳定性 | 路由/工具/配置 schema 版本化；破坏性变更走 minor + 迁移说明 |
| M18 | Windows | 评估 `Get-NetTCPConnection` / PowerShell 实现，或明确写进 non-goal |
| M19 | 安全复审 | 路由鉴权（loopback 已完成）、命令注入面（`shellQuote` 全路径）、配置文件写入权限 |

---

## 3. 跨版本工程项

- **DSH 升级流程**：新 rc 发布 → 复用 `docs/rc5-upgrade-review.zh.md` 的模板（升级指南全量 + 平台 API 对照 + 依赖升级 + 真机验收）→ 产出审计 + 一个 minor。
- **测试金字塔**：纯函数单测 → 契约测试（真实 `ToolExecution` / slot props / 路由信源）→ 集成（真实 `lsof` + 临时 HTTP server）→ GUI 自动烟测（M15）。新功能必须补「真实形状」用例，禁止只用自己的假对象自证（v0.8.0 的两个 bug 就是这么漏掉的）。
- **发布**：已自动化（tag → GitHub Release → trusted publishing + Sigstore provenance）；待补 release notes 模板与「发布后冒烟」脚本化。
- **依赖策略**：`@deepseek-ai/*` 跟随 rc 精确钉；每版更新 `engines.dsh`；`peerDependencies` 与 `devDependencies` 双写运行时包。

---

## 4. 非目标（明确不做）

- 通用进程管理器 / 自动清理 / 强杀受保护进程。
- 把 stop/restart 暴露给模型（安全边界）。
- 多机 / 远程服务管理（超出「本地」定位）。
- 自建 UI 组件库（改用 primitives）。
- 在 1.0 之前承诺跨大版本 API 稳定。

---

## 5. 决策记录（2026-11-28 已拍板）

| # | 问题 | 决定 | 对路线的影响 |
|---|---|---|---|
| 1 | 右侧栏迁移是否接受「console 变 session 作用域」 | **接受，按方案迁移** | M1 直接替换 `shell.overlay` 抽屉；`settings.section` 保持全局（无会话也能改配置） |
| 2 | 台账迁到 session projection | **值得做** | M10 从「评估」提升为必做项，进 0.10.0 |
| 3 | Windows 支持 | **进 1.0 范围** | M18 从「评估/可能 non-goal」提升为 1.0 必做交付；需 `Get-NetTCPConnection`/PowerShell 实现 + Win 平台 CI |
| 4 | 发布节奏 | **等 M15 自动烟测落地后再发 0.9.0** | M15 成为 0.9.0 的**发布门禁**：没有 GUI 自动烟测绿，不发版 |
| 5 | 功能边界（一键启动/命令收藏） | **按推荐：不做** | 保持「观察者 + 生命周期」定位；README/ROADMAP 的非目标中明确写出 |

影响后的执行顺序（M15 前移到最前、M18 进 1.0 必做）：

```
0.9.0:  M15(自动烟测=发布门禁) → M1(右侧栏) → M2(卡片) → M3(pill) → M4(primitives) → M5(a11y)
0.10.0: M8(Config schema) → M6(可取消) → M7(性能) → M9(错误) → M10(projection 台账)
0.11.0: M13(文档/矩阵) → M11(8 语言) → M12(详情页) → M14(分发)
1.0.0:  M16(矩阵 CI) → M17(稳定性) → M18(Windows) → M19(安全复审)
```

## 6. 推荐执行顺序

```
0.9.0:  M15(自动烟测) → M1(右侧栏) → M2(卡片) → M3(pill) → M4(primitives) → M5(a11y)
0.10.0: M8(Config schema, 顺手) → M6(可取消) → M7(性能) → M9(错误) → M10(评估)
0.11.0: M13(文档/矩阵) → M11(8 语言) → M12(详情页) → M14(分发)
1.0.0:  M16(矩阵 CI) → M17(稳定性) → M18(Windows 决策) → M19(安全复审)
```

理由：先把「改 UI 不会瞎」这个前置条件补上（M15），再做结构性迁移（M1），其余按依赖与成本递增；配置体系（M8）成本最低、长期收益最高，随手做掉。


---

## 9. 0.12.0 追加（入口收敛）

- 移除会话头部常驻「服务」入口（与官方插件胶囊共用一行），改为右侧栏 Start 卡片 + `⌘⇧S` / `Ctrl+Shift+S` 快捷键；pill 与聊天卡片不变。
- 原 A10（快捷键命令）随之落地；GUI 门禁新增「Start 卡片」与「快捷键」两条真实路径断言（10/10）。
- 评审抓到的注册陷阱：Web + Linux 只允许少数组合键，声明 `web:linux` 默认值会让整条快捷键注册被 registry 拒绝——默认不绑定，注册失败只告警。

---

## 10. 0.13.0 追加（对话内后台服务）

- 常驻 pill 升级为 `conversation.input.dock` 的「后台服务」面板：本会话启动的服务直接出现在对话里，行内停止/重启直连 Host 路由，不产生模型回合、不消耗 token。
- `panel.title` 8 语言本地化（zh：服务控制台）；GUI 门禁切到 zh-CN 并新增 dock 停服务链路（11/11）。
- 已知边界：dock 只显示 `conversation-confirmed`（本会话台账归属）；外部终端启动的服务仍只在完整面板的 workspace/machine 范围可见。

---

## 11. 0.16.0 追加（展示元数据统一 + 大列表分页）

- **展示元数据**：`icon.svg` 并入五枚插件统一家族（36×36、2px 圆头墨线、品牌蓝提示符、状态绿圆点）；8 个 locale 的 `meta.description` 按「做什么 / 在哪找 / 数据与平台边界」统一重写；DETAIL 文档改为引用同目录 `preview.svg` 并满足 640×300、无文字、内容距边 ≥32。
- **M7 残余项收口**：控制台每组首屏只渲染 40 行，组头保留真实总数，底部「还有 N 项…」按需加载下一页；不引入新依赖，保留可变行高与键盘焦点稳定性。
- **体验打磨**：扫描失败按错误码给出下一步；检查器列出全部监听端点；页面隐藏时暂停自动轮询、回到前台补扫。
- **验收**：`typecheck` / `build` / 单测 117/117；元数据规范由单测锁定。仍未完成的 M7 项只剩「真机 500 服务规模下的扫描耗时」人工测量。

---

## 12. 0.16.2 追加（安全纵深收尾 + AA 对比度 / 面板语义）

- **M2/M3/M4/L11**：kill 前复核 `pid + lstart + uid` 与命令摘要、进程组含受保护成员拒绝整组、其他用户进程只读；重启只重放当前会话一致命令的安全 argv（`spawn` 直放，无 `/bin/sh -c`），确认条展示完整命令；脱敏规则补齐 flag/环境式赋值/头字段/URL query/JSON，台账与 projection 不落原文；`service_list` 只回传固定标签、不回传命令/cwd/证据原文；全部路由显式 `auth: 'required'`，回环缺失地址 fail-closed。
- **L8/L9**：64 KiB 请求体上限、令牌桶限流、服务端会话缓存键 + 有界 LRU、`observedSessions` LRU、配置原子写 `0600`。
- **M12**：评估结论为平台 exact 路由不暴露请求方会话；已做服务端已知会话校验/缓存键隔离/重启会话内校验，绑定残余与平台依赖写入 README 与兼容矩阵。
- **AA / UX**：11px 链接/端口 hover、告警图标、归属圆点与结果字形对比度；tabpanel `aria-controls`/`aria-labelledby` 对齐并删除空隐藏面板；面板补 `h2`。
- **验收**：typecheck/build 0 错、单测 197/197、GUI 烟测 17/17（含真实计算对比度与完整命令确认条断言）。
