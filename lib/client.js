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
		const css = ".citwcW_layer{z-index:100;pointer-events:none;position:fixed;inset:0}.citwcW_popup{background:var(--dsw-alias-bg-layer-2,#262626);border:1px solid var(--dsw-alias-border-inverted,#80808047);width:420px;box-shadow:var(--dsw-shadow-lv3,0 12px 32px #00000059);color:var(--dsw-alias-label-primary,#e8e8e8);--dsh-scrollbar-thumb:var(--dsw-alias-scrollbar-bg-l2,#80808066);--dsh-scrollbar-thumb-hover:var(--dsw-alias-scrollbar-hover-l2,#80808099);pointer-events:auto;opacity:0;transform-origin:100% 0;border-radius:16px;flex-direction:column;font:13px/1.45 -apple-system,BlinkMacSystemFont,Segoe UI,PingFang SC,Microsoft YaHei,sans-serif;transition:opacity .18s,transform .18s;display:flex;position:fixed;right:16px;overflow:hidden;transform:translateY(-8px)scale(.98)}.citwcW_popupOn{opacity:1;transform:translateY(0)scale(1)}@media (prefers-reduced-motion:reduce){.citwcW_popup{transition:none}}.citwcW_head{border-bottom:1px solid var(--dsw-alias-border-l3,#80808033);flex:none;align-items:center;gap:8px;padding:14px 16px 12px 18px;display:flex}.citwcW_headIco{color:var(--dsw-alias-state-business-primary,#4176e6);flex:none;display:inline-flex}.citwcW_headTitle{text-overflow:ellipsis;white-space:nowrap;flex:1;min-width:0;font-size:15px;font-weight:600;overflow:hidden}.citwcW_icoBtn{color:var(--dsw-alias-label-secondary,#9a9a9a);cursor:pointer;background:0 0;border:0;border-radius:8px;flex:none;justify-content:center;align-items:center;width:28px;height:28px;display:inline-flex}.citwcW_icoBtn:hover{background:var(--dsw-alias-interactive-bg-hover,#80808024);color:var(--dsw-alias-label-primary,#e8e8e8)}.citwcW_tabs{border-bottom:1px solid var(--dsw-alias-border-l3,#80808033);flex:none;gap:2px;padding:0 14px;display:flex}.citwcW_tab{height:36px;color:var(--dsw-alias-label-secondary,#9a9a9a);font:inherit;cursor:pointer;background:0 0;border:0;border-radius:10px 10px 0 0;flex:1;justify-content:center;align-items:center;gap:6px;font-size:12.5px;font-weight:500;display:inline-flex;position:relative}.citwcW_tab:hover{color:var(--dsw-alias-label-primary,#e8e8e8);background:var(--dsw-alias-interactive-bg-hover,#80808014)}.citwcW_tabOn{color:var(--dsw-alias-label-primary,#e8e8e8)}.citwcW_tabInd{background:var(--dsw-alias-state-business-primary,#4176e6);opacity:0;border-radius:999px;height:2px;transition:opacity .16s,transform .16s;position:absolute;bottom:-1px;left:24%;right:24%;transform:scaleX(.4)}.citwcW_tabOn .citwcW_tabInd{opacity:1;transform:scaleX(1)}.citwcW_tab:focus-visible{outline:2px solid var(--dsw-alias-state-business-primary,#4176e6);outline-offset:-2px}@media (prefers-reduced-motion:reduce){.citwcW_tabInd{transition:none}}.citwcW_tabBody{flex-direction:column;flex:1;min-height:0;display:flex;overflow:hidden auto}.citwcW_tabBody::-webkit-scrollbar{width:6px}.citwcW_tabBody::-webkit-scrollbar-thumb{background:var(--dsh-scrollbar-thumb);border-radius:3px}.citwcW_tabBody::-webkit-scrollbar-thumb:hover{background:var(--dsh-scrollbar-thumb-hover)}.citwcW_tabBody::-webkit-scrollbar-track{background:0 0}.citwcW_filterRow{align-items:center;gap:6px;padding:12px 16px 6px;display:flex}.citwcW_filter{min-width:0;height:30px;color:var(--dsw-alias-label-primary,#e8e8e8);border:1px solid var(--dsw-alias-border-l2,#80808059);font:inherit;background:0 0;border-radius:8px;outline:none;flex:1;padding:0 8px;font-size:12.5px}.citwcW_filter:focus-visible{border-color:var(--dsw-alias-state-business-primary,#4176e6)}.citwcW_filter::placeholder{color:var(--dsw-alias-label-caption,#8a8a8a)}.citwcW_filterClear{color:var(--dsw-alias-label-secondary,#9a9a9a);cursor:pointer;background:0 0;border:0;border-radius:6px;flex:none;justify-content:center;align-items:center;width:26px;height:26px;display:inline-flex}.citwcW_filterClear:hover{color:var(--dsw-alias-label-primary,#e8e8e8);background:var(--dsw-alias-interactive-bg-hover,#8080801f)}.citwcW_segGroup{border:1px solid var(--dsw-alias-border-l2,#80808059);border-radius:8px;flex:none;gap:2px;padding:2px;display:inline-flex}.citwcW_segBtn{color:var(--dsw-alias-label-secondary,#9a9a9a);font:inherit;cursor:pointer;background:0 0;border:0;border-radius:6px;padding:6px 7px;font-size:11.5px;line-height:1;transition:color .1s,background .1s}.citwcW_segBtn:hover{color:var(--dsw-alias-label-primary,#e8e8e8);background:var(--dsw-alias-interactive-bg-hover,#8080801f)}.citwcW_segBtnOn,.citwcW_segBtnOn:hover{background:var(--dsw-alias-state-business-primary,#4176e6);color:#fff}@media (prefers-reduced-motion:reduce){.citwcW_segBtn{transition:none}}.citwcW_hintLine{color:var(--dsw-alias-label-caption,#8a8a8a);align-items:center;gap:6px;padding:4px 18px 8px;font-size:11px;display:flex}.citwcW_hintWarn{color:var(--dsw-alias-state-warn-primary,#e7b85d)}.citwcW_liveDot{background:var(--dsw-alias-state-success-primary,#55d187);width:7px;height:7px;box-shadow:0 0 0 3px color-mix(in srgb, var(--dsw-alias-state-success-primary,#55d187) 18%, transparent);border-radius:50%;flex:none}.citwcW_row{border:1px solid var(--dsw-alias-border-l3,#80808026);background:var(--dsw-alias-bg-layer-1,#ffffff08);border-radius:12px;margin:0 12px 8px;padding:12px 16px;transition:background .12s,border-color .12s}.citwcW_row:hover{background:var(--dsw-alias-interactive-bg-hover,#80808014);border-color:var(--dsw-alias-border-l2,#80808040)}.citwcW_rowMain{flex-wrap:wrap;align-items:center;gap:8px;min-width:0;display:flex}.citwcW_rowDot{flex-shrink:0;font-size:8px;line-height:1}.citwcW_rowName{letter-spacing:-.01em;word-break:break-word;font-size:13px;font-weight:600}.citwcW_rowMeta{color:var(--dsw-alias-label-secondary,#9a9a9a);font-variant-numeric:tabular-nums;word-break:break-all;font-size:11.5px}.citwcW_rowSub{color:var(--dsw-alias-label-secondary,#9a9a9a);word-break:break-all;margin-top:4px;font-size:11.5px;line-height:1.4}.citwcW_spacer{flex:1}.citwcW_badge{white-space:nowrap;border:1px solid;border-radius:999px;padding:1px 6px;font-size:10px;font-weight:500}.citwcW_rowBtn{border:1px solid var(--dsw-alias-border-l2,#8080804d);height:24px;color:var(--dsw-alias-label-secondary,#9a9a9a);font:inherit;cursor:pointer;background:0 0;border-radius:6px;flex:none;justify-content:center;align-items:center;padding:0 7px;font-size:11px;transition:color .1s,background .1s;display:inline-flex}.citwcW_rowBtn:hover{color:var(--dsw-alias-label-primary,#e8e8e8);background:var(--dsw-alias-interactive-bg-hover,#8080801f)}.citwcW_rowAct{color:var(--dsw-alias-label-secondary,#9a9a9a);border-radius:5px;flex:none;justify-content:center;align-items:center;width:22px;height:22px;text-decoration:none;transition:color .1s,background .1s;display:inline-flex}.citwcW_rowAct:hover{color:var(--dsw-alias-state-business-primary,#4176e6);background:var(--dsw-alias-interactive-bg-hover,#8080801f)}.citwcW_confirmRow{background:color-mix(in srgb, var(--dsw-alias-state-warn-primary,#e7b85d) 8%, transparent);border:1px solid color-mix(in srgb, var(--dsw-alias-state-warn-primary,#e7b85d) 15%, transparent);border-radius:10px;flex-wrap:wrap;align-items:center;gap:6px;margin-top:10px;padding:10px 12px;display:flex}.citwcW_confirmTxt{min-width:0;color:var(--dsw-alias-label-secondary,#b0b3ba);flex:1;font-size:12px}.citwcW_confirmOk{background:var(--dsw-alias-state-error-primary,#e5484d);color:#fff;height:26px;font:inherit;cursor:pointer;border:none;border-radius:7px;flex:none;padding:0 10px;font-size:11px;font-weight:500;transition:opacity .1s}.citwcW_confirmOk:hover{opacity:.85}.citwcW_confirmOk:disabled{opacity:.55;cursor:default}.citwcW_confirmCancel{border:1px solid var(--dsw-alias-border-l2,#80808059);height:26px;color:var(--dsw-alias-label-secondary,#9a9a9a);font:inherit;cursor:pointer;background:0 0;border-radius:7px;flex:none;padding:0 10px;font-size:11px;transition:color .1s,background .1s}.citwcW_confirmCancel:hover{color:var(--dsw-alias-label-primary,#e8e8e8);background:var(--dsw-alias-interactive-bg-hover,#8080801f)}.citwcW_detailBox{border:1px solid var(--dsw-alias-border-l2,#8080804d);background:var(--dsw-alias-bg-layer-1,#00000026);box-shadow:inset 3px 0 0 var(--dsw-alias-state-business-primary,#4176e6);border-radius:10px;margin-top:10px;padding:14px}.citwcW_detailHead{justify-content:space-between;align-items:center;margin-bottom:12px;font-size:12px;font-weight:600;display:flex}.citwcW_detailAccent{color:var(--dsw-alias-state-business-primary,#4176e6);letter-spacing:.12em;text-transform:uppercase;font-size:9px;font-weight:650}.citwcW_detailGrid{grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;display:grid}.citwcW_detailGrid>div{flex-direction:column;gap:3px;min-width:0;display:flex}.citwcW_detailLabel{color:var(--dsw-alias-label-caption,#7a7d85);letter-spacing:.06em;text-transform:uppercase;font-size:10px;font-weight:600}.citwcW_detailGrid code{overflow-wrap:anywhere;word-break:break-all;color:var(--dsw-alias-label-primary,#d8d9dc);font:11px/1.4 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace}.citwcW_evidenceBlock{border-top:1px solid var(--dsw-alias-border-l3,#80808026);margin-top:14px;padding-top:12px;overflow:hidden}.citwcW_evidenceItem{color:var(--dsw-alias-label-secondary,#8a8d95);gap:6px;margin-top:5px;font-size:11px;line-height:1.4;display:flex}.citwcW_evidenceArrow{color:var(--dsw-alias-state-business-primary,#4176e6);flex:none;font-size:10px}.citwcW_note{color:var(--dsw-alias-label-caption,#8a8a8a);align-items:center;gap:8px;padding:6px 16px;font-size:12px;display:flex}.citwcW_noteErr{color:var(--dsw-alias-state-error-primary,#e5484d);padding:6px 16px;font-size:12px}.citwcW_noteWarn{color:var(--dsw-alias-state-warn-primary,#e7b85d);padding:6px 16px;font-size:12px}.citwcW_okText{color:var(--dsw-alias-state-success-primary,#55d187);margin-top:4px;font-size:12px}.citwcW_errText{color:var(--dsw-alias-state-error-primary,#e5484d);margin-top:4px;font-size:12px}.citwcW_empty{color:var(--dsw-alias-label-secondary,#9a9a9a);padding:24px 18px;font-size:12.5px}.citwcW_spin{border:2px solid var(--dsw-alias-border-l2,#80808066);border-top-color:var(--dsw-alias-state-business-primary,#4176e6);border-radius:50%;flex:none;width:13px;height:13px;animation:.7s linear infinite citwcW_sc-spin}@keyframes citwcW_sc-spin{to{transform:rotate(360deg)}}@media (prefers-reduced-motion:reduce){.citwcW_spin{animation-duration:1.6s}}.citwcW_headerBtn{border:1px solid var(--dsw-alias-border-l2,#80808059);height:32px;color:var(--dsw-alias-label-primary,#e8e8e8);cursor:pointer;background:0 0;border-radius:18px;flex:none;justify-content:center;align-items:center;gap:4px;padding:6px 12px;font-size:13px;font-weight:400;line-height:20px;display:inline-flex}.citwcW_headerBtn span,.citwcW_headerBtn svg{flex:none}.citwcW_headerBtn span{white-space:nowrap}.citwcW_headerBtn:hover{background:var(--dsw-alias-interactive-bg-hover,#8080801f)}.citwcW_headerBtnOn{color:var(--dsw-alias-state-business-primary,#4176e6);border-color:#4176e680}.citwcW_setPage{padding:8px 16px 28px}.citwcW_setSection{letter-spacing:.05em;text-transform:uppercase;color:var(--dsw-alias-label-caption,#8a8a8a);padding:10px 4px 6px;font-size:11px;font-weight:600}.citwcW_setRow{border-radius:12px;align-items:center;gap:12px;padding:9px 10px;display:flex}.citwcW_setRow:hover{background:var(--dsw-alias-interactive-bg-hover,#8080800f)}.citwcW_setInfo{flex-direction:column;flex:1;gap:2px;min-width:0;display:flex}.citwcW_setLabel{color:var(--dsw-alias-label-primary,#e8e8e8);font-size:12.5px}.citwcW_setCap{color:var(--dsw-alias-label-caption,#8a8a8a);font-size:11px}.citwcW_setInput{width:80px;min-width:80px;height:28px;color:var(--dsw-alias-label-primary,#e8e8e8);border:1px solid var(--dsw-alias-border-l2,#80808059);font:inherit;background:0 0;border-radius:8px;outline:none;flex:none;padding:0 8px;font-size:12px}.citwcW_setInput:focus-visible{border-color:var(--dsw-alias-state-business-primary,#4176e6)}.citwcW_setSelect{width:96px}.citwcW_switch{border:1px solid var(--dsw-alias-border-l2,#80808066);background:var(--dsw-alias-interactive-bg-hover,#8080802e);cursor:pointer;border-radius:999px;flex:none;width:34px;height:20px;padding:0;transition:background .15s,border-color .15s;position:relative}.citwcW_switch:after{content:\"\";background:var(--dsw-alias-label-secondary,#9a9a9a);border-radius:50%;width:14px;height:14px;transition:transform .15s;position:absolute;top:2px;left:2px}.citwcW_switch[aria-checked=true]{background:var(--dsw-alias-state-business-primary,#4176e6);border-color:#0000}.citwcW_switch[aria-checked=true]:after{background:#fff;transform:translate(14px)}@media (prefers-reduced-motion:reduce){.citwcW_switch,.citwcW_switch:after{transition:none}}.citwcW_prevBtn{border:1px solid var(--dsw-alias-border-l2,#80808059);height:28px;color:var(--dsw-alias-label-secondary,#9a9a9a);font:inherit;cursor:pointer;background:0 0;border-radius:8px;flex:none;justify-content:center;align-items:center;padding:0 10px;font-size:12px;display:inline-flex}.citwcW_prevBtn:hover{color:var(--dsw-alias-label-primary,#e8e8e8);background:var(--dsw-alias-interactive-bg-hover,#8080801f)}.citwcW_setFooter{justify-content:flex-end;padding:8px 4px 2px;display:flex}.citwcW_setNote{color:var(--dsw-alias-label-dimmed,#777);padding:2px 10px 8px;font-size:11px}.citwcW_starSection{border:1px solid var(--dsw-alias-border-l3,#80808026);background:var(--dsw-alias-bg-layer-1,#ffffff08);border-radius:12px;margin-top:12px;padding:12px 10px}.citwcW_starRow{align-items:center;gap:12px;display:flex}.citwcW_starInfo{flex-direction:column;flex:1;gap:2px;min-width:0;display:flex}.citwcW_starLabel{color:var(--dsw-alias-label-primary,#e8e8e8);font-size:12.5px}.citwcW_starLink{color:var(--dsw-alias-state-business-primary,#4176e6);text-underline-offset:2px;white-space:nowrap;flex:none;font-size:12px;line-height:1.6;text-decoration:underline}.citwcW_starLink:hover{opacity:.85}.citwcW_rowBtn:focus-visible,.citwcW_headerBtn:focus-visible,.citwcW_icoBtn:focus-visible,.citwcW_prevBtn:focus-visible,.citwcW_filter:focus-visible,.citwcW_tab:focus-visible,.citwcW_segBtn:focus-visible,.citwcW_confirmOk:focus-visible,.citwcW_confirmCancel:focus-visible{outline:2px solid var(--dsw-alias-state-business-primary,#4176e6);outline-offset:-2px}@media (width<=480px){.citwcW_popup{width:calc(100vw - 16px);right:8px}.citwcW_detailGrid{grid-template-columns:1fr}}";
		const tagId = "@jiyr0119/dsh-service-console/service-console.module.css";
		if (typeof document !== "undefined" && document.querySelector("style[data-plugin-css=" + JSON.stringify(tagId) + "]") === null) {
			const tag = document.createElement("style");
			tag.dataset.plugin = "@jiyr0119/dsh-service-console";
			tag.dataset.pluginCss = tagId;
			tag.textContent = css;
			document.head.appendChild(tag);
		}
		var service_console_module_css_default = {
			"noteErr": "citwcW_noteErr",
			"setNote": "citwcW_setNote",
			"layer": "citwcW_layer",
			"filterRow": "citwcW_filterRow",
			"setSection": "citwcW_setSection",
			"rowAct": "citwcW_rowAct",
			"detailBox": "citwcW_detailBox",
			"setFooter": "citwcW_setFooter",
			"tabOn": "citwcW_tabOn",
			"tabBody": "citwcW_tabBody",
			"rowBtn": "citwcW_rowBtn",
			"setInput": "citwcW_setInput",
			"switch": "citwcW_switch",
			"setPage": "citwcW_setPage",
			"confirmTxt": "citwcW_confirmTxt",
			"filterClear": "citwcW_filterClear",
			"popupOn": "citwcW_popupOn",
			"starInfo": "citwcW_starInfo",
			"segGroup": "citwcW_segGroup",
			"starLabel": "citwcW_starLabel",
			"row": "citwcW_row",
			"spacer": "citwcW_spacer",
			"evidenceBlock": "citwcW_evidenceBlock",
			"rowMeta": "citwcW_rowMeta",
			"confirmCancel": "citwcW_confirmCancel",
			"okText": "citwcW_okText",
			"rowMain": "citwcW_rowMain",
			"tabInd": "citwcW_tabInd",
			"hintWarn": "citwcW_hintWarn",
			"hintLine": "citwcW_hintLine",
			"setCap": "citwcW_setCap",
			"empty": "citwcW_empty",
			"confirmRow": "citwcW_confirmRow",
			"setSelect": "citwcW_setSelect",
			"rowDot": "citwcW_rowDot",
			"segBtnOn": "citwcW_segBtnOn",
			"headerBtn": "citwcW_headerBtn",
			"prevBtn": "citwcW_prevBtn",
			"tab": "citwcW_tab",
			"liveDot": "citwcW_liveDot",
			"detailAccent": "citwcW_detailAccent",
			"starRow": "citwcW_starRow",
			"icoBtn": "citwcW_icoBtn",
			"headTitle": "citwcW_headTitle",
			"confirmOk": "citwcW_confirmOk",
			"rowName": "citwcW_rowName",
			"detailLabel": "citwcW_detailLabel",
			"evidenceArrow": "citwcW_evidenceArrow",
			"head": "citwcW_head",
			"detailGrid": "citwcW_detailGrid",
			"starLink": "citwcW_starLink",
			"headIco": "citwcW_headIco",
			"setInfo": "citwcW_setInfo",
			"filter": "citwcW_filter",
			"popup": "citwcW_popup",
			"setRow": "citwcW_setRow",
			"errText": "citwcW_errText",
			"headerBtnOn": "citwcW_headerBtnOn",
			"evidenceItem": "citwcW_evidenceItem",
			"rowSub": "citwcW_rowSub",
			"note": "citwcW_note",
			"tabs": "citwcW_tabs",
			"segBtn": "citwcW_segBtn",
			"spin": "citwcW_spin",
			"sc-spin": "citwcW_sc-spin",
			"starSection": "citwcW_starSection",
			"badge": "citwcW_badge",
			"noteWarn": "citwcW_noteWarn",
			"detailHead": "citwcW_detailHead",
			"setLabel": "citwcW_setLabel"
		};
		// src/client/ServiceConsole.tsx
		/**
		* dsh-service-console — 面板组件（原生包 v2）
		*
		* 架构对齐 dsh-service-console 的 rc.5 契约:
		* - i18n: 组件通过 slot 注册项的 `locale:` 选项拿到框架合成的 `t` seat
		*   （`PropsLocale`，按 namespace 联合类型化；语言切换由渲染器按 locale revision
		*   重渲染 outlet，不再需要模块级 bind + 手动订阅）
		* - API: 通过 fetch 直连 webServer JSON 路由（不走 host.call / LLM）
		* - UI: 抽屉式面板 + Tab 栏（服务 / 设置），对标 workspace-explorer 视觉风格
		*/
		let timerCtx = null;
		function bindTimer(t) {
			timerCtx = t;
		}
		/** 动态错误码 → 词典键（err.<CODE>）；未收录的码回退 fallback */
		function trError(t, code, fallback) {
			if (!code) return fallback;
			const key = "err." + code;
			const s = t(key);
			return s === key ? fallback : s;
		}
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
		const store = {
			open: false,
			sessionId: null,
			listeners: /* @__PURE__ */ new Set()
		};
		function subscribeOpen(fn) {
			store.listeners.add(fn);
			return () => {
				store.listeners.delete(fn);
			};
		}
		function setOpen(v) {
			store.open = v;
			store.listeners.forEach((l) => l(v));
		}
		function toggleOpen() {
			setOpen(!store.open);
		}
		function closePanel() {
			setOpen(false);
		}
		/**
		* 公开的开合集成点（供快捷键、其他插件与 GUI 冒烟使用）。
		* 面板的可见性只由 store 决定，任何入口都走同一份状态，不会出现两份真相。
		*/
		const consolePanel = {
			open: () => setOpen(true),
			close: closePanel,
			toggle: toggleOpen
		};
		const OWNERSHIP_COLOR = {
			"conversation-confirmed": "var(--dsw-alias-state-success-primary, #4ade80)",
			"workspace-inferred": "var(--dsw-alias-state-warn-primary, #fbbf24)",
			"other-local": "var(--dsw-alias-label-secondary, #94a3b8)",
			unknown: "var(--dsw-alias-state-error-primary, #f87171)",
			protected: "var(--dsw-alias-state-error-primary, #f87171)"
		};
		const OWNERSHIP_KEY = {
			"conversation-confirmed": "own.conversation",
			"workspace-inferred": "own.workspace",
			"other-local": "own.other",
			unknown: "own.unknown",
			protected: "own.protected"
		};
		/** API 字符串 → 归属级别（未知值降级为 unknown，不炸 UI） */
		function ownershipLevel(v) {
			return v === "conversation-confirmed" || v === "workspace-inferred" || v === "other-local" || v === "protected" ? v : "unknown";
		}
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
		/**
		* rc.5 起每个 slot 渲染点都是 `[data-slot]` 的 `display: contents` 锚点
		* （`dsh-client-ui-renderer` 的 ANCHOR_STYLE）——它没有布局盒，
		* `getBoundingClientRect()` 全 0。必须量锚点里真正的元素子节点，
		* 否则面板恒落在 `top: 8px` 并压住会话 header。
		*/
		function realBox(anchor) {
			if (anchor === null) return null;
			const candidate = anchor.firstElementChild ?? anchor;
			const rect = candidate.getBoundingClientRect();
			return rect.height > 0 || rect.width > 0 ? candidate : null;
		}
		function popupAnchors() {
			return {
				header: realBox(document.querySelector("[data-slot=\"conversation.session.header\"]")),
				composer: realBox(document.querySelector("[data-composer-card]"))
			};
		}
		function measurePopup() {
			const vh = window.innerHeight;
			const { header, composer } = popupAnchors();
			const top = header ? Math.round(header.getBoundingClientRect().bottom) + 8 : 48;
			const composerTop = composer ? Math.round(composer.getBoundingClientRect().top) - 8 : vh - 48;
			const bottomLimit = composerTop > top ? composerTop : vh - 48;
			return {
				top,
				height: Math.max(280, bottomLimit - top)
			};
		}
		function ServiceConsoleEntry({ t, sessionId }) {
			const [on, setOn] = react.useState(store.open);
			react.useEffect(() => subscribeOpen(setOn), []);
			react.useEffect(() => {
				store.sessionId = sessionId ?? null;
			}, [sessionId]);
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
				type: "button",
				className: service_console_module_css_default.headerBtn + (on ? " " + service_console_module_css_default.headerBtnOn : ""),
				"data-dsh-sc": "entry",
				"data-dsh-sc-on": on ? "true" : "false",
				onClick: toggleOpen,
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
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
							type: "button",
							role: "switch",
							"aria-checked": config.showUnknown,
							className: service_console_module_css_default.switch,
							onClick: () => updateConfig({ showUnknown: !config.showUnknown })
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
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
							type: "button",
							role: "switch",
							"aria-checked": config.forceKill,
							className: service_console_module_css_default.switch,
							onClick: () => updateConfig({ forceKill: !config.forceKill })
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
		function ServiceConsolePanel({ t }) {
			const tr = t;
			const [on, setOn] = react.useState(store.open);
			const [shown, setShown] = react.useState(false);
			const [closing, setClosing] = react.useState(false);
			const [rect, setRect] = react.useState({
				top: 48,
				height: 480
			});
			const [tab, setTab] = react.useState("services");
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
			react.useEffect(() => subscribeOpen(setOn), []);
			react.useEffect(() => {
				if (on) {
					setClosing(false);
					setShown(false);
					const raf = requestAnimationFrame(() => setShown(true));
					return () => cancelAnimationFrame(raf);
				}
				setShown(false);
				setClosing(true);
				const t = setTimeout(() => setClosing(false), 200);
				return () => clearTimeout(t);
			}, [on]);
			react.useEffect(() => {
				const onKey = (e) => {
					if (e.key === "Escape") closePanel();
				};
				document.addEventListener("keydown", onKey);
				return () => document.removeEventListener("keydown", onKey);
			}, []);
			react.useEffect(() => {
				const update = () => setRect(measurePopup());
				update();
				const ro = new ResizeObserver(update);
				const { header, composer } = popupAnchors();
				if (header) ro.observe(header);
				if (composer) ro.observe(composer);
				window.addEventListener("resize", update);
				return () => {
					ro.disconnect();
					window.removeEventListener("resize", update);
				};
			}, []);
			react.useEffect(() => () => {
				timeoutRef.current?.();
			}, []);
			react.useEffect(() => {
				if (!on) return;
				api("config", {}).then((res) => {
					const c = res?.data?.config ?? null;
					if (!c) return;
					setConfig(c);
					if (!scopeTouched.current) setScope(c.defaultScope);
				}).catch(() => {});
			}, [on]);
			const scan = react.useCallback(() => {
				const at = (/* @__PURE__ */ new Date()).toLocaleTimeString();
				setView((v) => ({
					phase: "scanning",
					at,
					data: v.data,
					err: null
				}));
				timeoutRef.current?.();
				timeoutRef.current = timerCtx?.timeout(() => {
					setView((v) => v.phase === "scanning" ? {
						phase: "timeout",
						at,
						data: v.data,
						err: "timeout"
					} : v);
				}, 8e3) ?? null;
				api("services/scan", { sessionId: store.sessionId ?? void 0 }).then((res) => {
					timeoutRef.current?.();
					timeoutRef.current = null;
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
			}, []);
			react.useEffect(() => {
				if (on && view.phase === "idle") scan();
			}, [
				on,
				scan,
				view.phase
			]);
			react.useEffect(() => {
				if (!on || tab !== "services" || !config) return;
				if (!config.refreshInterval || view.phase === "scanning") return;
				const cancel = timerCtx?.timeout(() => scan(), config.refreshInterval);
				return () => {
					cancel?.();
				};
			}, [
				on,
				tab,
				config,
				view.phase,
				scan
			]);
			if (!on && !closing) return null;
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
			const servicesBody = /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [
				/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: service_console_module_css_default.filterRow,
					children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							className: service_console_module_css_default.segGroup,
							role: "group",
							"aria-label": tr("settings.defaultScope"),
							children: [
								"conversation",
								"workspace",
								"machine"
							].map((s) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								className: service_console_module_css_default.segBtn + (scope === s ? " " + service_console_module_css_default.segBtnOn : ""),
								"aria-pressed": scope === s,
								onClick: () => {
									scopeTouched.current = true;
									setScope(s);
								},
								children: tr(SCOPE_KEY[s])
							}, s))
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
							className: service_console_module_css_default.filter,
							type: "text",
							value: query,
							placeholder: tr("search.ph"),
							onChange: (e) => setQuery(e.target.value)
						}),
						query !== "" ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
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
						}) : null
					]
				}),
				/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: service_console_module_css_default.hintLine,
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { className: service_console_module_css_default.liveDot }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						className: scope === "machine" ? service_console_module_css_default.hintWarn : void 0,
						children: scope === "machine" ? "⚠ " + tr("scope.machineWarn") : tr("panel.subtitle")
					})]
				}),
				view.phase === "scanning" ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: service_console_module_css_default.note,
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { className: service_console_module_css_default.spin }), tr("status.scanning")]
				}) : view.phase === "error" || view.phase === "timeout" ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: service_console_module_css_default.noteErr,
					children: [
						tr("status.error"),
						": ",
						view.err
					]
				}) : null,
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
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: service_console_module_css_default.badge,
										style: { color: badgeColor },
										children: tr(badgeKey)
									}),
									svc.restartable ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: service_console_module_css_default.badge,
										style: { color: "var(--dsw-alias-state-success-primary, #4ade80)" },
										children: "↻"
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
										onClick: (e) => {
											e.stopPropagation();
											runAction(svc, "stop");
										},
										children: isConfirming && confirming.action === "stop" ? tr("confirm.stop") : tr("action.stop")
									}) : null,
									svc.restartable && canControl ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
										type: "button",
										className: service_console_module_css_default.rowBtn,
										onClick: (e) => {
											e.stopPropagation();
											runAction(svc, "restart");
										},
										children: isConfirming && confirming.action === "restart" ? tr("confirm.restart") : tr("action.restart")
									}) : null,
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
										type: "button",
										className: service_console_module_css_default.rowBtn,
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
								children: [
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: service_console_module_css_default.confirmTxt,
										children: tr("confirm.txt", {
											name: svc.name,
											pid: String(svc.pid),
											action: confirming.action === "stop" ? tr("action.stop") : tr("action.restart")
										})
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
										type: "button",
										className: service_console_module_css_default.confirmOk,
										disabled: pending,
										onClick: () => confirmAction(svc, confirming.action),
										children: pending ? tr("action.pending") : tr("action.confirm")
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
										type: "button",
										className: service_console_module_css_default.confirmCancel,
										onClick: () => setConfirming(null),
										children: tr("action.cancel")
									})
								]
							}) : null,
							expanded === svc.id ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: service_console_module_css_default.detailBox,
								role: "region",
								"aria-label": tr("detail.title"),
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
							}) : null
						]
					}, svc.id);
				})
			] });
			const settingsBody = /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ServiceConsoleSettings, {
				t: tr,
				onSaved: setConfig
			});
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: service_console_module_css_default.layer,
				children: [toast ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Toast, {
					text: toast.text,
					tone: toast.tone,
					onDone: () => setToast(null)
				}, toast.seq) : null, /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: service_console_module_css_default.popup + (shown ? " " + service_console_module_css_default.popupOn : ""),
					"data-window-drag-exclude": true,
					"data-dsh-sc": "panel",
					"data-dsh-sc-phase": view.phase,
					"data-dsh-sc-tab": tab,
					style: {
						top: rect.top,
						height: rect.height
					},
					children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: service_console_module_css_default.head,
							children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: service_console_module_css_default.headIco,
									children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("svg", {
										viewBox: "0 0 16 16",
										width: 17,
										height: 17,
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
									})
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
									className: service_console_module_css_default.headTitle,
									children: tr("panel.title")
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
									type: "button",
									className: service_console_module_css_default.icoBtn,
									onClick: scan,
									title: tr("status.lastScan"),
									"aria-label": tr("status.lastScan"),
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
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
									type: "button",
									className: service_console_module_css_default.icoBtn,
									onClick: closePanel,
									title: tr("action.cancel"),
									"aria-label": tr("action.cancel"),
									children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("svg", {
										viewBox: "0 0 16 16",
										width: 14,
										height: 14,
										children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
											d: "M4 4l8 8M12 4l-8 8",
											fill: "none",
											stroke: "currentColor",
											strokeWidth: 1.5,
											strokeLinecap: "round"
										})
									})
								})
							]
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: service_console_module_css_default.tabs,
							role: "tablist",
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
								type: "button",
								role: "tab",
								"data-dsh-sc-tabbtn": "services",
								"aria-selected": tab === "services",
								className: service_console_module_css_default.tab + (tab === "services" ? " " + service_console_module_css_default.tabOn : ""),
								onClick: () => setTab("services"),
								children: [
									/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("svg", {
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
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: tr("tab.services") }),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { className: service_console_module_css_default.tabInd })
								]
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
								type: "button",
								role: "tab",
								"data-dsh-sc-tabbtn": "settings",
								"aria-selected": tab === "settings",
								className: service_console_module_css_default.tab + (tab === "settings" ? " " + service_console_module_css_default.tabOn : ""),
								onClick: () => setTab("settings"),
								children: [
									/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("svg", {
										viewBox: "0 0 16 16",
										width: 13,
										height: 13,
										"aria-hidden": "true",
										children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("circle", {
											cx: 8,
											cy: 8,
											r: 2.5,
											fill: "none",
											stroke: "currentColor",
											strokeWidth: 1.3
										}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
											d: "M8 4.3V2.9M8 13.1v-1.4M4.3 8H2.9M13.1 8h-1.4M5.2 5.2L4.1 4.1M11.9 11.9l-1.1-1.1M5.2 10.8L4.1 11.9M11.9 4.1l-1.1 1.1",
											fill: "none",
											stroke: "currentColor",
											strokeWidth: 1.2,
											strokeLinecap: "round"
										})]
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: tr("tab.settings") }),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { className: service_console_module_css_default.tabInd })
								]
							})]
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							className: service_console_module_css_default.tabBody,
							children: tab === "services" ? servicesBody : settingsBody
						})
					]
				})]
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
			"svc.ports": "端口",
			"svc.pid": "pid",
			"svc.command": "命令",
			"svc.cwd": "工作目录",
			"action.stop": "停止",
			"action.restart": "重启",
			"action.detail": "详情",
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
			"svc.ports": "Ports",
			"svc.pid": "pid",
			"svc.command": "Command",
			"svc.cwd": "Working dir",
			"action.stop": "Stop",
			"action.restart": "Restart",
			"action.detail": "Detail",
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
		const NS = "dsh-service-console";
		let labelT = null;
		function labelFn(key) {
			return labelT ? labelT(key) : key;
		}
		module.exports = {
			inject: ["slots", "timer"],
			apply(ctx) {
				bindTimer(ctx.timer);
				attachLocale(ctx, NS, {
					zh: ZH_DICT,
					en: EN_DICT
				}, (t) => {
					labelT = t;
				});
				ctx.effect(() => {
					const open = () => consolePanel.open();
					const close = () => consolePanel.close();
					const toggle = () => consolePanel.toggle();
					window.addEventListener("dsh-service-console:open", open);
					window.addEventListener("dsh-service-console:close", close);
					window.addEventListener("dsh-service-console:toggle", toggle);
					return () => {
						window.removeEventListener("dsh-service-console:open", open);
						window.removeEventListener("dsh-service-console:close", close);
						window.removeEventListener("dsh-service-console:toggle", toggle);
					};
				});
				ctx.effect(() => ctx.slots.inject("conversation.session.header.utilities", () => ctx.slots.register({
					name: "conversation.session.header.utilities",
					id: "dsh-service-console",
					order: 25,
					locale: NS,
					label: () => labelFn("plugin.name")
				}, ServiceConsoleEntry)));
				ctx.effect(() => ctx.slots.inject("shell.overlay", () => ctx.slots.register({
					name: "shell.overlay",
					id: "dsh-service-console-panel",
					locale: NS
				}, ServiceConsolePanel)));
				ctx.effect(() => ctx.slots.inject("settings.section", () => ctx.slots.register({
					name: "settings.section",
					id: "dsh-service-console",
					order: 35,
					locale: NS,
					label: () => labelFn("plugin.name")
				}, ServiceConsoleSettings)));
				ctx.effect(() => ctx.slots.inject("settings.section.icon", () => ctx.slots.register({
					name: "settings.section.icon",
					id: "dsh-service-console"
				}, ServiceConsoleIcon)));
			}
		};
		return module.exports;
	}
});
