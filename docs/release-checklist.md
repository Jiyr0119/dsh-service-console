# npm 发布 checklist（T3-3）

> 2FA 的 OTP 为 30 秒一次性验证码，必须在发布那一刻输入，不能当作可异步转交事项。
> 版本同步两处：`package.json` / `CHANGELOG.md`。
> （0.8.0 起 `dsh.plugin.json` / `manifest.json` 已删除——DSH 0.2.2-rc.5 只读 `package.json`，
> 见 `docs/rc5-upgrade-review.zh.md` §A9。兼容性范围改由 `package.json` 的 `engines.dsh` 声明。）

## 发布前验证（缺一不可）

- [x] Node.js ≥ 24.22.3（DSH 0.3.0-rc 起的最低 24.x；CI 用 Node 24）
- [x] `pnpm run typecheck`
- [x] `pnpm run build`（Host ESM + Client `__ModuleLoader__` bundle）
- [x] `pnpm test`
- [x] `npm pack --dry-run`：tarball 含 `lib/`、`cordis.patch.yml`、`locale/*.json`、`icon.svg`、`docs/`、`README*`、`LICENSE`
- [x] preflight 组合解析（临时 profile add + dump-config，已清理）
- [ ] 真实 DSH Web profile 挂载验证（header 入口、面板、`/dsh-sc/api/*`、硬刷新）

## 发布步骤

```bash
# 1) 版本 bump（两处同步）
npm version patch -m "chore: v0.8.0"
# 手动同步 CHANGELOG.md 的版本号

# 2) 构建 + 发布
pnpm run build
npm publish        # 需要 OTP（2FA）

# 3) Git
git add .
git commit -m "feat: ..."
git push
git tag v0.8.0 && git push origin v0.8.0

# 4) GitHub Release
gh release create v0.8.0 --title "v0.8.0" --notes "..."

# 5) 冒烟：临时 profile 安装新版本
dsh plugin --profile smoke add -w "@jiyr0119/dsh-service-console@latest"
dsh --profile smoke --dump-config >/dev/null && echo OK
rm -rf "$HOME/.dsh/profiles/smoke"
```

## keywords（可检索事实描述）

`deepseek-harness` · `cordis` · `dsh-plugin` · `local-dev-server` · `port-manager`

## 发布顺序（完整）

功能完成 → typecheck/build/pack → preflight + 真实 Web 验证 → 版本与 CHANGELOG 同步 → commit/tag/push → npm publish → GitHub Release → 干净安装冒烟 → awesome issue/PR（T3-5）。
