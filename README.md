# DSH Service Console

**[English](README.md)** | [中文](README.zh.md)

<!-- badges:start -->
[![License](https://img.shields.io/github/license/Jiyr0119/dsh-service-console)](LICENSE)
[![npm](https://img.shields.io/npm/v/@jiyr0119/dsh-service-console)](https://www.npmjs.com/package/@jiyr0119/dsh-service-console)
[![npm downloads](https://img.shields.io/npm/dt/@jiyr0119/dsh-service-console)](https://www.npmjs.com/package/@jiyr0119/dsh-service-console)
![DSH](https://img.shields.io/badge/DSH-0.4.0--rc.1-4c8dff)
[![Awesome DSH Plugin](https://awesome-dsh-plugin.com/badge.svg)](https://awesome-dsh-plugin.com)
<!-- badges:end -->


<p align="center">
  ⭐ Drop a Star if it helped — it makes the author's day · <a href="https://github.com/Jiyr0119/dsh-service-console">★ Give a Star</a>
</p>

> A local development service console for DSH: discover listening ports, identify services related to the current conversation or workspace, and safely inspect, stop, or restart them.

Single-purpose plugin for the DeepSeek Harness web UI. When the model (or you) starts a local dev server (`npm run dev`, Vite, Next.js, Uvicorn, Express, Rust, …), Service Console shows it in one place: which ports it listens on, which command and working directory started it, whether it belongs to this conversation or workspace, and whether it is safe to stop or restart.

## Features

- **Discovery** — scans listening TCP ports and correlates PID, PPID, command, working directory, process group and start time (macOS/Linux). Service names are derived from the executable or App bundle (`postgres`, `rapportd`, `DeepSeek Harness`), never a raw path.
- **Ownership & risk** — five-level attribution: `This chat` (matched against the session launch ledger and narrowed to the calling session), `Workspace`, `Other local`, `Unknown`, `Protected`. The panel groups services by these levels; `Protected` is collected into one collapsed group so system processes never bury your dev servers.
- **Port board** — each listening port is a compact chip; click it to open `localhost:<port>`. Rows stay dense: readable name, port chips, PID and working directory on two lines.
- **Large lists** — each ownership group renders its first 40 rows and loads more on demand, so a machine with hundreds of listening ports still opens instantly.
- **Actionable errors & complete endpoints** — scan timeout / failure / permission errors each suggest a concrete next step; the inspector lists every listening endpoint (not just the first three chips), and auto-refresh pauses while the page is hidden.
- **Control** — graceful stop to the process group; restart replays the saved **argv** of the current chat's launch record (never `/bin/sh -c`). Every action is confirmed twice, the confirmation shows the full redacted command, and the Host re-validates process identity against the live process before signalling.
- **Safeguards** — before any signal (and again before SIGKILL) the Host re-checks `pid + lstart + uid` plus the command digest, and refuses a process-group action when any group member is protected; unknown, other-user and protected services are read-only; force-kill is off by default; no implicit auto-cleanup; commands, headers, URLs and ledger state are redacted.
- **All local services** — every listening service is still reachable: `Other local` and `Unknown` appear in the `This machine` scope, and `Protected` stays in its own collapsed group instead of flooding the workspace view.
- **Search, config, i18n** — search matches name, port, PID, command and path; empty and scan-failure states offer a next step (rescan, clear search, switch scope). Graceful timeout / force-kill settings, auto-refresh interval, and labels in all **8 DSH languages** (`zh en ja es fr de ru pt`) follow the active locale through the platform `t` seat.
- **Scanning** — opening the console fetches a snapshot; the refresh button rescans on demand, and an optional interval (off / 2 / 5 / 10 / 30 s) keeps the list live while the panel is open.
- **DSH-native inspector** — expanding a row shows command, working directory, PID/PGID/PPID, start time, service ID and the full ownership evidence trail. The launch command can be copied in one click.
- **Chat card + model tool** — a read-only `service_list` model tool with a bounded presentation payload and **fixed** attribution/protection labels only (no command, cwd or raw evidence), plus a settings page with its own navigation icon.
- **Trust model** — explicit `auth: 'required'` on every API route (DSH platform authentication + same-Host/Origin gate) **plus** a second loopback layer for stop / restart / config writes; see [Trust model & remote safety](#trust-model--remote-safety).

## Install

Native package (recommended):

```bash
dsh plugin --profile web add -w @jiyr0119/dsh-service-console@latest
```

Then refresh the DSH web UI. The console is a **right sidebar tab**; open it from:

- the **Start card** on the right sidebar guide page (`Service Console`),
- the **`⌘⇧S`** shortcut (macOS; `Ctrl+Shift+S` on Windows Web; rebindable in DSH's shortcut settings),
- the **“Background services” panel** above the composer once this chat has attributed services — stop/restart inline without a model turn,
- or the **`service_list` chat card** when the model lists services.

The conversation header no longer carries a permanent entry: it shares that row with the shipped plugin capsules and the console is already one tab away.

> Note: a plugin being listed in dsh-market/awesome does not mean its UI auto-appears — this package ships both Host routes and a browser bundle, so after `dsh plugin add` the panel is present. Works on macOS / Linux; Windows is not supported yet.

Requires DSH `^0.4.0-rc.1` (declared as `engines.dsh`; covers `0.4.0-rc.1`, later `0.4.0-rc.*` pre-releases, `0.4.0` and `0.4.x`; `0.3.x` and earlier are no longer supported) and Node.js `>=24.22.3`.

> Upgrading from 0.16.8 or earlier? Those releases targeted DSH `0.3.0-rc.x`; see the `0.16.9` entry in [CHANGELOG.md](./CHANGELOG.md) for the DSH `0.4.0-rc.1` adaptation (and [docs/0.3.0-rc-upgrade.zh.md](./docs/0.3.0-rc-upgrade.zh.md) for the earlier `0.2.2-rc.5` → `0.3.0-rc` migration).

## Live panel

![Service Console v0.16.2 live panel running in DSH 0.3.0-rc.3 (Chinese UI)](./assets/service-console-panel-0.16.2.png)

A real capture from the 0.16.2 release: **DSH 0.3.0-rc.3** web in an isolated profile, running
`@jiyr0119/dsh-service-console` **v0.16.2** (the 0.x.2 build) with the **Chinese UI**. This
1280×800 dark-theme capture shows the `服务控制台` tab in the right sidebar, scoped to
`当前工作区`: the scan summary (`3 项服务`, scanned at `10:14:27`) and the collapsed `受保护`
group with three protected services. The capture label in the lower-left corner names the plugin
and version; the panel follows DSH's UI language.

## Historical screenshots (legacy previews)

The three images below are earlier preview renders from the 0.16.2 release cycle — light-theme
component captures with fixture services, not live profile captures. They are kept for reference;
the current live capture is above.

![Service Console — grouped port board with click-to-open port chips](./assets/service-console-0.16.2.png)

The console is a right sidebar tab. Services are grouped by ownership (`This chat` / `Workspace` / `Other local` / `Unknown` / `Protected`) and rendered as dense rows: readable name, click-to-open port chips, PID and working directory. Protected processes are collapsed into a single group.

![Confirm bar showing the full redacted command before stopping or restarting](./assets/service-console-0.16.2-confirm.png)

Before a stop or restart the inline confirmation shows the complete redacted command that will be signalled or replayed; the inspector stays below it.

![Expanded inspector — command, working directory, process identity, start time and ownership evidence](./assets/service-console-0.16.2-detail.png)

Expand any row for the inspector: command (copy in one click), working directory, PID/PGID/PPID, start time, service ID and ownership evidence.

## Permissions & safety

### Trust model & remote safety

- **Two layers, both explicit.** Every `/dsh-sc/api/*` route is registered with explicit `auth: 'required'`, so DSH's own authentication and same-Host/Origin admission gate runs before any handler (authenticated callers are the owner principal; other principals are refused inside the plugin too). On top of that the plugin enforces a second layer: stop / restart / config writes refuse non-loopback socket addresses, and a missing or empty peer address is treated as **non-loopback** (fail-closed). `X-Forwarded-For`-style headers are never trusted. Helpers: `src/index.ts` (`isLoopbackCaller`, route registration) and the README of DSH's webserver policy.
- **Residual platform dependency — session binding (M12).** DSH exact HTTP routes receive a `PeerScope` (owner principal and connection id) but **no caller session id**. The plugin therefore validates the wire `sessionId` against the server-side session registry before using it: unknown, malformed or oversized ids degrade to *no session*, scan-cache keys are derived only from server-known sessions or a fixed `machine` bucket, and observed sessions are LRU-bounded. This prevents cache-key churn and cross-session *cache* mixing, but it cannot prove that the caller owns the supplied session; restart is additionally limited to services whose live command matches a ledger entry for that server-known session. Binding `sessionId` to the authenticated caller requires DSH to expose request-scoped session identity (for example on `PeerScope` or via a per-session route guard). Until then this is a documented **owner-only residual** (the same-origin client bundle is trusted under DSH's owner model).
- **Re-validation before every signal (M2).** The client never sends raw PIDs or shell commands; it targets a service ID. Before SIGTERM — and again before SIGKILL when force-kill is enabled — the Host re-runs `ps` and requires the same `pid + lstart + uid` and the same redacted **command digest** as the snapshot; the target must belong to the current user. If the target is a process group, the whole group is enumerated and the group action is **refused** when any member is protected: host PID, DSH web port, other-user/root process, snapshot-protected PID, system critical/binary/cwd, too many members or an unreadable group. A refused group is never downgraded to a single-PID kill.
- **Restart replays argv, not a shell (M3).** The launch ledger keeps a redacted command and an `argv` array only for commands with no shell syntax and no credentials. Restart requires a server-known session, a ledger entry for that session with a boundary-safe cwd inside, the running command digest equal to the ledger command, and an `argv` that exactly matches the recorded command; it then stops the old process and spawns the saved argv directly (`spawn(argv[0], argv.slice(1))`, detached, cwd = ledger cwd) — never `/bin/sh -c`. Shell syntax, credential-bearing commands, command mismatches, foreign-session records and tampered checkpoints are refused (`RESTART_UNSAFE` / `RESTART_MISMATCH`).
- **Redaction and model surface (M4).** Flag values (space or `=`/`:` separated), quoted multi-word values, env-style assignments (`*TOKEN`, `*SECRET`, `*PASSWORD`, `*KEY`, …), headers (`X-Api-Key`, `Authorization`, `Cookie`), non-JWT `Bearer`/`Basic`, URL userinfo, URL query credentials (`token`, `sig`, `X-Amz-Signature`, …) and JSON credential fields are redacted in command summaries, memory ledger and durable projection state. A redaction failure yields `[redacted]`, never the raw text. The `service_list` model tool returns only fixed attribution/protection labels — no command, cwd or raw evidence — and its `query` no longer matches commands or paths.
- **Bounds.** Request bodies are capped at 64 KiB (413); per-route token buckets rate-limit scans, mutations and config traffic; scan-cache keys are server-session derived and LRU-bounded; the config file is written atomically (`temp file + rename`, mode `0600`).
- **Not a general process manager.** System-critical, high-privilege, other-user, unknown and protected processes are read-only; graceful termination runs first and force-kill is opt-in.

## Docs

- [User guide](docs/user-guide.zh.md) · [兼容矩阵](docs/compatibility.zh.md) · [故障排查](docs/troubleshooting.zh.md)
- [Four surfaces: sidebar tab / background-services panel / chat card / shortcut](docs/DETAIL.md)

## Development

```bash
pnpm install
npm run typecheck
npm run build
npm test          # unit + integration tests (node --test)
```

## Testing

`npm test` builds once and runs the whole suite with Node's built-in test runner (`node --test`). No extra test framework is required.

| File | Type | What it covers |
| --- | --- | --- |
| `test/process-inspector.test.mjs` | Unit | Machine-readable `lsof`/`ps` parsing (incl. `u` uid and identity rows), cancellation of child processes, command redaction |
| `test/host-more.test.mjs` | Unit | Config schema/merge, ownership & ledger, lifecycle state machine (with identity re-validation), scan-failure error codes, service aggregation |
| `test/redaction.test.mjs` | Unit | Full redaction rule set (flags, env, headers, URL query, JSON), redaction-failure fallback, safe argv parsing/validation |
| `test/limits.test.mjs` | Unit | LRU set, token-bucket limiter, bounded cache, atomic `0600` config write, server-session resolution |
| `test/lifecycle-hardening.test.mjs` | Unit | M2 kill re-validation/group protection, M3 current-session + command-digest + argv replay, restart eligibility |
| `test/api-hardening.test.mjs` | Unit | Explicit `auth: 'required'`, 64 KiB body cap, rate limiting, principal/loopback guards |
| `test/ledger-projection.test.mjs` | Unit | Session-log reducer: settlement semantics, PTC events, caps, TTL, malformed state |
| `test/service-list-view.test.mjs` | Unit | Chat-card/pill projections, loopback URL allow-list, prototype-injection hardening |
| `test/snapshot-cache.test.mjs` | Unit | TTL, single-flight, stale-while-error, invalidation |
| `test/service-model.test.mjs` | Unit | Scope/group projections, display names, large-list paging, endpoint dedupe, scan-error hints, auto-scan scheduling |
| `test/i18n-dictionaries.test.mjs` | Unit | All 8 languages share one key set and identical placeholders per key |
| `test/plugin-metadata.test.mjs` | Unit | Locale meta, one-image detail documents, packaged `exports` for locale/icon |
| `test/hot-reload.test.mjs` | Unit | Duplicate registration / route / tool handling under hot double-load; loopback guard; config route |
| `test/protection.test.mjs` | Unit | Protected-process classification and snapshot integration |
| `test/locale-race.test.mjs` | Unit | Locale service arriving late, double-load disposal order, provider restart |
| `test/service-tool.test.mjs` | Unit | `service_list` schema, filtering, rendered text, presentation payload |
| `test/integration.test.mjs` | Integration | Real system commands + temporary HTTP servers; real M2 identity re-validation and group stop, signals only to test-owned processes |

`scripts/gui-smoke.mjs` (`npm run smoke:gui`) is the release gate: it boots a real DSH web profile in an isolated `DSH_HOME`, installs the packed tarball, and drives Chromium to assert activation, the projection registration, the tab, a real scan, tablist/tabpanel + heading semantics, computed text contrast, paging, fail-closed rows, the full-command confirmation bar, the public close event and the dock stop path.

```bash
npm test                                   # full suite
npm run build && node --test test/process-inspector.test.mjs   # run a single file
```

Unit tests import the built output under `lib/`, so the sources must be compiled first — `npm test` handles this automatically.

<!-- family:start -->
## More DSH plugins by @jiyr0119

GitHub · npm:

- [Mission Deck](https://github.com/Jiyr0119/dsh-mission-deck) · [npm](https://www.npmjs.com/package/@jiyr0119/dsh-mission-deck) — session-level mission card: freeze acceptance, record evidence, stale checks, verified close
- [Workspace Explorer](https://github.com/Jiyr0119/dsh-workspace-explorer) · [npm](https://www.npmjs.com/package/@jiyr0119/dsh-workspace-explorer) — right-sidebar file tree, search, @ references and conflict-checked editing
- [Git Review](https://github.com/Jiyr0119/dsh-git-review) · [npm](https://www.npmjs.com/package/@jiyr0119/dsh-git-review) — right-sidebar per-file diff and hunk staging
- [Write Gate](https://github.com/Jiyr0119/dsh-write-gate) · [npm](https://www.npmjs.com/package/@jiyr0119/dsh-write-gate) — human approval before write/edit/apply_patch runs
- [Plugin Starter](https://github.com/Jiyr0119/dsh-plugin-starter) · [npm](https://www.npmjs.com/package/@jiyr0119/dsh-plugin-starter) — native plugin Host/Client scaffold with build and test tooling
<!-- family:end -->

## License

MIT
