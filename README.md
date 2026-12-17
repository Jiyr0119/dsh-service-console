# DSH Service Console

**[English](README.md)** | [中文](README.zh.md)

[![License](https://img.shields.io/github/license/Jiyr0119/dsh-service-console)](LICENSE)
[![npm](https://img.shields.io/npm/v/@jiyr0119/dsh-service-console)](https://www.npmjs.com/package/@jiyr0119/dsh-service-console)
[![npm downloads](https://img.shields.io/npm/dt/@jiyr0119/dsh-service-console)](https://www.npmjs.com/package/@jiyr0119/dsh-service-console)
[![Awesome DSH Plugin](https://awesome-dsh-plugin.com/badge.svg)](https://awesome-dsh-plugin.com)
[![Last commit](https://img.shields.io/github/last-commit/Jiyr0119/dsh-service-console)](https://github.com/Jiyr0119/dsh-service-console)
[![GitHub stars](https://img.shields.io/github/stars/Jiyr0119/dsh-service-console?style=social)](https://github.com/Jiyr0119/dsh-service-console/stargazers)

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
- **Control** — graceful stop to the process group, restart with a safe saved launch command. Every action is confirmed twice and re-validated against the current snapshot.
- **Safeguards** — PID-reuse / fingerprint checks before any signal; unknown and protected services are read-only; force-kill is off by default; no implicit auto-cleanup; command output is redacted.
- **All local services** — every listening service is still reachable: `Other local` and `Unknown` appear in the `This machine` scope, and `Protected` stays in its own collapsed group instead of flooding the workspace view.
- **Search, config, i18n** — search matches name, port, PID, command and path; empty and scan-failure states offer a next step (rescan, clear search, switch scope). Graceful timeout / force-kill settings, auto-refresh interval, and labels in all **8 DSH languages** (`zh en ja es fr de ru pt`) follow the active locale through the platform `t` seat.
- **Scanning** — opening the console fetches a snapshot; the refresh button rescans on demand, and an optional interval (off / 2 / 5 / 10 / 30 s) keeps the list live while the panel is open.
- **DSH-native inspector** — expanding a row shows command, working directory, PID/PGID/PPID, start time, service ID and the full ownership evidence trail. The launch command can be copied in one click.
- **Chat card + model tool** — a read-only `service_list` model tool with a bounded presentation payload, plus a settings page with its own navigation icon.
- **Remote-safe** — stop / restart / config writes refuse non-loopback callers, so exposing the Web UI on a network interface never exposes a process killer.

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

Requires DSH `^0.3.0-rc.1` (declared as `engines.dsh`; the `0.3.0` line, including `rc.2`/`rc.3` and the final release) and Node.js `>=24.22.3`.

> Upgrading from 0.13.x? That release targeted the `0.2.2-rc.5` line. See [docs/0.3.0-rc-upgrade.zh.md](./docs/0.3.0-rc-upgrade.zh.md) for what changed.

## UI preview

![Service Console — grouped port board with click-to-open port chips](./assets/service-console-0.15.0.png)

The console is a right sidebar tab. Services are grouped by ownership (`This chat` / `Workspace` / `Other local` / `Unknown` / `Protected`) and rendered as dense rows: readable name, click-to-open port chips, PID and working directory. Protected processes are collapsed into a single group.

![Expanded inspector — command, working directory, process identity, start time and ownership evidence](./assets/service-console-0.15.0-detail.png)

Expand any row for the inspector: command (copy in one click), working directory, PID/PGID/PPID, start time, service ID and ownership evidence.

## Permissions & safety

- The client never sends raw PIDs or shell commands; it targets a service ID and the Host re-validates PID / start time / fingerprint before acting.
- Graceful termination first (SIGTERM to the process group); SIGKILL only when explicitly enabled and confirmed.
- Sensitive tokens/passwords in command summaries are redacted.
- This plugin is **not** a general process manager: system-critical, high-privilege, unknown and protected processes are read-only.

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
| `test/process-inspector.test.mjs` | Unit | Machine-readable `lsof`/`ps` parsing, cancellation of child processes, command redaction |
| `test/host-more.test.mjs` | Unit | Config schema/merge, ownership & ledger, lifecycle state machine, scan-failure error codes, service aggregation |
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
| `test/integration.test.mjs` | Integration | Real system commands + a temporary HTTP server; signals only to test-owned processes |

`scripts/gui-smoke.mjs` (`npm run smoke:gui`) is the release gate: it boots a real DSH web profile in an isolated `DSH_HOME`, installs the packed tarball, and drives Chromium to assert activation, the projection registration, the tab, a real scan, the tablist semantics and the public close event.

```bash
npm test                                   # full suite
npm run build && node --test test/process-inspector.test.mjs   # run a single file
```

Unit tests import the built output under `lib/`, so the sources must be compiled first — `npm test` handles this automatically.

## License

MIT
