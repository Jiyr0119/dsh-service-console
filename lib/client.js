window.__ModuleLoader__.load({
	id: "@jiyr0119/dsh-service-console",
	factory: (require) => {
		var module = { exports: {} };
		module.exports;
		// \0rolldown/runtime.js
		var __create = Object.create;
		var __defProp = Object.defineProperty;
		var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
		var __getOwnPropNames = Object.getOwnPropertyNames;
		var __getProtoOf = Object.getPrototypeOf;
		var __hasOwnProp = Object.prototype.hasOwnProperty;
		var __copyProps = (to, from, except, desc) => {
			if (from && typeof from === "object" || typeof from === "function") for (var keys = __getOwnPropNames(from), i = 0, n = keys.length, key; i < n; i++) {
				key = keys[i];
				if (!__hasOwnProp.call(to, key) && key !== except) __defProp(to, key, {
					get: ((k) => from[k]).bind(null, key),
					enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable
				});
			}
			return to;
		};
		var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(isNodeMode || !mod || !mod.__esModule || !__hasOwnProp.call(mod, "default") ? __defProp(target, "default", {
			value: mod,
			enumerable: true
		}) : target, mod));
		let react = require("react");
		react = __toESM(react, 1);
		let _deepseek_ai_dsh_client_ui_primitives = require("@deepseek-ai/dsh-client-ui-primitives");
		let react_jsx_runtime = require("react/jsx-runtime");
		// \0dsh-css:/Users/jonathan/workspaceforme/dsh-service-console/src/client/service-console.module.css.mjs
		const css$1 = ".citwcW_console{height:100%;min-height:0;color:var(--dsw-alias-label-primary,#e8e8e8);--dsh-scrollbar-thumb:var(--dsw-alias-scrollbar-bg-l2,#80808066);--dsh-scrollbar-thumb-hover:var(--dsw-alias-scrollbar-hover-l2,#80808099);flex-direction:column;font:13px/1.45 -apple-system,BlinkMacSystemFont,Segoe UI,PingFang SC,Microsoft YaHei,sans-serif;display:flex;overflow:hidden}.citwcW_toolbar{flex:none;align-items:center;gap:8px;padding:10px 12px 6px;display:flex}.citwcW_scroll{flex:1;min-height:0;padding-bottom:12px;overflow:hidden auto}.citwcW_scroll::-webkit-scrollbar{width:6px}.citwcW_scroll::-webkit-scrollbar-thumb{background:var(--dsh-scrollbar-thumb);border-radius:3px}.citwcW_scroll::-webkit-scrollbar-thumb:hover{background:var(--dsh-scrollbar-thumb-hover)}.citwcW_scroll::-webkit-scrollbar-track{background:0 0}.citwcW_headerBtn{border:1px solid var(--dsw-alias-border-l2,#8080804d);height:28px;color:var(--dsw-alias-label-secondary,#9a9a9a);font:inherit;cursor:pointer;background:0 0;border-radius:8px;align-items:center;gap:5px;padding:0 10px;font-size:12px;transition:color .1s,background .1s,border-color .1s;display:inline-flex}.citwcW_headerBtn:hover{color:var(--dsw-alias-label-primary,#e8e8e8);background:var(--dsw-alias-interactive-bg-hover,#80808024);border-color:var(--dsw-alias-border-l1,#80808066)}.citwcW_headerBtn:focus-visible{outline:2px solid var(--dsw-alias-state-business-primary,#4176e6);outline-offset:1px}.citwcW_icoBtn{width:26px;height:26px;color:var(--dsw-alias-label-secondary,#9a9a9a);cursor:pointer;background:0 0;border:0;border-radius:7px;flex:none;justify-content:center;align-items:center;margin-left:auto;display:inline-flex}.citwcW_icoBtn:hover{background:var(--dsw-alias-interactive-bg-hover,#80808024);color:var(--dsw-alias-label-primary,#e8e8e8)}.citwcW_filterRow{align-items:center;gap:6px;padding:12px 16px 6px;display:flex}.citwcW_filter{flex:1;min-width:0}.citwcW_filterClear{color:var(--dsw-alias-label-secondary,#9a9a9a);cursor:pointer;background:0 0;border:0;border-radius:6px;flex:none;justify-content:center;align-items:center;width:26px;height:26px;display:inline-flex}.citwcW_filterClear:hover{color:var(--dsw-alias-label-primary,#e8e8e8);background:var(--dsw-alias-interactive-bg-hover,#8080801f)}.citwcW_hintLine{color:var(--dsw-alias-label-secondary,#9a9a9a);align-items:center;gap:6px;padding:4px 18px 8px;font-size:11.5px;display:flex}.citwcW_hintWarn{color:var(--dsw-alias-state-warn-primary,#e7b85d)}.citwcW_row{border:1px solid var(--dsw-alias-border-l3,#80808026);background:var(--dsw-alias-bg-layer-1,#ffffff08);border-radius:12px;margin:0 12px 8px;padding:12px 16px;transition:background .12s,border-color .12s}.citwcW_row:hover{background:var(--dsw-alias-interactive-bg-hover,#80808014);border-color:var(--dsw-alias-border-l2,#80808040)}.citwcW_rowMain{flex-wrap:wrap;align-items:center;gap:8px;min-width:0;display:flex}.citwcW_rowDot{flex-shrink:0;font-size:8px;line-height:1}.citwcW_rowName{letter-spacing:-.01em;word-break:break-word;font-size:13px;font-weight:600}.citwcW_rowMeta{color:var(--dsw-alias-label-secondary,#9a9a9a);font-variant-numeric:tabular-nums;word-break:break-all;font-size:11.5px}.citwcW_rowSub{color:var(--dsw-alias-label-secondary,#9a9a9a);word-break:break-all;margin-top:4px;font-size:11.5px;line-height:1.4}.citwcW_spacer{flex:1}.citwcW_rowBtn{border:1px solid var(--dsw-alias-border-l2,#8080804d);height:24px;color:var(--dsw-alias-label-secondary,#9a9a9a);font:inherit;cursor:pointer;background:0 0;border-radius:6px;flex:none;justify-content:center;align-items:center;padding:0 7px;font-size:11px;transition:color .1s,background .1s;display:inline-flex}.citwcW_rowBtn:hover{color:var(--dsw-alias-label-primary,#e8e8e8);background:var(--dsw-alias-interactive-bg-hover,#8080801f)}.citwcW_rowAct{color:var(--dsw-alias-label-secondary,#9a9a9a);border-radius:5px;flex:none;justify-content:center;align-items:center;width:22px;height:22px;text-decoration:none;transition:color .1s,background .1s;display:inline-flex}.citwcW_rowAct:hover{color:var(--dsw-alias-state-business-primary,#4176e6);background:var(--dsw-alias-interactive-bg-hover,#8080801f)}.citwcW_confirmRow{background:color-mix(in srgb, var(--dsw-alias-state-warn-primary,#e7b85d) 8%, transparent);border:1px solid color-mix(in srgb, var(--dsw-alias-state-warn-primary,#e7b85d) 15%, transparent);border-radius:10px;flex-wrap:wrap;align-items:center;gap:6px;margin-top:10px;padding:10px 12px;display:flex}.citwcW_confirmTxt{min-width:0;color:var(--dsw-alias-label-secondary,#b0b3ba);flex:1;font-size:12px}.citwcW_detailBox{border:1px solid var(--dsw-alias-border-l2,#8080804d);background:var(--dsw-alias-bg-layer-1,#00000026);box-shadow:inset 3px 0 0 var(--dsw-alias-state-business-primary,#4176e6);border-radius:10px;margin-top:10px;padding:14px}.citwcW_detailHead{justify-content:space-between;align-items:center;margin-bottom:12px;font-size:12px;font-weight:600;display:flex}.citwcW_detailAccent{color:var(--dsw-alias-state-business-primary,#4176e6);letter-spacing:.12em;text-transform:uppercase;font-size:9px;font-weight:650}.citwcW_detailGrid{grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;display:grid}.citwcW_detailGrid>div{flex-direction:column;gap:3px;min-width:0;display:flex}.citwcW_detailLabel{color:var(--dsw-alias-label-secondary,#9a9a9a);letter-spacing:.06em;text-transform:uppercase;font-size:10.5px;font-weight:600}.citwcW_detailGrid code{overflow-wrap:anywhere;word-break:break-all;color:var(--dsw-alias-label-primary,#d8d9dc);font:11px/1.4 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace}.citwcW_evidenceBlock{border-top:1px solid var(--dsw-alias-border-l3,#80808026);margin-top:14px;padding-top:12px;overflow:hidden}.citwcW_evidenceItem{color:var(--dsw-alias-label-secondary,#8a8d95);gap:6px;margin-top:5px;font-size:11px;line-height:1.4;display:flex}.citwcW_evidenceArrow{color:var(--dsw-alias-state-business-primary,#4176e6);flex:none;font-size:10px}.citwcW_note{color:var(--dsw-alias-label-secondary,#9a9a9a);align-items:center;gap:8px;padding:6px 16px;font-size:12px;display:flex}.citwcW_noteErr{color:var(--dsw-alias-label-secondary,#9a9a9a);border-left:2px solid var(--dsw-alias-state-error-primary,#e5484d);padding:6px 16px;font-size:12px}.citwcW_noteWarn{color:var(--dsw-alias-label-secondary,#9a9a9a);border-left:2px solid var(--dsw-alias-state-warn-primary,#e7b85d);padding:6px 16px;font-size:12px}.citwcW_okText{color:var(--dsw-alias-label-secondary,#9a9a9a);border-left:2px solid var(--dsw-alias-state-success-primary,#55d187);margin-top:4px;padding-left:6px;font-size:12px}.citwcW_errText{color:var(--dsw-alias-label-secondary,#9a9a9a);border-left:2px solid var(--dsw-alias-state-error-primary,#e5484d);margin-top:4px;padding-left:6px;font-size:12px}.citwcW_empty{color:var(--dsw-alias-label-secondary,#9a9a9a);padding:24px 18px;font-size:12.5px}.citwcW_spin{border:2px solid var(--dsw-alias-border-l2,#80808066);border-top-color:var(--dsw-alias-state-business-primary,#4176e6);border-radius:50%;flex:none;width:13px;height:13px;animation:.7s linear infinite citwcW_sc-spin}@keyframes citwcW_sc-spin{to{transform:rotate(360deg)}}@media (prefers-reduced-motion:reduce){.citwcW_spin{animation-duration:1.6s}}.citwcW_setPage{padding:8px 16px 28px}.citwcW_setSection{letter-spacing:.05em;text-transform:uppercase;color:var(--dsw-alias-label-secondary,#9a9a9a);padding:10px 4px 6px;font-size:11px;font-weight:600}.citwcW_setRow{border-radius:12px;align-items:center;gap:12px;padding:9px 10px;display:flex}.citwcW_setRow:hover{background:var(--dsw-alias-interactive-bg-hover,#8080800f)}.citwcW_setInfo{flex-direction:column;flex:1;gap:2px;min-width:0;display:flex}.citwcW_setLabel{color:var(--dsw-alias-label-primary,#e8e8e8);font-size:12.5px}.citwcW_setCap{color:var(--dsw-alias-label-secondary,#9a9a9a);font-size:11.5px}.citwcW_setInput{width:80px;min-width:80px;height:28px;color:var(--dsw-alias-label-primary,#e8e8e8);border:1px solid var(--dsw-alias-border-l2,#80808059);font:inherit;background:0 0;border-radius:8px;flex:none;padding:0 8px;font-size:12px}.citwcW_setInput:focus-visible{border-color:var(--dsw-alias-state-business-primary,#4176e6);outline:2px solid var(--dsw-alias-state-business-primary,#4176e6);outline-offset:1px}.citwcW_setSelect{width:96px}.citwcW_prevBtn{border:1px solid var(--dsw-alias-border-l2,#80808059);height:28px;color:var(--dsw-alias-label-secondary,#9a9a9a);font:inherit;cursor:pointer;background:0 0;border-radius:8px;flex:none;justify-content:center;align-items:center;padding:0 10px;font-size:12px;display:inline-flex}.citwcW_prevBtn:hover{color:var(--dsw-alias-label-primary,#e8e8e8);background:var(--dsw-alias-interactive-bg-hover,#8080801f)}.citwcW_setFooter{justify-content:flex-end;padding:8px 4px 2px;display:flex}.citwcW_setNote{color:var(--dsw-alias-label-dimmed,#777);padding:2px 10px 8px;font-size:11px}.citwcW_starSection{border:1px solid var(--dsw-alias-border-l3,#80808026);background:var(--dsw-alias-bg-layer-1,#ffffff08);border-radius:12px;margin-top:12px;padding:12px 10px}.citwcW_starRow{align-items:center;gap:12px;display:flex}.citwcW_starInfo{flex-direction:column;flex:1;gap:2px;min-width:0;display:flex}.citwcW_starLabel{color:var(--dsw-alias-label-primary,#e8e8e8);font-size:12.5px}.citwcW_starLink{color:var(--dsw-alias-state-business-primary,#4176e6);text-underline-offset:2px;white-space:nowrap;flex:none;font-size:12px;line-height:1.6;text-decoration:underline}.citwcW_starLink:hover{opacity:.85}.citwcW_rowBtn:focus-visible,.citwcW_headerBtn:focus-visible,.citwcW_icoBtn:focus-visible,.citwcW_prevBtn:focus-visible,.citwcW_filterClear:focus-visible,.citwcW_rowAct:focus-visible,.citwcW_setInput:focus-visible{outline:2px solid var(--dsw-alias-state-business-primary,#4176e6);outline-offset:-2px}@media (width<=480px){.citwcW_detailGrid{grid-template-columns:1fr}}.citwcW_dockPill{border:1px solid var(--dsw-alias-border-l2,#8080804d);height:24px;color:var(--dsw-alias-label-secondary,#9a9a9a);font:inherit;cursor:pointer;pointer-events:auto;background:0 0;border-radius:999px;align-items:center;gap:6px;margin:2px 0 4px;padding:0 10px;font-size:11.5px;transition:color .1s,background .1s,border-color .1s;display:inline-flex}.citwcW_dockPill:hover{color:var(--dsw-alias-label-primary,#e8e8e8);background:var(--dsw-alias-interactive-bg-hover,#8080801f);border-color:var(--dsw-alias-border-l1,#80808066)}.citwcW_dockPill:focus-visible{outline:2px solid var(--dsw-alias-state-business-primary,#4176e6);outline-offset:1px}.citwcW_dockPillPorts{color:var(--dsw-alias-label-secondary,#9a9a9a);font-variant-numeric:tabular-nums}@media (prefers-reduced-motion:reduce){.citwcW_dockPill{transition:none}.citwcW_console *,.citwcW_console :before,.citwcW_console :after{transition:none!important;animation:none!important}}";
		const tagId$1 = "@jiyr0119/dsh-service-console/service-console.module.css";
		if (typeof document !== "undefined" && document.querySelector("style[data-plugin-css=" + JSON.stringify(tagId$1) + "]") === null) {
			const tag = document.createElement("style");
			tag.dataset.plugin = "@jiyr0119/dsh-service-console";
			tag.dataset.pluginCss = tagId$1;
			tag.textContent = css$1;
			document.head.appendChild(tag);
		}
		var service_console_module_css_default = {
			"headerBtn": "citwcW_headerBtn",
			"rowBtn": "citwcW_rowBtn",
			"hintWarn": "citwcW_hintWarn",
			"setSection": "citwcW_setSection",
			"spin": "citwcW_spin",
			"setLabel": "citwcW_setLabel",
			"setFooter": "citwcW_setFooter",
			"starLink": "citwcW_starLink",
			"rowAct": "citwcW_rowAct",
			"hintLine": "citwcW_hintLine",
			"row": "citwcW_row",
			"console": "citwcW_console",
			"setRow": "citwcW_setRow",
			"filterRow": "citwcW_filterRow",
			"setInput": "citwcW_setInput",
			"prevBtn": "citwcW_prevBtn",
			"sc-spin": "citwcW_sc-spin",
			"setNote": "citwcW_setNote",
			"noteErr": "citwcW_noteErr",
			"dockPillPorts": "citwcW_dockPillPorts",
			"dockPill": "citwcW_dockPill",
			"note": "citwcW_note",
			"setSelect": "citwcW_setSelect",
			"okText": "citwcW_okText",
			"starInfo": "citwcW_starInfo",
			"evidenceBlock": "citwcW_evidenceBlock",
			"setCap": "citwcW_setCap",
			"filterClear": "citwcW_filterClear",
			"evidenceItem": "citwcW_evidenceItem",
			"errText": "citwcW_errText",
			"icoBtn": "citwcW_icoBtn",
			"rowName": "citwcW_rowName",
			"detailGrid": "citwcW_detailGrid",
			"detailLabel": "citwcW_detailLabel",
			"scroll": "citwcW_scroll",
			"empty": "citwcW_empty",
			"filter": "citwcW_filter",
			"noteWarn": "citwcW_noteWarn",
			"rowMain": "citwcW_rowMain",
			"toolbar": "citwcW_toolbar",
			"evidenceArrow": "citwcW_evidenceArrow",
			"spacer": "citwcW_spacer",
			"rowSub": "citwcW_rowSub",
			"rowMeta": "citwcW_rowMeta",
			"confirmRow": "citwcW_confirmRow",
			"setInfo": "citwcW_setInfo",
			"starSection": "citwcW_starSection",
			"starLabel": "citwcW_starLabel",
			"detailAccent": "citwcW_detailAccent",
			"rowDot": "citwcW_rowDot",
			"detailBox": "citwcW_detailBox",
			"detailHead": "citwcW_detailHead",
			"starRow": "citwcW_starRow",
			"setPage": "citwcW_setPage",
			"confirmTxt": "citwcW_confirmTxt"
		};
		// src/client/api.ts
		/**
		* 调用一条 `/dsh-sc/api/*` 路由。
		* @param path 路由尾段（例如 `services/scan`）
		* @param payload JSON 请求体
		*/
		async function api(path, payload) {
			const res = await fetch("/dsh-sc/api/" + path, {
				method: "POST",
				headers: { "content-type": "application/json" },
				body: JSON.stringify(payload)
			});
			const text = await res.text().catch(() => "");
			try {
				return JSON.parse(text || "{}");
			} catch {
				throw new Error("bad JSON HTTP " + res.status);
			}
		}
		/** 与 host/types.ts 的 Ownership 联合一致（运行时无从推导，靠单测对齐） */
		const OWNERSHIP_LEVELS = [
			"conversation-confirmed",
			"workspace-inferred",
			"other-local",
			"unknown",
			"protected"
		];
		/** 归属 → 主题色（两处 UI 共用，避免各写一份） */
		const OWNERSHIP_COLOR = {
			"conversation-confirmed": "var(--dsw-alias-state-success-primary, #4ade80)",
			"workspace-inferred": "var(--dsw-alias-state-warn-primary, #fbbf24)",
			"other-local": "var(--dsw-alias-label-secondary, #94a3b8)",
			unknown: "var(--dsw-alias-state-error-primary, #f87171)",
			protected: "var(--dsw-alias-state-error-primary, #f87171)"
		};
		/**
		* 归属徽标的 tone：统一 `neutral`。
		*
		* 平台 Tag 的语义色（success/warning/danger）在浅色主题下实测对比度不足
		* （success 2.09:1 / warning 1.96:1 / danger 3.80:1，均低于 AA 4.5:1），
		* 而 `neutral` 为 5.36:1。归属的细粒度语义由前面的彩色圆点承担（装饰性）。
		*/
		const OWNERSHIP_TONE = {
			"conversation-confirmed": "neutral",
			"workspace-inferred": "neutral",
			"other-local": "neutral",
			unknown: "neutral",
			protected: "neutral"
		};
		/** 归属 → 词典键 */
		const OWNERSHIP_KEY = {
			"conversation-confirmed": "own.conversation",
			"workspace-inferred": "own.workspace",
			"other-local": "own.other",
			unknown: "own.unknown",
			protected: "own.protected"
		};
		/** API 字符串 → 归属级别（未知值降级 unknown，不炸 UI） */
		function ownershipLevel(value) {
			return OWNERSHIP_LEVELS.includes(value) ? value : "unknown";
		}
		function asRecord(value) {
			return typeof value === "object" && value !== null ? value : null;
		}
		function finiteNumber(value) {
			return typeof value === "number" && Number.isFinite(value) ? value : null;
		}
		function ownershipOf(value) {
			return typeof value === "string" && OWNERSHIP_LEVELS.includes(value) ? value : "unknown";
		}
		/** 允许打开的主机名：只认本机回环（meta 可被篡改，不能让卡片变成钓鱼链接） */
		const LOOPBACK_HOSTS = /* @__PURE__ */ new Set([
			"localhost",
			"127.0.0.1",
			"::1",
			"[::1]"
		]);
		/**
		* 只接受 http(s) + 回环主机；其余（含 `javascript:`、`data:`、外部域名）一律 null。
		* @param value meta 里的 url 字段（unknown）
		*/
		function safeServiceUrl(value) {
			if (typeof value !== "string" || value === "" || value.length > 2048) return null;
			let parsed;
			try {
				parsed = new URL(value);
			} catch {
				return null;
			}
			if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return null;
			return LOOPBACK_HOSTS.has(parsed.hostname.toLowerCase()) ? value : null;
		}
		/** 单行投影：缺 id 的行直接丢弃（没有稳定 key 无法渲染，也无法操作） */
		function projectRow(value) {
			const raw = asRecord(value);
			if (raw === null) return null;
			const id = typeof raw.id === "string" ? raw.id : "";
			if (id === "") return null;
			const name = typeof raw.name === "string" && raw.name !== "" ? raw.name : id;
			const url = safeServiceUrl(raw.url);
			return {
				id,
				name: name.slice(0, 200),
				ports: typeof raw.ports === "string" ? raw.ports.slice(0, 200) : "",
				ownership: ownershipOf(raw.ownership),
				protected: raw.protected === true,
				restartable: raw.restartable === true,
				url
			};
		}
		/**
		* `presentationMeta` → 卡片视图模型。
		* @param meta 持久化的 meta（`unknown`：旧会话可能没有，或形状已变）
		* @returns 可渲染模型；`null` 表示「没有可用 meta」，调用方应回退到纯文本内容
		*/
		function projectServiceListMeta(meta) {
			const raw = asRecord(meta);
			if (raw === null) return null;
			const services = Object.hasOwn(raw, "services") && Array.isArray(raw.services) ? raw.services : null;
			if (services === null) return null;
			const rows = [];
			for (const entry of services) {
				if (rows.length >= 20) break;
				const row = projectRow(entry);
				if (row !== null) rows.push(row);
			}
			const total = finiteNumber(raw.total) ?? rows.length;
			const count = finiteNumber(raw.count) ?? rows.length;
			return {
				scannedAt: finiteNumber(raw.scannedAt),
				total: Math.max(total, rows.length),
				count: Math.max(count, rows.length),
				rows,
				truncated: Math.max(Math.max(count, rows.length) - rows.length, 0)
			};
		}
		/** 端口去重后的一行摘要片段（最多 6 个，避免撑爆行宽）；语言无关 */
		function serviceListPorts(model) {
			const ports = [];
			for (const row of model.rows) {
				for (const port of row.ports.split(",")) {
					const p = port.trim();
					if (p !== "" && !ports.includes(p)) ports.push(p);
					if (ports.length >= 6) break;
				}
				if (ports.length >= 6) break;
			}
			return ports.length > 0 ? ":" + ports.join(" :") : "";
		}
		/** 行是否可执行生命周期操作（与面板同一判定：受保护目标只读） */
		function canControlService(row) {
			return !row.protected;
		}
		/**
		* 从一次扫描快照里挑出「属于本会话」的服务。
		* 归属判定在宿主完成（scan 带 sessionId 时按台账 sessionKey 收窄），
		* 这里只做防御式读取：坏行丢弃，未知归属不计数。
		* @param services 扫描接口的 `data.services`（不可信：可能缺失/坏形状）
		*/
		function selectSessionServices(services) {
			if (!Array.isArray(services)) return [];
			const rows = [];
			for (const entry of services) {
				const raw = asRecord(entry);
				if (raw === null) continue;
				const id = typeof raw.id === "string" ? raw.id : "";
				if (id === "") continue;
				if (!Object.hasOwn(raw, "ownership") || raw.ownership !== "conversation-confirmed") continue;
				const ports = (Array.isArray(raw.listeners) ? raw.listeners : []).map((l) => {
					const rec = asRecord(l);
					return rec !== null && typeof rec.port === "number" && Number.isFinite(rec.port) ? String(rec.port) : "";
				}).filter((p) => p !== "").join(", ");
				rows.push({
					id,
					name: typeof raw.name === "string" && raw.name !== "" ? raw.name.slice(0, 200) : id,
					ownership: "conversation-confirmed",
					protected: raw.protected === true,
					ports
				});
			}
			return rows;
		}
		/**
		* 本会话服务摘要；`count === 0` 时 pill 不渲染。
		* @param services `selectSessionServices` 的结果
		*/
		function summarizeSessionServices(services) {
			const ports = [];
			for (const row of services) {
				for (const port of row.ports.split(",")) {
					const p = port.trim();
					if (p !== "" && !ports.includes(p)) ports.push(p);
					if (ports.length >= 4) break;
				}
				if (ports.length >= 4) break;
			}
			return {
				count: services.length,
				ports: ports.length > 0 ? ":" + ports.join(" :") : ""
			};
		}
		// src/client/ServiceConsole.tsx
		/**
		* dsh-service-console — 控制台内容组件（rc.5 右侧栏 tab 版）
		*
		* 结构（M1 迁移后）:
		* - `ServiceConsoleTab`：tab 内容体（工具条 + 服务列表 + 详情 + Toast）。
		*   面板的边框/拖拽/停靠/焦点/关闭由右侧栏拥有，这里只画内容。
		* - `ServiceConsoleEntry`：header 入口按钮，点击由侧栏打开 tab。
		* - `ServiceConsoleSettings` / `ServiceConsoleIcon`：全局设置页与其导航图标。
		*
		* i18n：组件从 slot 注册项的 `locale:` 拿到框架合成的 `t`（按 namespace 类型化），
		* 语言切换由渲染器按 locale revision 重渲染，不需要手动订阅。
		* API：fetch 直连 webServer JSON 路由（不走 host.call / LLM）。
		*/
		let timerCtx$1 = null;
		function bindTimer(t) {
			timerCtx$1 = t;
		}
		/** 动态错误码 → 词典键（err.<CODE>）；未收录的码回退 fallback */
		function trError(t, code, fallback) {
			if (!code) return fallback;
			const key = "err." + code;
			const s = t(key);
			return s === key ? fallback : s;
		}
		const SCOPE_VALUES = [
			"conversation",
			"workspace",
			"machine"
		];
		const SCOPE_KEY = {
			conversation: "scope.conversation",
			workspace: "scope.workspace",
			machine: "scope.machine"
		};
		const DEFAULT_CONFIG_UI = {
			refreshInterval: 5e3,
			defaultScope: "workspace",
			gracefulTimeout: 3e3,
			showUnknown: true,
			forceKill: false
		};
		function ServiceConsoleEntry({ t, openConsole }) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
				type: "button",
				className: service_console_module_css_default.headerBtn,
				"data-dsh-sc": "entry",
				onClick: openConsole,
				title: t("entry.tip"),
				"aria-label": t("entry.tip"),
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("entry.label") }), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("svg", {
					viewBox: "0 0 16 16",
					width: 13,
					height: 13,
					"aria-hidden": "true",
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("rect", {
						x: 2,
						y: 3,
						width: 12,
						height: 10,
						rx: 1.5,
						fill: "none",
						stroke: "currentColor",
						strokeWidth: 1.3
					}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
						d: "M5 7h6M5 10h4",
						stroke: "currentColor",
						strokeWidth: 1.2,
						strokeLinecap: "round"
					})]
				})]
			});
		}
		function ServiceConsoleIcon({ size }) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("svg", {
				viewBox: "0 0 16 16",
				width: size,
				height: size,
				"aria-hidden": "true",
				fill: "none",
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("rect", {
						x: 2.25,
						y: 3.25,
						width: 11.5,
						height: 8.5,
						rx: 2,
						stroke: "currentColor",
						strokeWidth: 1.3
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
						d: "M5 6.25 6.9 7.75 5 9.25",
						stroke: "currentColor",
						strokeWidth: 1.3,
						strokeLinecap: "round",
						strokeLinejoin: "round"
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
						d: "M8.4 9.25H11",
						stroke: "currentColor",
						strokeWidth: 1.3,
						strokeLinecap: "round"
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
						d: "M6 13.4H10",
						stroke: "currentColor",
						strokeWidth: 1.3,
						strokeLinecap: "round"
					})
				]
			});
		}
		function ServiceConsoleSettings({ t, onSaved }) {
			const tr = t;
			const [config, setConfig] = react.useState(null);
			react.useEffect(() => {
				api("config", {}).then((res) => setConfig(res?.data?.config ?? null)).catch(() => {});
			}, []);
			const updateConfig = (patch) => {
				api("config", {
					action: "update",
					patch
				}).then((res) => {
					if (res?.data) {
						setConfig(res.data.config);
						onSaved?.(res.data.config);
					}
				}).catch(() => {});
			};
			if (!config) return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				className: service_console_module_css_default.setPage,
				"data-dsh-sc": "settings",
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
					className: service_console_module_css_default.note,
					children: "Loading…"
				})
			});
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: service_console_module_css_default.setPage,
				"data-dsh-sc": "settings",
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: service_console_module_css_default.setSection,
						children: tr("settings.general")
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: service_console_module_css_default.setRow,
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: service_console_module_css_default.setInfo,
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								className: service_console_module_css_default.setLabel,
								children: tr("settings.refreshInterval")
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								className: service_console_module_css_default.setCap,
								children: tr("settings.refresh.desc")
							})]
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("select", {
							className: service_console_module_css_default.setInput + " " + service_console_module_css_default.setSelect,
							value: config.refreshInterval,
							onChange: (e) => updateConfig({ refreshInterval: parseInt(e.target.value, 10) }),
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
								value: 0,
								children: tr("settings.refreshOff")
							}), [
								2e3,
								5e3,
								1e4,
								3e4
							].map((n) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
								value: n,
								children: tr("settings.refreshN", { n: n / 1e3 })
							}, n))]
						})]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: service_console_module_css_default.setRow,
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							className: service_console_module_css_default.setInfo,
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								className: service_console_module_css_default.setLabel,
								children: tr("settings.defaultScope")
							})
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("select", {
							className: service_console_module_css_default.setInput + " " + service_console_module_css_default.setSelect,
							value: config.defaultScope,
							onChange: (e) => updateConfig({ defaultScope: e.target.value }),
							children: [
								"conversation",
								"workspace",
								"machine"
							].map((s) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
								value: s,
								children: tr(SCOPE_KEY[s])
							}, s))
						})]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: service_console_module_css_default.setRow,
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							className: service_console_module_css_default.setInfo,
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								className: service_console_module_css_default.setLabel,
								children: tr("settings.gracefulTimeout")
							})
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
							className: service_console_module_css_default.setInput,
							type: "number",
							defaultValue: config.gracefulTimeout,
							onBlur: (e) => updateConfig({ gracefulTimeout: parseInt(e.target.value, 10) })
						})]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: service_console_module_css_default.setRow,
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: service_console_module_css_default.setInfo,
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								className: service_console_module_css_default.setLabel,
								children: tr("settings.showUnknown")
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								className: service_console_module_css_default.setCap,
								children: tr("settings.showUnknown.desc")
							})]
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Switch, {
							checked: config.showUnknown,
							label: tr("settings.showUnknown"),
							onChange: (next) => updateConfig({ showUnknown: next })
						})]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: service_console_module_css_default.setRow,
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: service_console_module_css_default.setInfo,
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								className: service_console_module_css_default.setLabel,
								children: tr("settings.forceKill")
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								className: service_console_module_css_default.setCap,
								children: tr("settings.forceKill.desc")
							})]
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Switch, {
							checked: config.forceKill,
							label: tr("settings.forceKill"),
							onChange: (next) => updateConfig({ forceKill: next })
						})]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: service_console_module_css_default.setFooter,
						children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
							type: "button",
							className: service_console_module_css_default.prevBtn,
							onClick: () => updateConfig({ ...DEFAULT_CONFIG_UI }),
							children: tr("settings.restore")
						})
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: service_console_module_css_default.setNote,
						children: tr("settings.note")
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: service_console_module_css_default.starSection,
						children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: service_console_module_css_default.starRow,
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								className: service_console_module_css_default.starInfo,
								children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
									className: service_console_module_css_default.starLabel,
									children: tr("star.ask")
								})
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("a", {
								className: service_console_module_css_default.starLink,
								href: "https://github.com/Jiyr0119/dsh-service-console",
								target: "_blank",
								rel: "noreferrer",
								children: tr("star.cta")
							})]
						})
					})
				]
			});
		}
		function ServiceConsoleTab({ t, sessionId, visible }) {
			const tr = t;
			const idBase = react.useId();
			const [query, setQuery] = react.useState("");
			const [view, setView] = react.useState({
				phase: "idle",
				at: null,
				data: null,
				err: null
			});
			const [confirming, setConfirming] = react.useState(null);
			const [opResult, setOpResult] = react.useState(null);
			const [toast, setToast] = react.useState(null);
			const toastSeq = react.useRef(0);
			const showToast = (text, tone) => setToast({
				seq: ++toastSeq.current,
				text,
				tone
			});
			const [expanded, setExpanded] = react.useState(null);
			const [config, setConfig] = react.useState(null);
			const [scope, setScope] = react.useState("workspace");
			const scopeTouched = react.useRef(false);
			const [pending, setPending] = react.useState(false);
			const timeoutRef = react.useRef(null);
			const focusAfter = (rowId) => {
				requestAnimationFrame(() => {
					document.getElementById(`${idBase}-detail-btn-${rowId}`)?.focus();
				});
			};
			react.useEffect(() => () => {
				timeoutRef.current?.();
			}, []);
			react.useEffect(() => {
				api("config", {}).then((res) => {
					const c = res?.data?.config ?? null;
					if (!c) return;
					setConfig(c);
					if (!scopeTouched.current) setScope(SCOPE_VALUES.includes(c.defaultScope) ? c.defaultScope : "workspace");
				}).catch(() => {});
			}, []);
			const scan = react.useCallback(() => {
				const at = (/* @__PURE__ */ new Date()).toLocaleTimeString();
				setView((v) => ({
					phase: "scanning",
					at,
					data: v.data,
					err: null
				}));
				timeoutRef.current?.();
				timeoutRef.current = timerCtx$1?.timeout(() => {
					setView((v) => v.phase === "scanning" ? {
						phase: "timeout",
						at,
						data: v.data,
						err: "timeout"
					} : v);
				}, 8e3) ?? null;
				api("services/scan", { sessionId }).then((res) => {
					timeoutRef.current?.();
					timeoutRef.current = null;
					if (res?.ok === false) {
						const code = res.error?.code ?? "";
						setView({
							phase: "error",
							at,
							data: null,
							err: trError(tr, code, res.error?.message ?? tr("status.error"))
						});
						return;
					}
					setView({
						phase: "done",
						at,
						data: res?.data ?? null,
						err: null
					});
				}).catch((e) => {
					timeoutRef.current?.();
					timeoutRef.current = null;
					setView({
						phase: "error",
						at,
						data: null,
						err: String(e?.message || e)
					});
				});
			}, [sessionId]);
			react.useEffect(() => {
				if (visible && view.phase === "idle") scan();
			}, [
				visible,
				scan,
				view.phase
			]);
			react.useEffect(() => {
				if (!config || !visible) return;
				if (!config.refreshInterval || view.phase === "scanning") return;
				const cancel = timerCtx$1?.timeout(() => scan(), config.refreshInterval);
				return () => {
					cancel?.();
				};
			}, [
				config,
				visible,
				view.phase,
				scan
			]);
			const runAction = (svc, action) => {
				if (pending) return;
				setConfirming({
					id: svc.id,
					action
				});
				setOpResult(null);
			};
			const confirmAction = (svc, action) => {
				if (pending) return;
				setPending(true);
				setConfirming(null);
				focusAfter(svc.id);
				api("services/" + action, { serviceId: svc.id }).then((res) => {
					let ok;
					let text;
					if (res?.ok) {
						ok = true;
						text = action === "stop" ? tr("result.stopped") : tr("result.restarted");
					} else {
						ok = false;
						const code = res?.error?.code ?? "";
						text = trError(tr, code, res?.error?.message || tr("result.error"));
					}
					setOpResult({
						id: svc.id,
						ok,
						text
					});
					showToast(text, ok ? "success" : void 0);
					scan();
				}).catch(() => {
					setOpResult({
						id: svc.id,
						ok: false,
						text: "RPC error"
					});
					showToast("RPC error");
				}).finally(() => setPending(false));
			};
			let rows = view.data?.services ?? [];
			rows = rows.filter((s) => {
				const l = ownershipLevel(s.ownership);
				if (l === "protected") return true;
				if (scope === "conversation") return l === "conversation-confirmed";
				if (scope === "workspace") return l === "conversation-confirmed" || l === "workspace-inferred";
				return true;
			});
			if (config && !config.showUnknown) rows = rows.filter((s) => ownershipLevel(s.ownership) !== "unknown");
			if (query) {
				const q = query.toLowerCase();
				rows = rows.filter((s) => s.name.toLowerCase().includes(q) || String(s.pid).includes(q) || (s.commandSummary ?? "").toLowerCase().includes(q) || (s.cwd ?? "").toLowerCase().includes(q) || s.listeners.some((l) => String(l.port).includes(q)));
			}
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: service_console_module_css_default.console,
				"data-dsh-sc": "panel",
				"data-dsh-sc-phase": view.phase,
				"data-dsh-sc-session": sessionId,
				children: [
					toast ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Toast, {
						text: toast.text,
						tone: toast.tone,
						onDone: () => setToast(null)
					}, toast.seq) : null,
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: service_console_module_css_default.toolbar,
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.SegmentedControl, {
							id: idBase + "-scope",
							label: tr("scope.filter"),
							value: scope,
							options: SCOPE_VALUES.map((s) => ({
								value: s,
								label: tr(SCOPE_KEY[s])
							})),
							onChange: (next) => {
								scopeTouched.current = true;
								setScope(next);
							}
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ButtonRefresh, {
							t: tr,
							onClick: scan
						})]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: service_console_module_css_default.filterRow,
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Input, {
							className: service_console_module_css_default.filter,
							type: "text",
							value: query,
							"aria-label": tr("search.ph"),
							placeholder: tr("search.ph"),
							onChange: (e) => setQuery(e.target.value)
						}), query !== "" ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
							type: "button",
							className: service_console_module_css_default.filterClear,
							onClick: () => setQuery(""),
							title: tr("action.cancel"),
							"aria-label": tr("action.cancel"),
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("svg", {
								viewBox: "0 0 16 16",
								width: 12,
								height: 12,
								children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
									d: "M4 4l8 8M12 4l-8 8",
									fill: "none",
									stroke: "currentColor",
									strokeWidth: 1.5,
									strokeLinecap: "round"
								})
							})
						}) : null]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: service_console_module_css_default.hintLine,
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.StateDot, { state: view.phase === "error" || view.phase === "timeout" ? "error" : view.phase === "scanning" ? "ongoing" : "done" }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: scope === "machine" ? service_console_module_css_default.hintWarn : void 0,
							children: scope === "machine" ? "⚠ " + tr("scope.machineWarn") : tr("panel.subtitle")
						})]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						id: idBase + "-scope-" + scope + "-panel",
						role: "tabpanel",
						"aria-labelledby": idBase + "-scope-" + scope,
						className: service_console_module_css_default.scroll,
						"aria-busy": view.phase === "scanning",
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								role: "status",
								"aria-live": "polite",
								children: view.phase === "scanning" ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									className: service_console_module_css_default.note,
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { className: service_console_module_css_default.spin }), tr("status.scanning")]
								}) : view.phase === "error" || view.phase === "timeout" ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									className: service_console_module_css_default.noteErr,
									children: [
										tr("status.error"),
										": ",
										view.err
									]
								}) : null
							}),
							(view.data?.partialWarnings ?? []).map((w, i) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: service_console_module_css_default.noteWarn,
								children: ["⚠ ", w]
							}, `w${i}`)),
							rows.length === 0 && view.phase === "done" ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								className: service_console_module_css_default.empty,
								children: tr("svc.noSvc")
							}) : rows.map((svc) => {
								const level = ownershipLevel(svc.ownership);
								const badgeColor = OWNERSHIP_COLOR[level];
								const badgeKey = OWNERSHIP_KEY[level];
								const ports = svc.listeners.map((l) => String(l.port)).join(", ");
								const url = svc.listeners.map((l) => l.url).filter(Boolean)[0] ?? null;
								const canControl = !svc.protected;
								const isConfirming = confirming?.id === svc.id;
								const result = opResult?.id === svc.id ? opResult : null;
								return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									className: service_console_module_css_default.row,
									"data-dsh-sc": "row",
									"data-dsh-sc-ownership": level,
									"data-dsh-sc-ports": ports,
									children: [
										/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
											className: service_console_module_css_default.rowMain,
											children: [
												/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
													className: service_console_module_css_default.rowDot,
													style: { color: badgeColor },
													"aria-hidden": "true",
													children: "●"
												}),
												/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
													className: service_console_module_css_default.rowName,
													children: svc.name
												}),
												/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
													className: service_console_module_css_default.rowMeta,
													children: [
														":",
														ports,
														" · pid ",
														svc.pid
													]
												}),
												/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Tag, {
													tone: OWNERSHIP_TONE[level],
													children: tr(badgeKey)
												}),
												svc.restartable ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Tag, {
													tone: "success",
													children: tr("svc.restartable")
												}) : null,
												url ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("a", {
													className: service_console_module_css_default.rowAct,
													href: url,
													target: "_blank",
													rel: "noreferrer",
													title: url,
													onClick: (e) => e.stopPropagation(),
													children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("svg", {
														viewBox: "0 0 16 16",
														width: 12,
														height: 12,
														children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
															d: "M6.5 3.5h-3a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1v-3M9 2.5h4.5V7M13.5 2.5L7.5 8.5",
															fill: "none",
															stroke: "currentColor",
															strokeWidth: 1.3,
															strokeLinecap: "round",
															strokeLinejoin: "round"
														})
													})
												}) : null,
												/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { className: service_console_module_css_default.spacer }),
												canControl ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
													type: "button",
													className: service_console_module_css_default.rowBtn,
													"aria-label": tr("action.stop") + " " + svc.name,
													onClick: (e) => {
														e.stopPropagation();
														runAction(svc, "stop");
													},
													children: isConfirming && confirming.action === "stop" ? tr("confirm.stop") : tr("action.stop")
												}) : null,
												svc.restartable && canControl ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
													type: "button",
													className: service_console_module_css_default.rowBtn,
													"aria-label": tr("action.restart") + " " + svc.name,
													onClick: (e) => {
														e.stopPropagation();
														runAction(svc, "restart");
													},
													children: isConfirming && confirming.action === "restart" ? tr("confirm.restart") : tr("action.restart")
												}) : null,
												/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
													type: "button",
													className: service_console_module_css_default.rowBtn,
													id: idBase + "-detail-btn-" + svc.id,
													"aria-expanded": expanded === svc.id,
													"aria-controls": idBase + "-detail-" + svc.id,
													"aria-label": tr("action.detail") + " " + svc.name,
													onClick: (e) => {
														e.stopPropagation();
														setExpanded(expanded === svc.id ? null : svc.id);
													},
													children: expanded === svc.id ? "▾" : tr("action.detail")
												})
											]
										}),
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
											className: service_console_module_css_default.rowSub,
											children: (svc.commandSummary ? svc.commandSummary.slice(0, 100) : "(?)") + (svc.commandSummary && svc.commandSummary.length > 100 ? "…" : "")
										}),
										svc.cwd ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
											className: service_console_module_css_default.rowSub,
											children: svc.cwd
										}) : null,
										result ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
											className: result.ok ? service_console_module_css_default.okText : service_console_module_css_default.errText,
											children: [result.ok ? "✅ " : "⛔ ", result.text]
										}) : null,
										isConfirming ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
											className: service_console_module_css_default.confirmRow,
											role: "group",
											"aria-label": tr("confirm.txt", {
												name: svc.name,
												pid: String(svc.pid),
												action: confirming.action === "stop" ? tr("action.stop") : tr("action.restart")
											}),
											children: [
												/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
													className: service_console_module_css_default.confirmTxt,
													children: tr("confirm.txt", {
														name: svc.name,
														pid: String(svc.pid),
														action: confirming.action === "stop" ? tr("action.stop") : tr("action.restart")
													})
												}),
												/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
													variant: "primary",
													size: "sm",
													disabled: pending,
													onClick: () => confirmAction(svc, confirming.action),
													children: pending ? tr("action.pending") : tr("action.confirm")
												}),
												/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
													variant: "outline",
													size: "sm",
													onClick: () => {
														setConfirming(null);
														focusAfter(svc.id);
													},
													children: tr("action.cancel")
												})
											]
										}) : null,
										/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
											className: service_console_module_css_default.detailBox,
											id: idBase + "-detail-" + svc.id,
											role: "region",
											"aria-label": tr("detail.title"),
											hidden: expanded !== svc.id,
											children: [
												/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
													className: service_console_module_css_default.detailHead,
													children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: tr("detail.title") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
														className: service_console_module_css_default.detailAccent,
														children: tr("detail.serviceRecord")
													})]
												}),
												/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
													className: service_console_module_css_default.detailGrid,
													children: [
														/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
															className: service_console_module_css_default.detailLabel,
															children: tr("detail.serviceId")
														}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("code", { children: svc.id })] }),
														/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
															className: service_console_module_css_default.detailLabel,
															children: tr("detail.process")
														}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("code", { children: [
															"PID ",
															svc.pid,
															" · PGID ",
															String(svc.processGroupId ?? "-")
														] })] }),
														/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
															className: service_console_module_css_default.detailLabel,
															children: tr("detail.parent")
														}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("code", { children: ["PPID ", String(svc.parentPid ?? "-")] })] }),
														/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
															className: service_console_module_css_default.detailLabel,
															children: tr("detail.started")
														}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("code", { children: String(svc.startedAt ?? "-") })] })
													]
												}),
												/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
													className: service_console_module_css_default.evidenceBlock,
													children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
														className: service_console_module_css_default.detailLabel,
														children: tr("detail.evidence")
													}), svc.ownershipEvidence.length ? svc.ownershipEvidence.map((ev, i) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
														className: service_console_module_css_default.evidenceItem,
														children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
															className: service_console_module_css_default.evidenceArrow,
															children: "↳"
														}), ev]
													}, i)) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
														className: service_console_module_css_default.rowSub,
														children: "—"
													})]
												})
											]
										})
									]
								}, svc.id);
							})
						]
					}),
					SCOPE_VALUES.filter((s) => s !== scope).map((s) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						id: idBase + "-scope-" + s + "-panel",
						role: "tabpanel",
						"aria-labelledby": idBase + "-scope-" + s,
						hidden: true
					}, s))
				]
			});
		}
		/** 刷新按钮（小、无文案，供工具条复用） */
		function ButtonRefresh({ t, onClick }) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
				type: "button",
				className: service_console_module_css_default.icoBtn,
				onClick,
				title: t("status.lastScan"),
				"aria-label": t("status.lastScan"),
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("svg", {
					viewBox: "0 0 16 16",
					width: 14,
					height: 14,
					children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
						d: "M13.5 8a5.5 5.5 0 1 1-1.61-3.89M13.5 1.5v3h-3",
						fill: "none",
						stroke: "currentColor",
						strokeWidth: 1.5,
						strokeLinecap: "round"
					})
				})
			});
		}
		// \0dsh-css:/Users/jonathan/workspaceforme/dsh-service-console/src/client/service-list-card.module.css.mjs
		const css = ".lhcxMG_card{border:1px solid var(--dsw-alias-border-l3,#80808026);background:var(--dsw-alias-bg-layer-1,#ffffff08);color:var(--dsw-alias-label-primary,#e8e8e8);border-radius:12px;margin:6px 0 10px;padding:10px 12px;font:12.5px/1.45 -apple-system,BlinkMacSystemFont,Segoe UI,PingFang SC,Microsoft YaHei,sans-serif}.lhcxMG_summary{color:var(--dsw-alias-label-secondary,#9a9a9a);font-size:12px}.lhcxMG_spacer{flex:1}.lhcxMG_openConsole{border:1px solid var(--dsw-alias-border-l2,#8080804d);height:24px;color:var(--dsw-alias-label-secondary,#9a9a9a);font:inherit;cursor:pointer;background:0 0;border-radius:6px;flex:none;padding:0 8px;font-size:11px}.lhcxMG_openConsole:hover{color:var(--dsw-alias-label-primary,#e8e8e8);background:var(--dsw-alias-interactive-bg-hover,#8080801f)}.lhcxMG_openConsole:focus-visible,.lhcxMG_action:focus-visible,.lhcxMG_link:focus-visible{outline:2px solid var(--dsw-alias-state-business-primary,#4176e6);outline-offset:1px}.lhcxMG_row{border-top:1px solid var(--dsw-alias-border-l3,#8080801f);padding:6px 0}.lhcxMG_row+.lhcxMG_row{border-top:1px solid var(--dsw-alias-border-l3,#8080801f)}.lhcxMG_rowMain{flex-wrap:wrap;align-items:center;gap:7px;min-width:0;display:flex}.lhcxMG_dot{flex:none;font-size:8px;line-height:1}.lhcxMG_name{word-break:break-word;font-weight:600}.lhcxMG_meta{color:var(--dsw-alias-label-secondary,#9a9a9a);font-variant-numeric:tabular-nums;font-size:11px}.lhcxMG_link{color:var(--dsw-alias-state-business-primary,#4176e6);font-size:11px;text-decoration:none}.lhcxMG_link:hover{text-decoration:underline}.lhcxMG_action{border:1px solid var(--dsw-alias-border-l2,#8080804d);height:22px;color:var(--dsw-alias-label-secondary,#9a9a9a);font:inherit;cursor:pointer;background:0 0;border-radius:6px;flex:none;padding:0 7px;font-size:11px}.lhcxMG_action:hover{color:var(--dsw-alias-label-primary,#e8e8e8);background:var(--dsw-alias-interactive-bg-hover,#8080801f)}.lhcxMG_empty{color:var(--dsw-alias-label-secondary,#9a9a9a);padding:4px 0;font-size:11.5px}.lhcxMG_more{color:var(--dsw-alias-label-secondary,#9a9a9a);padding-top:4px;font-size:11px}.lhcxMG_text{white-space:pre-wrap;word-break:break-word;color:var(--dsw-alias-label-secondary,#9a9a9a);margin:4px 0 0;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:11px}.lhcxMG_okText{color:var(--dsw-alias-label-secondary,#9a9a9a);border-left:2px solid var(--dsw-alias-state-success-primary,#4ade80);margin-top:4px;padding-left:6px;font-size:11.5px}.lhcxMG_error{color:var(--dsw-alias-label-secondary,#9a9a9a);border-left:2px solid var(--dsw-alias-state-error-primary,#f87171);margin-top:4px;padding-left:6px;font-size:11.5px}@media (prefers-reduced-motion:reduce){.lhcxMG_card{transition:none}}.lhcxMG_accessory{align-items:center;gap:8px;display:inline-flex}.lhcxMG_confirmRow{background:color-mix(in srgb, var(--dsw-alias-state-warn-primary,#e7b85d) 8%, transparent);border:1px solid color-mix(in srgb, var(--dsw-alias-state-warn-primary,#e7b85d) 15%, transparent);border-radius:8px;flex-wrap:wrap;align-items:center;gap:6px;margin-top:6px;padding:6px 8px;display:flex}.lhcxMG_confirmTxt{min-width:0;color:var(--dsw-alias-label-secondary,#b0b3ba);flex:1;font-size:11px}";
		const tagId = "@jiyr0119/dsh-service-console/service-list-card.module.css";
		if (typeof document !== "undefined" && document.querySelector("style[data-plugin-css=" + JSON.stringify(tagId) + "]") === null) {
			const tag = document.createElement("style");
			tag.dataset.plugin = "@jiyr0119/dsh-service-console";
			tag.dataset.pluginCss = tagId;
			tag.textContent = css;
			document.head.appendChild(tag);
		}
		var service_list_card_module_css_default = {
			"more": "lhcxMG_more",
			"meta": "lhcxMG_meta",
			"dot": "lhcxMG_dot",
			"empty": "lhcxMG_empty",
			"error": "lhcxMG_error",
			"accessory": "lhcxMG_accessory",
			"action": "lhcxMG_action",
			"confirmTxt": "lhcxMG_confirmTxt",
			"name": "lhcxMG_name",
			"okText": "lhcxMG_okText",
			"card": "lhcxMG_card",
			"row": "lhcxMG_row",
			"link": "lhcxMG_link",
			"text": "lhcxMG_text",
			"spacer": "lhcxMG_spacer",
			"summary": "lhcxMG_summary",
			"rowMain": "lhcxMG_rowMain",
			"confirmRow": "lhcxMG_confirmRow",
			"openConsole": "lhcxMG_openConsole"
		};
		// src/client/ServiceListCard.tsx
		/**
		* service_list 的聊天卡片（`tool.call.toolview`，keyed by wire tool name）
		*
		* 数据来自工具 `output.presentationMeta`（随会话日志持久化 → 视为不可信），
		* 投影成视图模型由纯函数 `projectServiceListMeta` 完成；任何坏形状都回退成
		* 纯文本行，**绝不抛错**——toolview 抛错会让该 key 粘性空白。
		*
		* 交互约束（与面板同一语义，不新增策略）：
		* - 受保护目标只读；「重启」还要求 meta 里的 `restartable`（无安全启动记录不提供）；
		* - 停止/重启二次确认 + 在途去重；错误码走词典；
		* - 卡片是一次调用的**快照**，不轮询；折叠状态由平台的 `useDisclosure` 拥有。
		*/
		/** 结果态的纯文本兜底：把模型面 content 拼成一段（旧会话没有 meta 时走这里） */
		function contentText(content) {
			if (!Array.isArray(content)) return "";
			const parts = [];
			for (const item of content) if (typeof item === "object" && item !== null && item.type === "text") {
				const text = item.text;
				if (typeof text === "string" && text !== "") parts.push(text);
			}
			return parts.join("\n");
		}
		/** 动态错误码 → 词典键（err.<CODE>），未收录回退 */
		function errorText(t, code, fallback) {
			if (code === "") return fallback;
			const key = "err." + code;
			const s = t(key);
			return s === key ? fallback : s;
		}
		/** 小监视器图标（DisclosureRow 的 leading 位） */
		function CardGlyph() {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("svg", {
				viewBox: "0 0 16 16",
				width: 14,
				height: 14,
				"aria-hidden": "true",
				fill: "none",
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("rect", {
						x: 2.25,
						y: 3.25,
						width: 11.5,
						height: 8.5,
						rx: 2,
						stroke: "currentColor",
						strokeWidth: 1.3
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
						d: "M5 6.25 6.9 7.75 5 9.25",
						stroke: "currentColor",
						strokeWidth: 1.3,
						strokeLinecap: "round",
						strokeLinejoin: "round"
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
						d: "M8.4 9.25H11",
						stroke: "currentColor",
						strokeWidth: 1.3,
						strokeLinecap: "round"
					})
				]
			});
		}
		function ServiceListCard(props) {
			const { t, phase } = props;
			const disclosure = props.useDisclosure();
			const [confirming, setConfirming] = react.useState(null);
			const [opResult, setOpResult] = react.useState(null);
			const [pending, setPending] = react.useState(false);
			const [toast, setToast] = react.useState(null);
			const toastSeq = react.useRef(0);
			const showToast = (text, tone) => {
				setToast({
					seq: ++toastSeq.current,
					text,
					tone
				});
			};
			const confirmAction = (row, action) => {
				if (pending) return;
				setPending(true);
				setConfirming(null);
				api("services/" + action, { serviceId: row.id }).then((res) => {
					const ok = res?.ok === true;
					const text = ok ? action === "stop" ? t("result.stopped") : t("result.restarted") : errorText(t, res?.error?.code ?? "", res?.error?.message ?? t("result.error"));
					setOpResult({
						id: row.id,
						ok,
						text
					});
					showToast(text, ok ? "success" : void 0);
				}).catch((error) => {
					const text = String(error?.message ?? error);
					setOpResult({
						id: row.id,
						ok: false,
						text
					});
					showToast(text);
				}).finally(() => setPending(false));
			};
			const toastNode = toast === null ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Toast, {
				text: toast.text,
				tone: toast.tone,
				onDone: () => setToast(null)
			}, toast.seq);
			if (phase !== "result") return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: service_list_card_module_css_default.card,
				"data-dsh-sc": "card",
				"data-dsh-sc-phase": phase,
				children: [toastNode, /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
					className: service_list_card_module_css_default.summary,
					children: t("status.scanning")
				})]
			});
			if (props.block.isError) {
				const text = contentText(props.block.content);
				return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: service_list_card_module_css_default.card,
					"data-dsh-sc": "card",
					"data-dsh-sc-phase": "result",
					"data-dsh-sc-error": "true",
					children: [
						toastNode,
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							className: service_list_card_module_css_default.summary,
							children: t("status.error")
						}),
						text === "" ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("pre", {
							className: service_list_card_module_css_default.text,
							children: text
						})
					]
				});
			}
			const model = projectServiceListMeta(props.block.meta);
			if (model === null) {
				const text = contentText(props.block.content);
				return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: service_list_card_module_css_default.card,
					"data-dsh-sc": "card",
					"data-dsh-sc-phase": "result",
					"data-dsh-sc-fallback": "true",
					children: [toastNode, text === "" ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: service_list_card_module_css_default.summary,
						children: t("svc.noSvc")
					}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("pre", {
						className: service_list_card_module_css_default.text,
						children: text
					})]
				});
			}
			const ports = serviceListPorts(model);
			const protectedCount = model.rows.filter((row) => row.protected).length;
			const summary = t("card.summary", {
				count: model.count,
				total: model.total
			});
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: service_list_card_module_css_default.card,
				"data-dsh-sc": "card",
				"data-dsh-sc-phase": "result",
				"data-dsh-sc-count": model.rows.length,
				children: [toastNode, /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(_deepseek_ai_dsh_client_ui_primitives.DisclosureRow, {
					icon: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(CardGlyph, {}),
					title: summary,
					open: disclosure.expanded,
					expandable: model.rows.length > 0,
					onToggle: disclosure.toggle,
					expandOnRowClick: true,
					keepContentWhenOpen: true,
					collapsedContent: ports === "" ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						className: service_list_card_module_css_default.summary,
						children: ports
					}),
					headerAccessory: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
						className: service_list_card_module_css_default.accessory,
						children: [protectedCount > 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Tag, {
							tone: "danger",
							children: t("own.protected")
						}) : null, /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
							type: "button",
							className: service_list_card_module_css_default.openConsole,
							onClick: () => {
								window.dispatchEvent(new Event("dsh-service-console:open"));
							},
							children: t("entry.tip")
						})]
					}),
					children: [
						model.rows.length === 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							className: service_list_card_module_css_default.empty,
							children: t("svc.noSvc")
						}) : null,
						model.rows.map((row) => {
							const color = OWNERSHIP_COLOR[row.ownership];
							const isConfirming = confirming?.id === row.id;
							const result = opResult?.id === row.id ? opResult : null;
							const controllable = canControlService(row);
							return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: service_list_card_module_css_default.row,
								"data-dsh-sc": "card-row",
								"data-dsh-sc-ownership": row.ownership,
								"data-dsh-sc-ports": row.ports,
								children: [
									/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
										className: service_list_card_module_css_default.rowMain,
										children: [
											/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
												className: service_list_card_module_css_default.dot,
												style: { color },
												"aria-hidden": "true",
												children: "●"
											}),
											/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
												className: service_list_card_module_css_default.name,
												children: row.name
											}),
											row.ports === "" ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
												className: service_list_card_module_css_default.meta,
												children: [":", row.ports]
											}),
											/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Tag, {
												tone: OWNERSHIP_TONE[row.ownership],
												children: t(OWNERSHIP_KEY[row.ownership])
											}),
											row.url === null ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("a", {
												className: service_list_card_module_css_default.link,
												href: row.url,
												target: "_blank",
												rel: "noreferrer",
												"aria-label": t("action.open") + " " + row.name,
												title: row.url,
												children: t("action.open")
											}),
											/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { className: service_list_card_module_css_default.spacer }),
											controllable ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
												type: "button",
												className: service_list_card_module_css_default.action,
												disabled: pending,
												"aria-label": t("action.stop") + " " + row.name,
												onClick: () => {
													setConfirming({
														id: row.id,
														action: "stop"
													});
													setOpResult(null);
												},
												children: isConfirming && confirming.action === "stop" ? t("confirm.stop") : t("action.stop")
											}) : null,
											controllable && row.restartable ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
												type: "button",
												className: service_list_card_module_css_default.action,
												disabled: pending,
												"aria-label": t("action.restart") + " " + row.name,
												onClick: () => {
													setConfirming({
														id: row.id,
														action: "restart"
													});
													setOpResult(null);
												},
												children: isConfirming && confirming.action === "restart" ? t("confirm.restart") : t("action.restart")
											}) : null
										]
									}),
									controllable && isConfirming ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
										className: service_list_card_module_css_default.confirmRow,
										children: [
											/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
												className: service_list_card_module_css_default.confirmTxt,
												children: t("card.confirm", {
													name: row.name,
													action: confirming.action === "stop" ? t("action.stop") : t("action.restart")
												})
											}),
											/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
												variant: "primary",
												size: "sm",
												disabled: pending,
												onClick: () => confirmAction(row, confirming.action),
												children: pending ? t("action.pending") : t("action.confirm")
											}),
											/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
												variant: "outline",
												size: "sm",
												onClick: () => setConfirming(null),
												children: t("action.cancel")
											})
										]
									}) : null,
									result === null ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
										className: result.ok ? service_list_card_module_css_default.okText : service_list_card_module_css_default.error,
										children: (result.ok ? "✅ " : "⛔ ") + result.text
									})
								]
							}, row.id);
						}),
						model.truncated > 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							className: service_list_card_module_css_default.more,
							children: t("card.more", { n: model.truncated })
						}) : null
					]
				})]
			});
		}
		// src/client/ServiceDockPill.tsx
		/**
		* composer 常驻 pill（`conversation.composer.dock`）
		*
		* 只在**本会话**有归属服务（`conversation-confirmed`）时出现：
		*   `2 services · :5173 :3000` → 点击打开控制台 tab。
		*
		* 设计取舍：
		* - 数据来自与面板同一个 `/dsh-sc/api/services/scan`（带 sessionId → 宿主按台账
		*   `sessionKey` 收窄归属），选择/摘要全部走纯函数（`service-list-view.ts`，有单测）。
		* - 轮询**慢且可停**：20s 一次、页面隐藏时跳过、卸载即清；不为一个环境提示
		*   引入高频 `lsof`。
		* - 无归属服务时不渲染任何 DOM（不占位、不抢焦点）。
		*/
		/** 轮询间隔：环境提示够用，且不让 lsof 跑得太勤 */
		const POLL_INTERVAL_MS = 3e4;
		let timerCtx = null;
		/** 注入平台 timer（与面板共用 `bindTimer` 的同一份服务，但这里需要 interval） */
		function bindDockTimer(t) {
			timerCtx = t;
		}
		function ServiceDockPill({ t, sessionId }) {
			const [model, setModel] = react.useState(null);
			react.useEffect(() => {
				let cancelled = false;
				setModel(null);
				let inFlight = false;
				const load = () => {
					if (cancelled) return;
					if (typeof document !== "undefined" && document.visibilityState === "hidden") return;
					if (inFlight) return;
					inFlight = true;
					api("services/scan", { sessionId }).then((res) => {
						if (cancelled) return;
						if (res?.ok === false) {
							setModel(null);
							return;
						}
						setModel(summarizeSessionServices(selectSessionServices(res?.data?.services)));
					}).catch(() => {
						if (!cancelled) setModel(null);
					}).finally(() => {
						inFlight = false;
					});
				};
				const onVisible = () => {
					if (document.visibilityState === "visible") load();
				};
				load();
				const cancelInterval = timerCtx?.interval(load, POLL_INTERVAL_MS);
				document.addEventListener("visibilitychange", onVisible);
				return () => {
					cancelled = true;
					cancelInterval?.();
					document.removeEventListener("visibilitychange", onVisible);
				};
			}, [sessionId]);
			if (model === null || model.count === 0) return null;
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(_deepseek_ai_dsh_client_ui_primitives.Pill, {
				className: service_console_module_css_default.dockPill,
				"data-dsh-sc": "dock-pill",
				"data-dsh-sc-count": model.count,
				title: t("dock.open"),
				onClick: () => {
					window.dispatchEvent(new Event("dsh-service-console:open"));
				},
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.StateDot, {
						state: "done",
						size: 8
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("dock.pill", { n: model.count }) }),
					model.ports === "" ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						className: service_console_module_css_default.dockPillPorts,
						children: model.ports
					})
				]
			});
		}
		// src/client/i18n.ts
		/**
		* 幂等注册词典：单次对象式注册；已由先前装载注册（`already has locale`）视为
		* 成功，其余错误留一条告警而不是静默吞成「UI 回显原始键」。
		*/
		function registerDictionaries(locale, ns, dicts) {
			try {
				locale.register(ns, dicts);
			} catch (error) {
				const message = error instanceof Error ? error.message : String(error);
				if (!/already has locale/.test(message)) console.warn("[dsh-service-console] locale.register(" + ns + ") failed:", message);
			}
		}
		/**
		* 绑定翻译函数：rc.5 的 bound 原生支持 `{param}` 插值；这里仍保留兜底替换，
		* 以便旧版/桩实现忽略 params 时标签不出现裸占位符。
		*/
		function bindTranslator(locale, ns) {
			let bound;
			try {
				bound = locale.bind(ns);
			} catch {
				return ((key) => key);
			}
			return ((key, params) => {
				let s;
				try {
					s = bound(key, params);
				} catch {
					s = key;
				}
				if (typeof s !== "string" || s === "") s = key;
				if (params && s.includes("{")) for (const k of Object.keys(params)) s = s.split("{" + k + "}").join(String(params[k]));
				return s;
			});
		}
		/**
		* 反应式 i18n 挂载：等 locale 服务真正可用（provider fiber 就绪）后注册词典，
		* 并把绑定好的翻译函数交给调用方（用于 slot 注册项的 `label` thunk——它在每次
		* 投影时被重新读取，因此语言切换无需重新注册）。
		*/
		function attachLocale(ctx, ns, dicts, onReady) {
			ctx.inject(["locale"], (sub) => {
				const locale = sub.get("locale");
				if (locale === void 0) return;
				registerDictionaries(locale, ns, dicts);
				onReady(bindTranslator(locale, ns));
			});
		}
		// src/client/dictionaries.ts
		/**
		* dsh-service-console — i18n 词典（对齐 DSH locale.register 机制）
		* 与 dsh-workspace-explorer 共享设计语言：flat key → template string with {vars}
		*
		* 类型化：ZH_DICT 的键集是词典权威（ConsoleKey）；EN_DICT 必须同键集
		* （satisfies Record<ConsoleKey, string> —— 缺键/多键都是编译错误）。
		*/
		const ZH_DICT = {
			"plugin.name": "服务控制台",
			"panel.title": "Service Console",
			"panel.subtitle": "本机监听服务",
			"entry.label": "服务",
			"entry.tip": "服务控制台",
			"search.ph": "搜索服务、端口或路径…",
			"status.scanning": "正在扫描…",
			"status.done": "{n} 项服务",
			"status.lastScan": "最近扫描",
			"status.error": "扫描失败",
			"svc.noSvc": "未发现服务",
			"card.summary": "{count}/{total} 项服务",
			"card.more": "还有 {n} 项…",
			"card.confirm": "确认对 {name} 执行{action}？",
			"svc.restartable": "可重启",
			"dock.pill": "{n} 个会话服务",
			"dock.open": "打开服务控制台",
			"svc.ports": "端口",
			"svc.pid": "pid",
			"svc.command": "命令",
			"svc.cwd": "工作目录",
			"action.stop": "停止",
			"action.restart": "重启",
			"action.detail": "详情",
			"action.open": "打开",
			"action.confirm": "确认",
			"action.cancel": "取消",
			"action.pending": "处理中…",
			"confirm.stop": "确认停止?",
			"confirm.restart": "确认重启?",
			"confirm.txt": "确认对 {name} (pid {pid}) 执行 {action}?",
			"result.stopped": "已停止",
			"result.restarted": "已重启",
			"result.error": "操作失败",
			"own.conversation": "本次对话",
			"own.workspace": "工作区推断",
			"own.other": "本机其他",
			"own.unknown": "未知",
			"own.protected": "受保护",
			"scope.filter": "服务范围",
			"scope.conversation": "本次对话",
			"scope.workspace": "当前工作区",
			"scope.machine": "本机",
			"scope.machineWarn": "本机范围可能影响其他项目的服务",
			"detail.title": "详情",
			"detail.serviceRecord": "SERVICE RECORD",
			"detail.serviceId": "SERVICE ID",
			"detail.process": "PROCESS",
			"detail.parent": "PARENT",
			"detail.started": "STARTED",
			"detail.evidence": "归属证据",
			"err.PERMISSION_DENIED": "没有权限读取或控制该服务",
			"err.TARGET_GONE": "该服务已结束",
			"err.PID_REUSED": "进程身份已变化，已取消操作",
			"err.UNKNOWN_OWNERSHIP": "无法确认来源，不允许控制",
			"err.PROTECTED_PROCESS": "受保护进程，不能操作",
			"err.GRACEFUL_TIMEOUT": "未在等待时间内退出",
			"err.RESTART_UNSAFE": "缺少安全启动信息，不能重启",
			"err.PORT_CONFLICT": "端口仍被占用",
			"err.START_TIMEOUT": "未在预期时间开始监听",
			"err.FORBIDDEN_REMOTE": "非本机来源：只读（防止远程停本机进程）",
			"err.SCAN_FAILED": "扫描失败：无法读取本机监听端口",
			"err.BAD_REQUEST": "请求参数不合法",
			"err.INTERNAL": "内部错误",
			"err.SCAN_TIMEOUT": "扫描超时：系统命令未在时限内返回",
			"tab.services": "服务",
			"tab.settings": "设置",
			"settings.title": "面板设置",
			"settings.general": "通用",
			"settings.refreshInterval": "自动刷新间隔",
			"settings.refresh.desc": "面板打开时定期自动重新扫描",
			"settings.refreshOff": "关闭",
			"settings.refreshN": "{n} 秒",
			"settings.defaultScope": "默认范围",
			"settings.showUnknown": "显示未知服务",
			"settings.showUnknown.desc": "关闭后隐藏归属未知的服务",
			"settings.gracefulTimeout": "优雅超时 (ms)",
			"settings.forceKill": "允许强制终止",
			"settings.forceKill.desc": "优雅超时后发送 SIGKILL",
			"settings.restore": "恢复默认",
			"settings.note": "配置持久保存在 ~/.dsh/plugins/dsh-service-console/config.json。",
			"settings.nav": "Service Console",
			"star.developer": "开发者",
			"star.ask": "⭐ 顺手留颗 Star，作者能高兴一整天",
			"star.cta": "行，给你一颗 Star"
		};
		const EN_DICT = {
			"plugin.name": "Service Console",
			"panel.title": "Service Console",
			"panel.subtitle": "Listening services on this machine",
			"entry.label": "Services",
			"entry.tip": "Service Console",
			"search.ph": "Search services, ports, or paths…",
			"status.scanning": "Scanning…",
			"status.done": "{n} services",
			"status.lastScan": "Last scan",
			"status.error": "Scan failed",
			"svc.noSvc": "no services found",
			"card.summary": "{count}/{total} services",
			"card.more": "{n} more…",
			"card.confirm": "Run {action} on {name}?",
			"svc.restartable": "restartable",
			"dock.pill": "{n} dev service(s)",
			"dock.open": "Open the service console",
			"svc.ports": "Ports",
			"svc.pid": "pid",
			"svc.command": "Command",
			"svc.cwd": "Working dir",
			"action.stop": "Stop",
			"action.restart": "Restart",
			"action.detail": "Detail",
			"action.open": "Open",
			"action.confirm": "OK",
			"action.cancel": "Cancel",
			"action.pending": "Working…",
			"confirm.stop": "Confirm stop?",
			"confirm.restart": "Confirm restart?",
			"confirm.txt": "Run {action} on {name} (pid {pid})?",
			"result.stopped": "Stopped",
			"result.restarted": "Restarted",
			"result.error": "Action failed",
			"own.conversation": "This chat",
			"own.workspace": "Workspace",
			"own.other": "Other local",
			"own.unknown": "Unknown",
			"own.protected": "Protected",
			"scope.filter": "Service scope",
			"scope.conversation": "This chat",
			"scope.workspace": "Workspace",
			"scope.machine": "This machine",
			"scope.machineWarn": "Machine scope may affect services of other projects",
			"detail.title": "Detail",
			"detail.serviceRecord": "SERVICE RECORD",
			"detail.serviceId": "SERVICE ID",
			"detail.process": "PROCESS",
			"detail.parent": "PARENT",
			"detail.started": "STARTED",
			"detail.evidence": "Ownership evidence",
			"err.PERMISSION_DENIED": "No permission",
			"err.TARGET_GONE": "Service gone",
			"err.PID_REUSED": "PID reused",
			"err.UNKNOWN_OWNERSHIP": "Unknown ownership",
			"err.PROTECTED_PROCESS": "Protected process",
			"err.GRACEFUL_TIMEOUT": "Graceful timeout",
			"err.RESTART_UNSAFE": "Cannot restart safely",
			"err.PORT_CONFLICT": "Port conflict",
			"err.START_TIMEOUT": "Start timeout",
			"err.FORBIDDEN_REMOTE": "Not a local caller — read-only",
			"err.SCAN_FAILED": "Scan failed: cannot read local listeners",
			"err.BAD_REQUEST": "Invalid request",
			"err.INTERNAL": "Internal error",
			"err.SCAN_TIMEOUT": "Scan timed out",
			"tab.services": "Services",
			"tab.settings": "Settings",
			"settings.title": "Panel settings",
			"settings.general": "General",
			"settings.refreshInterval": "Auto-refresh interval",
			"settings.refresh.desc": "Re-scan automatically while the panel is open",
			"settings.refreshOff": "Off",
			"settings.refreshN": "{n}s",
			"settings.defaultScope": "Default scope",
			"settings.showUnknown": "Show unknown services",
			"settings.showUnknown.desc": "Hide services with unknown ownership when off",
			"settings.gracefulTimeout": "Graceful timeout (ms)",
			"settings.forceKill": "Allow force kill",
			"settings.forceKill.desc": "Send SIGKILL after graceful timeout",
			"settings.restore": "Reset to defaults",
			"settings.note": "Saved to ~/.dsh/plugins/dsh-service-console/config.json — persists across restarts.",
			"settings.nav": "Service Console",
			"star.developer": "Developer",
			"star.ask": "⭐ Drop a Star if it helped — it makes the author's day",
			"star.cta": "★ Give a Star"
		};
		// src/client/index.tsx
		/** 词典命名空间（与 LocaleNamespaceMap 合并、各注册项的 `locale:` 一致） */
		const NS = "dsh-service-console";
		/** tab 类型的实现身份：全局唯一，同时是 stage-two 三个 seat 的 dispatch key（**不是** kind） */
		const TAB_ID = "@jiyr0119/dsh-service-console";
		/** 页面类型判别值：`openTab` 用它，tab 记录里存的也是它 */
		const TAB_KIND = "service-console";
		let labelT = null;
		function labelFn(key) {
			return labelT ? labelT(key) : key;
		}
		/**
		* 幂等注册：桌面 dshmarket 热更新会把插件装载两次，第二次 `register` 抛
		* `tab type id … already registered` / `slot … already registered`。
		* cordis 会 rethrow effect 建立期的异常并中止整个 apply——那会让入口、设置页
		* 一起消失。这里把重复视为「已由存活实例注册」跳过并留痕（与 i18n 的幂等一致）。
		*/
		function registerSafely(label, register) {
			try {
				const dispose = register();
				return typeof dispose === "function" ? dispose : () => {};
			} catch (error) {
				const message = error instanceof Error ? error.message : String(error);
				if (!/already registered|already has/i.test(message)) console.warn(`[dsh-service-console] ${label} failed:`, message);
				return () => {};
			}
		}
		/** 引导页卡片的图标：`ComponentType<IconProps>`（size/className），与 settings 图标不同型 */
		function ConsoleGlyph({ size = 16, className }) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("svg", {
				viewBox: "0 0 16 16",
				width: size,
				height: size,
				className,
				"aria-hidden": "true",
				fill: "none",
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("rect", {
						x: 2.25,
						y: 3.25,
						width: 11.5,
						height: 8.5,
						rx: 2,
						stroke: "currentColor",
						strokeWidth: 1.3
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
						d: "M5 6.25 6.9 7.75 5 9.25",
						stroke: "currentColor",
						strokeWidth: 1.3,
						strokeLinecap: "round",
						strokeLinejoin: "round"
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
						d: "M8.4 9.25H11",
						stroke: "currentColor",
						strokeWidth: 1.3,
						strokeLinecap: "round"
					})
				]
			});
		}
		/**
		* tab 内容体：会话 id 由框架的 inject face 注入（不读全局 mounted，后台会话也正确）。
		* `tab.visible` 是平台为「折叠 / 后台会话」提供的信号——不可见时停止扫描与轮询，
		* 否则隐藏的面板仍每 5s 打一次本机 lsof。
		*/
		function ServiceConsoleBody({ t, sessionId, useTabInfo }) {
			const { tab } = useTabInfo();
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ServiceConsoleTab, {
				t,
				sessionId,
				visible: tab.visible
			});
		}
		/** 标签标题：注册后语言切换即时生效（未注册则用开 tab 时捕获的文案） */
		function ServiceConsoleTitle({ t }) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
				"data-dsh-sc-title": true,
				children: t("panel.title")
			});
		}
		module.exports = {
			inject: [
				"slots",
				"timer",
				"locale",
				"sidebarRight",
				"sidebarRightTabs"
			],
			apply(ctx) {
				bindTimer(ctx.timer);
				bindDockTimer(ctx.timer);
				attachLocale(ctx, NS, {
					zh: ZH_DICT,
					en: EN_DICT
				}, (t) => {
					labelT = t;
				});
				ctx.effect(() => {
					/** 当前屏幕上的 tab（无会话 / store 未 adopted 时返回 undefined，绝不抛） */
					const openTab = () => {
						try {
							const sessionId = ctx.sidebarRight.mounted.getSnapshot();
							if (sessionId === void 0) return void 0;
							const existing = ctx.sidebarRight.tabsIn(sessionId).find((tab) => tab.kind === TAB_KIND);
							return existing === void 0 ? void 0 : { id: existing.id };
						} catch {
							return;
						}
					};
					const open = () => {
						try {
							if (ctx.sidebarRight.mounted.getSnapshot() === void 0) return;
							ctx.sidebarRight.openTab(TAB_KIND);
						} catch (error) {
							console.warn("[dsh-service-console] open failed:", String(error));
						}
					};
					const toggle = () => {
						const existing = openTab();
						if (existing !== void 0) {
							try {
								ctx.sidebarRight.close(existing.id);
							} catch {}
							return;
						}
						open();
					};
					const close = () => {
						const existing = openTab();
						if (existing === void 0) return;
						try {
							ctx.sidebarRight.close(existing.id);
						} catch {}
					};
					window.addEventListener("dsh-service-console:open", open);
					window.addEventListener("dsh-service-console:close", close);
					window.addEventListener("dsh-service-console:toggle", toggle);
					return () => {
						window.removeEventListener("dsh-service-console:open", open);
						window.removeEventListener("dsh-service-console:close", close);
						window.removeEventListener("dsh-service-console:toggle", toggle);
					};
				});
				ctx.effect(() => registerSafely("tab type", () => ctx.sidebarRightTabs.register({
					id: TAB_ID,
					kind: TAB_KIND,
					priority: "extension",
					title: () => labelFn("panel.title"),
					guide: [{
						id: "open",
						order: 90,
						title: () => labelFn("panel.title"),
						description: () => labelFn("panel.subtitle"),
						icon: ConsoleGlyph
					}]
				})), "service-console: tab type");
				ctx.effect(() => registerSafely("tab body", () => ctx.slots.inject("sidebar.right.pane.tab", () => ctx.slots.register({
					name: "sidebar.right.pane.tab",
					key: TAB_ID,
					locale: NS,
					inject: (sessionId) => ({ sessionId: String(sessionId) })
				}, ServiceConsoleBody))), "service-console: tab body");
				ctx.effect(() => registerSafely("tab title", () => ctx.slots.inject("sidebar.right.pane.tab.title", () => ctx.slots.register({
					name: "sidebar.right.pane.tab.title",
					key: TAB_ID,
					locale: NS
				}, ServiceConsoleTitle))), "service-console: tab title");
				ctx.effect(() => registerSafely("header entry", () => ctx.slots.inject("conversation.session.header.utilities", () => ctx.slots.register({
					name: "conversation.session.header.utilities",
					id: "dsh-service-console",
					order: 25,
					locale: NS,
					label: () => labelFn("plugin.name"),
					inject: () => ({ openConsole: () => {
						try {
							ctx.sidebarRight.openTab(TAB_KIND);
						} catch (error) {
							console.warn("[dsh-service-console] openTab failed:", String(error));
						}
					} })
				}, ServiceConsoleEntry))), "service-console: header entry");
				ctx.effect(() => registerSafely("settings section", () => ctx.slots.inject("settings.section", () => ctx.slots.register({
					name: "settings.section",
					id: "dsh-service-console",
					order: 35,
					locale: NS,
					label: () => labelFn("plugin.name")
				}, ServiceConsoleSettings))), "service-console: settings section");
				ctx.effect(() => registerSafely("service_list card", () => ctx.slots.inject("tool.call.toolview", () => ctx.slots.register({
					name: "tool.call.toolview",
					key: "service_list",
					locale: NS
				}, ServiceListCard))), "service-console: service_list card");
				ctx.effect(() => registerSafely("dock pill", () => ctx.slots.inject("conversation.composer.dock", () => ctx.slots.register({
					name: "conversation.composer.dock",
					id: "dsh-service-console",
					order: 40,
					locale: NS,
					inject: (sessionId) => ({ sessionId: String(sessionId) })
				}, ServiceDockPill))), "service-console: dock pill");
				ctx.effect(() => registerSafely("settings icon", () => ctx.slots.inject("settings.section.icon", () => ctx.slots.register({
					name: "settings.section.icon",
					id: "dsh-service-console"
				}, ServiceConsoleIcon))), "service-console: settings icon");
			}
		};
		return module.exports;
	}
});
