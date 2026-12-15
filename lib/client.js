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
		const css$1 = ".citwcW_console{height:100%;min-height:0;color:var(--dsw-alias-label-primary,#e8e8e8);--dsh-scrollbar-thumb:var(--dsw-alias-scrollbar-bg-l2,#80808066);--dsh-scrollbar-thumb-hover:var(--dsw-alias-scrollbar-hover-l2,#80808099);flex-direction:column;font:13px/1.45 -apple-system,BlinkMacSystemFont,Segoe UI,PingFang SC,Microsoft YaHei,sans-serif;display:flex;overflow:hidden}.citwcW_toolbar{flex:none;align-items:center;gap:8px;padding:10px 12px 6px;display:flex}.citwcW_scroll{flex:1;min-height:0;padding-bottom:12px;overflow:hidden auto}.citwcW_scroll::-webkit-scrollbar{width:6px}.citwcW_scroll::-webkit-scrollbar-thumb{background:var(--dsh-scrollbar-thumb);border-radius:3px}.citwcW_scroll::-webkit-scrollbar-thumb:hover{background:var(--dsh-scrollbar-thumb-hover)}.citwcW_scroll::-webkit-scrollbar-track{background:0 0}.citwcW_headerBtn{border:1px solid var(--dsw-alias-border-l2,#8080804d);height:28px;color:var(--dsw-alias-label-secondary,#9a9a9a);font:inherit;cursor:pointer;background:0 0;border-radius:8px;align-items:center;gap:5px;padding:0 10px;font-size:12px;transition:color .1s,background .1s,border-color .1s;display:inline-flex}.citwcW_headerBtn:hover{color:var(--dsw-alias-label-primary,#e8e8e8);background:var(--dsw-alias-interactive-bg-hover,#80808024);border-color:var(--dsw-alias-border-l1,#80808066)}.citwcW_headerBtn:focus-visible{outline:2px solid var(--dsw-alias-state-business-primary,#4176e6);outline-offset:1px}.citwcW_icoBtn{width:26px;height:26px;color:var(--dsw-alias-label-secondary,#9a9a9a);cursor:pointer;background:0 0;border:0;border-radius:7px;flex:none;justify-content:center;align-items:center;margin-left:auto;display:inline-flex}.citwcW_icoBtn:hover{background:var(--dsw-alias-interactive-bg-hover,#80808024);color:var(--dsw-alias-label-primary,#e8e8e8)}.citwcW_filterRow{align-items:center;gap:6px;padding:12px 16px 6px;display:flex}.citwcW_filter{flex:1;min-width:0}.citwcW_filterClear{color:var(--dsw-alias-label-secondary,#9a9a9a);cursor:pointer;background:0 0;border:0;border-radius:6px;flex:none;justify-content:center;align-items:center;width:26px;height:26px;display:inline-flex}.citwcW_filterClear:hover{color:var(--dsw-alias-label-primary,#e8e8e8);background:var(--dsw-alias-interactive-bg-hover,#8080801f)}.citwcW_hintLine{color:var(--dsw-alias-label-secondary,#9a9a9a);align-items:center;gap:6px;padding:4px 18px 8px;font-size:11.5px;display:flex}.citwcW_hintWarn{color:var(--dsw-alias-state-warn-primary,#e7b85d)}.citwcW_row{border:1px solid var(--dsw-alias-border-l3,#80808026);background:var(--dsw-alias-bg-layer-1,#ffffff08);border-radius:12px;margin:0 12px 8px;padding:12px 16px;transition:background .12s,border-color .12s}.citwcW_row:hover{background:var(--dsw-alias-interactive-bg-hover,#80808014);border-color:var(--dsw-alias-border-l2,#80808040)}.citwcW_rowMain{flex-wrap:wrap;align-items:center;gap:8px;min-width:0;display:flex}.citwcW_rowDot{flex-shrink:0;font-size:8px;line-height:1}.citwcW_rowName{letter-spacing:-.01em;word-break:break-word;font-size:13px;font-weight:600}.citwcW_rowMeta{color:var(--dsw-alias-label-secondary,#9a9a9a);font-variant-numeric:tabular-nums;word-break:break-all;font-size:11.5px}.citwcW_rowSub{color:var(--dsw-alias-label-secondary,#9a9a9a);word-break:break-all;margin-top:4px;font-size:11.5px;line-height:1.4}.citwcW_spacer{flex:1}.citwcW_rowBtn{border:1px solid var(--dsw-alias-border-l2,#8080804d);height:24px;color:var(--dsw-alias-label-secondary,#9a9a9a);font:inherit;cursor:pointer;background:0 0;border-radius:6px;flex:none;justify-content:center;align-items:center;padding:0 7px;font-size:11px;transition:color .1s,background .1s;display:inline-flex}.citwcW_rowBtn:hover{color:var(--dsw-alias-label-primary,#e8e8e8);background:var(--dsw-alias-interactive-bg-hover,#8080801f)}.citwcW_rowAct{color:var(--dsw-alias-label-secondary,#9a9a9a);border-radius:5px;flex:none;justify-content:center;align-items:center;width:22px;height:22px;text-decoration:none;transition:color .1s,background .1s;display:inline-flex}.citwcW_rowAct:hover{color:var(--dsw-alias-state-business-primary,#4176e6);background:var(--dsw-alias-interactive-bg-hover,#8080801f)}.citwcW_confirmRow{background:color-mix(in srgb, var(--dsw-alias-state-warn-primary,#e7b85d) 8%, transparent);border:1px solid color-mix(in srgb, var(--dsw-alias-state-warn-primary,#e7b85d) 15%, transparent);border-radius:10px;flex-wrap:wrap;align-items:center;gap:6px;margin-top:10px;padding:10px 12px;display:flex}.citwcW_confirmTxt{min-width:0;color:var(--dsw-alias-label-secondary,#b0b3ba);flex:1;font-size:12px}.citwcW_detailBox{border:1px solid var(--dsw-alias-border-l2,#8080804d);background:var(--dsw-alias-bg-layer-1,#00000026);box-shadow:inset 3px 0 0 var(--dsw-alias-state-business-primary,#4176e6);border-radius:10px;margin-top:10px;padding:14px}.citwcW_detailHead{justify-content:space-between;align-items:center;margin-bottom:12px;font-size:12px;font-weight:600;display:flex}.citwcW_detailAccent{color:var(--dsw-alias-state-business-primary,#4176e6);letter-spacing:.12em;text-transform:uppercase;font-size:9px;font-weight:650}.citwcW_detailGrid{grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;display:grid}.citwcW_detailGrid>div{flex-direction:column;gap:3px;min-width:0;display:flex}.citwcW_detailLabel{color:var(--dsw-alias-label-secondary,#9a9a9a);letter-spacing:.06em;text-transform:uppercase;font-size:10.5px;font-weight:600}.citwcW_detailGrid code{overflow-wrap:anywhere;word-break:break-all;color:var(--dsw-alias-label-primary,#d8d9dc);font:11px/1.4 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace}.citwcW_evidenceBlock{border-top:1px solid var(--dsw-alias-border-l3,#80808026);margin-top:14px;padding-top:12px;overflow:hidden}.citwcW_evidenceItem{color:var(--dsw-alias-label-secondary,#8a8d95);gap:6px;margin-top:5px;font-size:11px;line-height:1.4;display:flex}.citwcW_evidenceArrow{color:var(--dsw-alias-state-business-primary,#4176e6);flex:none;font-size:10px}.citwcW_note{color:var(--dsw-alias-label-secondary,#9a9a9a);align-items:center;gap:8px;padding:6px 16px;font-size:12px;display:flex}.citwcW_noteErr{color:var(--dsw-alias-label-secondary,#9a9a9a);border-left:2px solid var(--dsw-alias-state-error-primary,#e5484d);padding:6px 16px;font-size:12px}.citwcW_noteWarn{color:var(--dsw-alias-label-secondary,#9a9a9a);border-left:2px solid var(--dsw-alias-state-warn-primary,#e7b85d);padding:6px 16px;font-size:12px}.citwcW_okText{color:var(--dsw-alias-label-secondary,#9a9a9a);border-left:2px solid var(--dsw-alias-state-success-primary,#55d187);margin-top:4px;padding-left:6px;font-size:12px}.citwcW_errText{color:var(--dsw-alias-label-secondary,#9a9a9a);border-left:2px solid var(--dsw-alias-state-error-primary,#e5484d);margin-top:4px;padding-left:6px;font-size:12px}.citwcW_empty{color:var(--dsw-alias-label-secondary,#9a9a9a);padding:24px 18px;font-size:12.5px}.citwcW_spin{border:2px solid var(--dsw-alias-border-l2,#80808066);border-top-color:var(--dsw-alias-state-business-primary,#4176e6);border-radius:50%;flex:none;width:13px;height:13px;animation:.7s linear infinite citwcW_sc-spin}@keyframes citwcW_sc-spin{to{transform:rotate(360deg)}}@media (prefers-reduced-motion:reduce){.citwcW_spin{animation-duration:1.6s}}.citwcW_setPage{padding:8px 16px 28px}.citwcW_setSection{letter-spacing:.05em;text-transform:uppercase;color:var(--dsw-alias-label-secondary,#9a9a9a);padding:10px 4px 6px;font-size:11px;font-weight:600}.citwcW_setRow{border-radius:12px;align-items:center;gap:12px;padding:9px 10px;display:flex}.citwcW_setRow:hover{background:var(--dsw-alias-interactive-bg-hover,#8080800f)}.citwcW_setInfo{flex-direction:column;flex:1;gap:2px;min-width:0;display:flex}.citwcW_setLabel{color:var(--dsw-alias-label-primary,#e8e8e8);font-size:12.5px}.citwcW_setCap{color:var(--dsw-alias-label-secondary,#9a9a9a);font-size:11.5px}.citwcW_setInput{width:80px;min-width:80px;height:28px;color:var(--dsw-alias-label-primary,#e8e8e8);border:1px solid var(--dsw-alias-border-l2,#80808059);font:inherit;background:0 0;border-radius:8px;flex:none;padding:0 8px;font-size:12px}.citwcW_setInput:focus-visible{border-color:var(--dsw-alias-state-business-primary,#4176e6);outline:2px solid var(--dsw-alias-state-business-primary,#4176e6);outline-offset:1px}.citwcW_setSelect{width:96px}.citwcW_prevBtn{border:1px solid var(--dsw-alias-border-l2,#80808059);height:28px;color:var(--dsw-alias-label-secondary,#9a9a9a);font:inherit;cursor:pointer;background:0 0;border-radius:8px;flex:none;justify-content:center;align-items:center;padding:0 10px;font-size:12px;display:inline-flex}.citwcW_prevBtn:hover{color:var(--dsw-alias-label-primary,#e8e8e8);background:var(--dsw-alias-interactive-bg-hover,#8080801f)}.citwcW_setFooter{justify-content:flex-end;padding:8px 4px 2px;display:flex}.citwcW_setNote{color:var(--dsw-alias-label-dimmed,#777);padding:2px 10px 8px;font-size:11px}.citwcW_starSection{border:1px solid var(--dsw-alias-border-l3,#80808026);background:var(--dsw-alias-bg-layer-1,#ffffff08);border-radius:12px;margin-top:12px;padding:12px 10px}.citwcW_starRow{align-items:center;gap:12px;display:flex}.citwcW_starInfo{flex-direction:column;flex:1;gap:2px;min-width:0;display:flex}.citwcW_starLabel{color:var(--dsw-alias-label-primary,#e8e8e8);font-size:12.5px}.citwcW_starLink{color:var(--dsw-alias-state-business-primary,#4176e6);text-underline-offset:2px;white-space:nowrap;flex:none;font-size:12px;line-height:1.6;text-decoration:underline}.citwcW_starLink:hover{opacity:.85}.citwcW_rowBtn:focus-visible,.citwcW_headerBtn:focus-visible,.citwcW_icoBtn:focus-visible,.citwcW_prevBtn:focus-visible,.citwcW_filterClear:focus-visible,.citwcW_rowAct:focus-visible,.citwcW_setInput:focus-visible{outline:2px solid var(--dsw-alias-state-business-primary,#4176e6);outline-offset:-2px}@media (width<=480px){.citwcW_detailGrid{grid-template-columns:1fr}}.citwcW_dockPill{border:1px solid var(--dsw-alias-border-l2,#8080804d);height:24px;color:var(--dsw-alias-label-secondary,#9a9a9a);font:inherit;cursor:pointer;pointer-events:auto;background:0 0;border-radius:999px;align-items:center;gap:6px;margin:2px 0 4px;padding:0 10px;font-size:11.5px;transition:color .1s,background .1s,border-color .1s;display:inline-flex}.citwcW_dockPill:hover{color:var(--dsw-alias-label-primary,#e8e8e8);background:var(--dsw-alias-interactive-bg-hover,#8080801f);border-color:var(--dsw-alias-border-l1,#80808066)}.citwcW_dockPill:focus-visible{outline:2px solid var(--dsw-alias-state-business-primary,#4176e6);outline-offset:1px}.citwcW_dockPillPorts{color:var(--dsw-alias-label-secondary,#9a9a9a);font-variant-numeric:tabular-nums}@media (prefers-reduced-motion:reduce){.citwcW_dockPill{transition:none}.citwcW_console *,.citwcW_console :before,.citwcW_console :after{transition:none!important;animation:none!important}}.citwcW_dock{box-sizing:border-box;width:calc(100% - var(--dsh-composer-side-clearance) - var(--dsh-composer-side-clearance) - var(--dsh-composer-dock-inset) - var(--dsh-composer-dock-inset) - var(--dsh-composer-dock-inset) - var(--dsh-composer-dock-inset));max-width:calc(var(--dsh-composer-card-max-width) - var(--dsh-composer-dock-inset) - var(--dsh-composer-dock-inset) - var(--dsh-composer-dock-inset) - var(--dsh-composer-dock-inset));border-radius:var(--dsw-radius-lg,12px);background:var(--dsw-specific-menu,#282828eb);backdrop-filter:var(--dsw-menu-backdrop-filter,blur(12px));box-shadow:var(--dsw-elevation-panel,0 8px 24px #0000003d);--dsh-scrollbar-thumb:var(--dsw-alias-scrollbar-bg-l2);--dsh-scrollbar-thumb-hover:var(--dsw-alias-scrollbar-hover-l2);color:var(--dsw-alias-label-primary,#e8e8e8);border:0;flex:none;margin:0 auto;font:13px/1.45 -apple-system,BlinkMacSystemFont,Segoe UI,PingFang SC,Microsoft YaHei,sans-serif;overflow:hidden}.citwcW_dockHead{align-items:center;gap:4px;padding:4px 8px 4px 10px;display:flex}.citwcW_dockToggle{min-width:0;color:inherit;font:inherit;text-align:left;cursor:pointer;background:0 0;border:0;border-radius:8px;flex:auto;align-items:center;gap:8px;padding:2px 4px;display:flex}.citwcW_dockToggle:hover{background:var(--dsw-alias-interactive-bg-hover,#8080801f)}.citwcW_dockToggle:focus-visible{outline:2px solid var(--dsw-alias-state-business-primary,#4176e6);outline-offset:1px}.citwcW_dockLead{color:var(--dsw-alias-label-tertiary,#9a9a9a);flex:none;place-items:center;display:grid}.citwcW_dockTitle{flex:none;font-size:13px;font-weight:500;line-height:22px}.citwcW_dockSummary{min-width:0;color:var(--dsw-alias-label-tertiary,#9a9a9a);white-space:nowrap;text-overflow:ellipsis;flex:auto;gap:6px;font-size:12px;display:flex;overflow:hidden}.citwcW_dockPorts{color:var(--dsw-alias-label-secondary,#b0b3ba);font-variant-numeric:tabular-nums;text-overflow:ellipsis;overflow:hidden}.citwcW_dockChevron{color:var(--dsw-alias-label-tertiary,#9a9a9a);flex:none}.citwcW_dockOpen{height:24px;color:var(--dsw-alias-label-secondary,#9a9a9a);font:inherit;cursor:pointer;background:0 0;border:1px solid #0000;border-radius:6px;flex:none;padding:0 8px;font-size:11.5px}.citwcW_dockOpen:hover{color:var(--dsw-alias-label-primary,#e8e8e8);background:var(--dsw-alias-interactive-bg-hover,#8080801f)}.citwcW_dockOpen:focus-visible{outline:2px solid var(--dsw-alias-state-business-primary,#4176e6);outline-offset:-2px}.citwcW_dockList{flex-direction:column;gap:1px;max-height:180px;margin:0;padding:0 6px 6px;list-style:none;display:flex;overflow-y:auto}.citwcW_dockRow{min-width:0;min-height:28px;color:var(--dsw-alias-label-secondary,#b0b3ba);border-radius:7px;align-items:center;gap:8px;padding:2px 6px;display:flex}.citwcW_dockRow:hover{background:var(--dsw-alias-interactive-bg-hover,#80808014)}.citwcW_dockName{min-width:0;max-width:46%;color:var(--dsw-alias-label-primary,#e8e8e8);white-space:nowrap;text-overflow:ellipsis;flex:0 auto;font-size:12.5px;overflow:hidden}.citwcW_dockMeta{max-width:34%;color:var(--dsw-alias-label-tertiary,#9a9a9a);font-variant-numeric:tabular-nums;white-space:nowrap;text-overflow:ellipsis;flex:none;font-size:11px;overflow:hidden}.citwcW_dockSpacer{flex:auto;min-width:4px}.citwcW_dockActions{flex:none;align-items:center;gap:4px;display:inline-flex}.citwcW_dockAct,.citwcW_dockBtn,.citwcW_dockBtnPrimary{border:1px solid var(--dsw-alias-border-l2,#8080804d);height:22px;color:var(--dsw-alias-label-secondary,#9a9a9a);font:inherit;cursor:pointer;background:0 0;border-radius:6px;flex:none;justify-content:center;align-items:center;padding:0 7px;font-size:11px;line-height:1;text-decoration:none;display:inline-flex}.citwcW_dockAct:hover,.citwcW_dockBtn:hover{color:var(--dsw-alias-label-primary,#e8e8e8);background:var(--dsw-alias-interactive-bg-hover,#8080801f)}.citwcW_dockBtnPrimary{border-color:var(--dsw-alias-state-business-primary,#4176e6);background:var(--dsw-alias-state-business-primary,#4176e6);color:#fff}.citwcW_dockBtnPrimary:hover{filter:brightness(1.08)}.citwcW_dockAct:focus-visible,.citwcW_dockBtn:focus-visible,.citwcW_dockBtnPrimary:focus-visible{outline:2px solid var(--dsw-alias-state-business-primary,#4176e6);outline-offset:-2px}.citwcW_dockBtn:disabled,.citwcW_dockBtnPrimary:disabled{opacity:.55;cursor:default}.citwcW_dockConfirm{flex:none;align-items:center;gap:6px;display:inline-flex}.citwcW_dockConfirmTxt{max-width:240px;color:var(--dsw-alias-label-secondary,#b0b3ba);white-space:nowrap;text-overflow:ellipsis;font-size:11.5px;overflow:hidden}.citwcW_dockNotice{border-left:2px solid var(--dsw-alias-state-error-primary,#e5484d);color:var(--dsw-alias-label-secondary,#b0b3ba);margin:0 12px 6px;padding:1px 0 1px 8px;font-size:11.5px}.citwcW_dockNotice[data-ok]{border-left-color:var(--dsw-alias-state-success-primary,#55d187)}@media (prefers-reduced-motion:reduce){.citwcW_dock *{transition:none!important}}";
		const tagId$1 = "@jiyr0119/dsh-service-console/service-console.module.css";
		if (typeof document !== "undefined" && document.querySelector("style[data-plugin-css=" + JSON.stringify(tagId$1) + "]") === null) {
			const tag = document.createElement("style");
			tag.dataset.plugin = "@jiyr0119/dsh-service-console";
			tag.dataset.pluginCss = tagId$1;
			tag.textContent = css$1;
			document.head.appendChild(tag);
		}
		var service_console_module_css_default = {
			"noteWarn": "citwcW_noteWarn",
			"filterClear": "citwcW_filterClear",
			"setSection": "citwcW_setSection",
			"detailBox": "citwcW_detailBox",
			"setSelect": "citwcW_setSelect",
			"detailAccent": "citwcW_detailAccent",
			"row": "citwcW_row",
			"setFooter": "citwcW_setFooter",
			"rowName": "citwcW_rowName",
			"starLabel": "citwcW_starLabel",
			"console": "citwcW_console",
			"noteErr": "citwcW_noteErr",
			"starSection": "citwcW_starSection",
			"spacer": "citwcW_spacer",
			"hintLine": "citwcW_hintLine",
			"detailHead": "citwcW_detailHead",
			"headerBtn": "citwcW_headerBtn",
			"scroll": "citwcW_scroll",
			"note": "citwcW_note",
			"empty": "citwcW_empty",
			"setLabel": "citwcW_setLabel",
			"dockHead": "citwcW_dockHead",
			"hintWarn": "citwcW_hintWarn",
			"setInput": "citwcW_setInput",
			"dockChevron": "citwcW_dockChevron",
			"dockAct": "citwcW_dockAct",
			"setPage": "citwcW_setPage",
			"dockBtn": "citwcW_dockBtn",
			"dockConfirmTxt": "citwcW_dockConfirmTxt",
			"dockNotice": "citwcW_dockNotice",
			"toolbar": "citwcW_toolbar",
			"confirmRow": "citwcW_confirmRow",
			"setInfo": "citwcW_setInfo",
			"detailGrid": "citwcW_detailGrid",
			"spin": "citwcW_spin",
			"starInfo": "citwcW_starInfo",
			"dockList": "citwcW_dockList",
			"evidenceArrow": "citwcW_evidenceArrow",
			"starRow": "citwcW_starRow",
			"rowMeta": "citwcW_rowMeta",
			"rowMain": "citwcW_rowMain",
			"dockMeta": "citwcW_dockMeta",
			"dockName": "citwcW_dockName",
			"dockConfirm": "citwcW_dockConfirm",
			"dockSummary": "citwcW_dockSummary",
			"starLink": "citwcW_starLink",
			"filter": "citwcW_filter",
			"dockOpen": "citwcW_dockOpen",
			"setRow": "citwcW_setRow",
			"dockPillPorts": "citwcW_dockPillPorts",
			"errText": "citwcW_errText",
			"confirmTxt": "citwcW_confirmTxt",
			"setCap": "citwcW_setCap",
			"dockPill": "citwcW_dockPill",
			"dockToggle": "citwcW_dockToggle",
			"dockLead": "citwcW_dockLead",
			"evidenceItem": "citwcW_evidenceItem",
			"evidenceBlock": "citwcW_evidenceBlock",
			"icoBtn": "citwcW_icoBtn",
			"rowBtn": "citwcW_rowBtn",
			"dockSpacer": "citwcW_dockSpacer",
			"dockRow": "citwcW_dockRow",
			"dockTitle": "citwcW_dockTitle",
			"rowAct": "citwcW_rowAct",
			"dockBtnPrimary": "citwcW_dockBtnPrimary",
			"dockActions": "citwcW_dockActions",
			"rowDot": "citwcW_rowDot",
			"prevBtn": "citwcW_prevBtn",
			"sc-spin": "citwcW_sc-spin",
			"filterRow": "citwcW_filterRow",
			"setNote": "citwcW_setNote",
			"dock": "citwcW_dock",
			"detailLabel": "citwcW_detailLabel",
			"okText": "citwcW_okText",
			"rowSub": "citwcW_rowSub",
			"dockPorts": "citwcW_dockPorts"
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
				const firstPort = ports.split(",")[0]?.trim() ?? "";
				rows.push({
					id,
					name: typeof raw.name === "string" && raw.name !== "" ? raw.name.slice(0, 200) : id,
					ownership: "conversation-confirmed",
					protected: raw.protected === true,
					ports,
					pid: typeof raw.pid === "number" && Number.isFinite(raw.pid) ? raw.pid : 0,
					restartable: raw.restartable === true,
					url: firstPort === "" ? null : "http://localhost:" + firstPort
				});
				if (rows.length >= 20) break;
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
		* - 入口：**不再**在会话头部注册常驻按钮；打开方式见 `index.tsx`
		*   （右侧栏 Start 卡片、composer pill、聊天卡片、⌘⇧S 快捷键）。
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
			forceKill: false,
			scanTimeoutMs: 8e3
		};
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
					children: tr("status.loading")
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
				const budget = config?.scanTimeoutMs ?? 8e3;
				timeoutRef.current = timerCtx$1?.timeout(() => {
					setView((v) => v.phase === "scanning" ? {
						phase: "timeout",
						at,
						data: v.data,
						err: "timeout"
					} : v);
				}, budget) ?? null;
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
			}, [sessionId, config?.scanTimeoutMs]);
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
					const text = tr("status.rpcError");
					setOpResult({
						id: svc.id,
						ok: false,
						text
					});
					showToast(text);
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
			"link": "lhcxMG_link",
			"confirmTxt": "lhcxMG_confirmTxt",
			"rowMain": "lhcxMG_rowMain",
			"error": "lhcxMG_error",
			"summary": "lhcxMG_summary",
			"name": "lhcxMG_name",
			"meta": "lhcxMG_meta",
			"action": "lhcxMG_action",
			"empty": "lhcxMG_empty",
			"row": "lhcxMG_row",
			"more": "lhcxMG_more",
			"openConsole": "lhcxMG_openConsole",
			"confirmRow": "lhcxMG_confirmRow",
			"card": "lhcxMG_card",
			"accessory": "lhcxMG_accessory",
			"okText": "lhcxMG_okText",
			"text": "lhcxMG_text",
			"dot": "lhcxMG_dot",
			"spacer": "lhcxMG_spacer"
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
		function errorText$1(t, code, fallback) {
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
					const text = ok ? action === "stop" ? t("result.stopped") : t("result.restarted") : errorText$1(t, res?.error?.code ?? "", res?.error?.message ?? t("result.error"));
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
		// src/client/ServiceDock.tsx
		/**
		* 会话「后台服务」dock（`conversation.input.dock`，输入框正上方的会话级面板）
		*
		* 目标（0.13.0）：把「本次对话启动了哪些后台服务」常驻在对话里，并允许
		* **直接停止/重启**——走 fetch 直连 Host 路由，不产生模型回合、不消耗 token。
		* 与 WorkBuddy 的「后台任务」是同一种交互：不看侧栏、不叫模型，点一下就停。
		*
		* 数据与归属：
		* - `/dsh-sc/api/services/scan` 带 `sessionId`，宿主按台账 `sessionKey` 只把
		*   本会话启动的服务标成 `conversation-confirmed`；这里只渲染这一档。
		* - 每次动作后立即重扫；平时 10s（展开）/30s（折叠）轮询，页面隐藏时停。
		* - 服务取消（停止成功）后行自然消失，无需模型确认。
		*
		* 安全语义与面板/卡片完全一致（不新增策略）：
		* 受保护只读；重启要求 `restartable`；二次确认；在途去重；错误码走词典。
		*/
		/** 折叠态轮询：环境提示够用，且不让 lsof 跑得太勤 */
		const DOCK_POLL_COLLAPSED_MS = 3e4;
		/** 展开态轮询：用户正在看/操作，10s 一次 */
		const DOCK_POLL_EXPANDED_MS = 1e4;
		let timerCtx = null;
		/** 注入平台 timer（与面板共用同一份服务） */
		function bindDockTimer(t) {
			timerCtx = t;
		}
		/** 动态错误码 → 词典键（err.<CODE>），未收录回退 fallback */
		function errorText(t, code, fallback) {
			if (code === "") return fallback;
			const key = "err." + code;
			const s = t(key);
			return s === key ? fallback : s;
		}
		function openConsole() {
			window.dispatchEvent(new Event("dsh-service-console:open"));
		}
		/** 小显示器图标（与侧栏 / 卡片同一图形语言） */
		function DockGlyph() {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("svg", {
				viewBox: "0 0 16 16",
				width: "14",
				height: "14",
				"aria-hidden": "true",
				fill: "none",
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("rect", {
						x: "2.25",
						y: "3.25",
						width: "11.5",
						height: "8.5",
						rx: "2",
						stroke: "currentColor",
						strokeWidth: "1.3"
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
						d: "M5 6.25 6.9 7.75 5 9.25",
						stroke: "currentColor",
						strokeWidth: "1.3",
						strokeLinecap: "round",
						strokeLinejoin: "round"
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
						d: "M8.4 9.25H11",
						stroke: "currentColor",
						strokeWidth: "1.3",
						strokeLinecap: "round"
					})
				]
			});
		}
		function Chevron({ open }) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("svg", {
				viewBox: "0 0 16 16",
				width: "12",
				height: "12",
				"aria-hidden": "true",
				fill: "none",
				className: service_console_module_css_default.dockChevron,
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
					d: open ? "M4 10l4-4 4 4" : "M4 6l4 4 4-4",
					stroke: "currentColor",
					strokeWidth: "1.5",
					strokeLinecap: "round",
					strokeLinejoin: "round"
				})
			});
		}
		function ServiceDock({ t, sessionId }) {
			const [rows, setRows] = react.useState(null);
			const [expanded, setExpanded] = react.useState(false);
			const [confirming, setConfirming] = react.useState(null);
			const [pendingId, setPendingId] = react.useState(null);
			const [notice, setNotice] = react.useState(null);
			const seq = react.useRef(0);
			const load = react.useCallback(() => {
				if (typeof document !== "undefined" && document.visibilityState === "hidden") return;
				api("services/scan", { sessionId }).then((res) => {
					if (res?.ok === false) {
						setRows((prev) => prev);
						return;
					}
					setRows(selectSessionServices(res?.data?.services));
				}).catch(() => {});
			}, [sessionId]);
			react.useEffect(() => {
				setRows(null);
				setExpanded(false);
				setConfirming(null);
				setPendingId(null);
				setNotice(null);
				load();
				return () => {};
			}, [sessionId, load]);
			react.useEffect(() => {
				const interval = expanded ? DOCK_POLL_EXPANDED_MS : DOCK_POLL_COLLAPSED_MS;
				const cancel = timerCtx?.interval(load, interval);
				const onVisible = () => {
					if (document.visibilityState === "visible") load();
				};
				document.addEventListener("visibilitychange", onVisible);
				return () => {
					cancel?.();
					document.removeEventListener("visibilitychange", onVisible);
				};
			}, [expanded, load]);
			if (rows === null || rows.length === 0) return null;
			const summary = summarizeSessionServices(rows);
			const runAction = (row, action) => {
				if (pendingId !== null) return;
				setConfirming({
					id: row.id,
					action
				});
				setNotice(null);
			};
			const confirmAction = (row, action) => {
				if (pendingId !== null) return;
				setPendingId(row.id);
				setConfirming(null);
				api("services/" + action, { serviceId: row.id }).then((res) => {
					const ok = res?.ok === true;
					const text = ok ? action === "stop" ? t("dock.stopped", { name: row.name }) : t("dock.restarted", { name: row.name }) : t("dock.failed", { message: errorText(t, res?.error?.code ?? "", res?.error?.message ?? t("result.error")) });
					setNotice({
						seq: ++seq.current,
						text,
						ok
					});
					load();
				}).catch((error) => {
					const text = t("dock.failed", { message: String(error?.message ?? error) });
					setNotice({
						seq: ++seq.current,
						text,
						ok: false
					});
				}).finally(() => setPendingId(null));
			};
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("section", {
				className: service_console_module_css_default.dock,
				"data-dsh-sc": "dock",
				"data-dsh-sc-count": rows.length,
				"aria-label": t("dock.title"),
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: service_console_module_css_default.dockHead,
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
							type: "button",
							className: service_console_module_css_default.dockToggle,
							"aria-expanded": expanded,
							onClick: () => setExpanded((v) => !v),
							children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: service_console_module_css_default.dockLead,
									"aria-hidden": "true",
									children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(DockGlyph, {})
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: service_console_module_css_default.dockTitle,
									children: t("dock.title")
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
									className: service_console_module_css_default.dockSummary,
									children: [t("dock.summary", { n: summary.count }), summary.ports === "" ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: service_console_module_css_default.dockPorts,
										children: summary.ports
									})]
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Chevron, { open: expanded })
							]
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
							type: "button",
							className: service_console_module_css_default.dockOpen,
							onClick: openConsole,
							title: t("dock.open"),
							children: t("dock.openShort")
						})]
					}),
					notice === null ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: service_console_module_css_default.dockNotice,
						"data-ok": notice.ok ? "" : void 0,
						role: "status",
						children: notice.text
					}),
					expanded ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("ul", {
						className: service_console_module_css_default.dockList,
						"aria-label": t("dock.title"),
						children: rows.map((row) => {
							const isConfirming = confirming?.id === row.id;
							const isPending = pendingId === row.id;
							return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("li", {
								className: service_console_module_css_default.dockRow,
								"data-dsh-sc": "dock-row",
								"data-dsh-sc-id": row.id,
								children: [
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.StateDot, {
										state: row.protected ? "idle" : "done",
										size: 7
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: service_console_module_css_default.dockName,
										title: row.name,
										children: row.name
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
										className: service_console_module_css_default.dockMeta,
										children: [row.ports === "" ? "" : ":" + row.ports.split(",")[0]?.trim(), row.pid > 0 ? " · pid " + row.pid : ""]
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { className: service_console_module_css_default.dockSpacer }),
									isConfirming ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
										className: service_console_module_css_default.dockConfirm,
										role: "group",
										"aria-label": t("dock.confirmGroup"),
										children: [
											/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
												className: service_console_module_css_default.dockConfirmTxt,
												children: actionText(t, row.name, confirming.action)
											}),
											/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
												type: "button",
												className: service_console_module_css_default.dockBtnPrimary,
												disabled: isPending,
												onClick: () => confirmAction(row, confirming.action),
												children: isPending ? t("action.pending") : t("action.confirm")
											}),
											/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
												type: "button",
												className: service_console_module_css_default.dockBtn,
												disabled: isPending,
												onClick: () => setConfirming(null),
												children: t("action.cancel")
											})
										]
									}) : /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
										className: service_console_module_css_default.dockActions,
										children: [row.url === null ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("a", {
											className: service_console_module_css_default.dockAct,
											href: row.url,
											target: "_blank",
											rel: "noreferrer noopener",
											"aria-label": t("action.open") + " " + row.name,
											title: row.url,
											children: t("action.open")
										}), row.protected ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
											className: service_console_module_css_default.dockMeta,
											children: t("own.protected")
										}) : /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
											type: "button",
											className: service_console_module_css_default.dockBtn,
											"aria-label": t("action.stop") + " " + row.name,
											disabled: isPending,
											onClick: () => runAction(row, "stop"),
											children: isPending ? t("action.pending") : t("action.stop")
										}), row.restartable ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
											type: "button",
											className: service_console_module_css_default.dockBtn,
											"aria-label": t("action.restart") + " " + row.name,
											disabled: isPending,
											onClick: () => runAction(row, "restart"),
											children: t("action.restart")
										}) : null] })]
									})
								]
							}, row.id);
						})
					}) : null
				]
			});
		}
		/** 确认文案：停止/重启共用一条带服务名的句子 */
		function actionText(t, name, action) {
			return action === "stop" ? t("dock.stopConfirm", { name }) : t("dock.restartConfirm", { name });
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
			"panel.title": "服务控制台",
			"panel.subtitle": "本机监听服务",
			"entry.label": "服务",
			"entry.tip": "服务控制台",
			"search.ph": "搜索服务、端口或路径…",
			"status.scanning": "正在扫描…",
			"status.done": "{n} 项服务",
			"status.lastScan": "最近扫描",
			"status.error": "扫描失败",
			"status.loading": "加载中…",
			"shortcut.noSession": "请先打开一个会话再使用服务控制台",
			"status.rpcError": "本地接口无响应",
			"svc.noSvc": "未发现服务",
			"card.summary": "{count}/{total} 项服务",
			"card.more": "还有 {n} 项…",
			"card.confirm": "确认对 {name} 执行{action}？",
			"svc.restartable": "可重启",
			"dock.pill": "{n} 个会话服务",
			"dock.open": "打开服务控制台",
			"dock.title": "后台服务",
			"dock.summary": "{n} 个运行中",
			"dock.openShort": "控制台",
			"dock.confirmGroup": "操作确认",
			"dock.stopConfirm": "停止 {name}？",
			"dock.restartConfirm": "重启 {name}？",
			"dock.stopped": "已停止 {name}",
			"dock.restarted": "已重启 {name}",
			"dock.failed": "操作失败：{message}",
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
			"status.loading": "Loading…",
			"shortcut.noSession": "Open a session first",
			"status.rpcError": "Local API did not respond",
			"svc.noSvc": "no services found",
			"card.summary": "{count}/{total} services",
			"card.more": "{n} more…",
			"card.confirm": "Run {action} on {name}?",
			"svc.restartable": "restartable",
			"dock.pill": "{n} dev service(s)",
			"dock.open": "Open the service console",
			"dock.title": "Background services",
			"dock.summary": "{n} running",
			"dock.openShort": "Console",
			"dock.confirmGroup": "Confirm action",
			"dock.stopConfirm": "Stop {name}?",
			"dock.restartConfirm": "Restart {name}?",
			"dock.stopped": "{name} stopped",
			"dock.restarted": "{name} restarted",
			"dock.failed": "Action failed: {message}",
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
		// src/client/locales/ja.ts
		const JA_DICT = {
			"plugin.name": "サービスコンソール",
			"panel.title": "サービスコンソール",
			"panel.subtitle": "このマシンで待ち受け中のサービス",
			"entry.label": "サービス",
			"entry.tip": "サービスコンソール",
			"search.ph": "サービス・ポート・パスを検索…",
			"status.scanning": "スキャン中…",
			"status.done": "{n} 件のサービス",
			"status.lastScan": "最終スキャン",
			"status.error": "スキャンに失敗しました",
			"status.loading": "読み込み中…",
			"shortcut.noSession": "先にセッションを開いてください",
			"status.rpcError": "ローカル API が応答しません",
			"svc.noSvc": "サービスが見つかりません",
			"card.summary": "{count}/{total} 件のサービス",
			"card.more": "ほか {n} 件…",
			"card.confirm": "{name} に対して{action}を実行しますか？",
			"svc.restartable": "再起動可能",
			"dock.pill": "このチャットのサービス {n} 件",
			"dock.open": "サービスコンソールを開く",
			"dock.title": "バックグラウンドサービス",
			"dock.summary": "{n} 件実行中",
			"dock.openShort": "コンソール",
			"dock.confirmGroup": "操作の確認",
			"dock.stopConfirm": "{name} を停止しますか？",
			"dock.restartConfirm": "{name} を再起動しますか？",
			"dock.stopped": "{name} を停止しました",
			"dock.restarted": "{name} を再起動しました",
			"dock.failed": "操作に失敗しました：{message}",
			"svc.ports": "ポート",
			"svc.pid": "pid",
			"svc.command": "コマンド",
			"svc.cwd": "作業ディレクトリ",
			"action.stop": "停止",
			"action.restart": "再起動",
			"action.detail": "詳細",
			"action.open": "開く",
			"action.confirm": "確認",
			"action.cancel": "キャンセル",
			"action.pending": "処理中…",
			"confirm.stop": "停止しますか？",
			"confirm.restart": "再起動しますか？",
			"confirm.txt": "{name} (pid {pid}) に対して{action}を実行しますか？",
			"result.stopped": "停止しました",
			"result.restarted": "再起動しました",
			"result.error": "操作に失敗しました",
			"own.conversation": "このチャット",
			"own.workspace": "ワークスペース",
			"own.other": "ローカルその他",
			"own.unknown": "不明",
			"own.protected": "保護済み",
			"scope.filter": "サービスの範囲",
			"scope.conversation": "このチャット",
			"scope.workspace": "現在のワークスペース",
			"scope.machine": "このマシン",
			"scope.machineWarn": "マシン範囲では他のプロジェクトのサービスに影響する可能性があります",
			"detail.title": "詳細",
			"detail.serviceRecord": "SERVICE RECORD",
			"detail.serviceId": "SERVICE ID",
			"detail.process": "PROCESS",
			"detail.parent": "PARENT",
			"detail.started": "STARTED",
			"detail.evidence": "帰属の根拠",
			"err.PERMISSION_DENIED": "このサービスを読み取る権限がありません",
			"err.TARGET_GONE": "サービスは既に終了しています",
			"err.PID_REUSED": "プロセスが入れ替わったため操作を中止しました",
			"err.UNKNOWN_OWNERSHIP": "由来を確認できないため操作できません",
			"err.PROTECTED_PROCESS": "保護されたプロセスのため操作できません",
			"err.GRACEFUL_TIMEOUT": "待機時間内に終了しませんでした",
			"err.RESTART_UNSAFE": "安全な起動情報がないため再起動できません",
			"err.PORT_CONFLICT": "ポートがまだ使用中です",
			"err.START_TIMEOUT": "想定時間内に待ち受けを開始しませんでした",
			"err.FORBIDDEN_REMOTE": "ローカル以外からの操作は読み取り専用です",
			"err.SCAN_FAILED": "スキャンに失敗しました：待ち受けポートを取得できません",
			"err.BAD_REQUEST": "リクエストが不正です",
			"err.INTERNAL": "内部エラー",
			"err.SCAN_TIMEOUT": "スキャンがタイムアウトしました",
			"tab.services": "サービス",
			"tab.settings": "設定",
			"settings.title": "パネル設定",
			"settings.general": "一般",
			"settings.refreshInterval": "自動更新の間隔",
			"settings.refresh.desc": "パネルを開いている間、定期的に再スキャンします",
			"settings.refreshOff": "オフ",
			"settings.refreshN": "{n} 秒",
			"settings.defaultScope": "既定の範囲",
			"settings.showUnknown": "不明なサービスを表示",
			"settings.showUnknown.desc": "オフにすると帰属不明のサービスを隠します",
			"settings.gracefulTimeout": "猶予タイムアウト (ms)",
			"settings.forceKill": "強制終了を許可",
			"settings.forceKill.desc": "猶予タイムアウト後に SIGKILL を送信します",
			"settings.restore": "既定に戻す",
			"settings.note": "設定は ~/.dsh/plugins/dsh-service-console/config.json に保存され、再起動後も保持されます。",
			"settings.nav": "Service Console",
			"star.developer": "開発者",
			"star.ask": "⭐ 役に立ったら Star をいただけると励みになります",
			"star.cta": "★ Star を贈る"
		};
		// src/client/locales/es.ts
		const ES_DICT = {
			"plugin.name": "Consola de servicios",
			"panel.title": "Consola de servicios",
			"panel.subtitle": "Servicios a la escucha en esta máquina",
			"entry.label": "Servicios",
			"entry.tip": "Consola de servicios",
			"search.ph": "Buscar servicios, puertos o rutas…",
			"status.scanning": "Explorando…",
			"status.done": "{n} servicios",
			"status.lastScan": "Última exploración",
			"status.error": "La exploración falló",
			"status.loading": "Cargando…",
			"shortcut.noSession": "Abre una sesión primero",
			"status.rpcError": "La API local no responde",
			"svc.noSvc": "no se encontraron servicios",
			"card.summary": "{count}/{total} servicios",
			"card.more": "{n} más…",
			"card.confirm": "¿{action} {name}?",
			"svc.restartable": "reiniciable",
			"dock.pill": "{n} servicio(s) de este chat",
			"dock.open": "Abrir la consola de servicios",
			"dock.title": "Servicios en segundo plano",
			"dock.summary": "{n} en ejecución",
			"dock.openShort": "Consola",
			"dock.confirmGroup": "Confirmar acción",
			"dock.stopConfirm": "¿Detener {name}?",
			"dock.restartConfirm": "¿Reiniciar {name}?",
			"dock.stopped": "{name} detenido",
			"dock.restarted": "{name} reiniciado",
			"dock.failed": "Error en la operación: {message}",
			"svc.ports": "Puertos",
			"svc.pid": "pid",
			"svc.command": "Comando",
			"svc.cwd": "Directorio",
			"action.stop": "Detener",
			"action.restart": "Reiniciar",
			"action.detail": "Detalle",
			"action.open": "Abrir",
			"action.confirm": "Aceptar",
			"action.cancel": "Cancelar",
			"action.pending": "Procesando…",
			"confirm.stop": "¿Confirmar detención?",
			"confirm.restart": "¿Confirmar reinicio?",
			"confirm.txt": "¿{action} {name} (pid {pid})?",
			"result.stopped": "Detenido",
			"result.restarted": "Reiniciado",
			"result.error": "La acción falló",
			"own.conversation": "Este chat",
			"own.workspace": "Espacio de trabajo",
			"own.other": "Otro local",
			"own.unknown": "Desconocido",
			"own.protected": "Protegido",
			"scope.filter": "Ámbito de servicios",
			"scope.conversation": "Este chat",
			"scope.workspace": "Espacio de trabajo actual",
			"scope.machine": "Esta máquina",
			"scope.machineWarn": "El ámbito de máquina puede afectar a servicios de otros proyectos",
			"detail.title": "Detalle",
			"detail.serviceRecord": "SERVICE RECORD",
			"detail.serviceId": "SERVICE ID",
			"detail.process": "PROCESS",
			"detail.parent": "PARENT",
			"detail.started": "STARTED",
			"detail.evidence": "Evidencia de atribución",
			"err.PERMISSION_DENIED": "Sin permiso para este servicio",
			"err.TARGET_GONE": "El servicio ya terminó",
			"err.PID_REUSED": "El proceso cambió; operación cancelada",
			"err.UNKNOWN_OWNERSHIP": "Origen no confirmado; no se permite operar",
			"err.PROTECTED_PROCESS": "Proceso protegido; no se puede operar",
			"err.GRACEFUL_TIMEOUT": "No terminó dentro del tiempo de espera",
			"err.RESTART_UNSAFE": "Falta información de arranque segura",
			"err.PORT_CONFLICT": "El puerto sigue ocupado",
			"err.START_TIMEOUT": "No empezó a escuchar a tiempo",
			"err.FORBIDDEN_REMOTE": "Origen no local: solo lectura",
			"err.SCAN_FAILED": "La exploración falló: no se pueden leer los puertos",
			"err.BAD_REQUEST": "Solicitud no válida",
			"err.INTERNAL": "Error interno",
			"err.SCAN_TIMEOUT": "La exploración agotó el tiempo",
			"tab.services": "Servicios",
			"tab.settings": "Ajustes",
			"settings.title": "Ajustes del panel",
			"settings.general": "General",
			"settings.refreshInterval": "Intervalo de actualización",
			"settings.refresh.desc": "Vuelve a explorar mientras el panel está abierto",
			"settings.refreshOff": "Desactivado",
			"settings.refreshN": "{n} s",
			"settings.defaultScope": "Ámbito por defecto",
			"settings.showUnknown": "Mostrar servicios desconocidos",
			"settings.showUnknown.desc": "Al desactivarlo se ocultan los de origen desconocido",
			"settings.gracefulTimeout": "Tiempo de gracia (ms)",
			"settings.forceKill": "Permitir terminación forzada",
			"settings.forceKill.desc": "Envía SIGKILL tras el tiempo de gracia",
			"settings.restore": "Restaurar valores",
			"settings.note": "Se guarda en ~/.dsh/plugins/dsh-service-console/config.json y persiste tras reiniciar.",
			"settings.nav": "Service Console",
			"star.developer": "Desarrollador",
			"star.ask": "⭐ Si te sirvió, una estrella alegra el día del autor",
			"star.cta": "★ Dar una estrella"
		};
		// src/client/locales/fr.ts
		const FR_DICT = {
			"plugin.name": "Console des services",
			"panel.title": "Console des services",
			"panel.subtitle": "Services en écoute sur cette machine",
			"entry.label": "Services",
			"entry.tip": "Console des services",
			"search.ph": "Rechercher services, ports ou chemins…",
			"status.scanning": "Analyse…",
			"status.done": "{n} services",
			"status.lastScan": "Dernière analyse",
			"status.error": "Échec de l’analyse",
			"status.loading": "Chargement…",
			"shortcut.noSession": "Ouvrez d’abord une conversation",
			"status.rpcError": "L’API locale ne répond pas",
			"svc.noSvc": "aucun service trouvé",
			"card.summary": "{count}/{total} services",
			"card.more": "{n} de plus…",
			"card.confirm": "{action} {name} ?",
			"svc.restartable": "redémarrable",
			"dock.pill": "{n} service(s) de cette conversation",
			"dock.open": "Ouvrir la console des services",
			"dock.title": "Services d'arrière-plan",
			"dock.summary": "{n} en cours",
			"dock.openShort": "Console",
			"dock.confirmGroup": "Confirmer l'action",
			"dock.stopConfirm": "Arrêter {name} ?",
			"dock.restartConfirm": "Redémarrer {name} ?",
			"dock.stopped": "{name} arrêté",
			"dock.restarted": "{name} redémarré",
			"dock.failed": "Échec de l'opération : {message}",
			"svc.ports": "Ports",
			"svc.pid": "pid",
			"svc.command": "Commande",
			"svc.cwd": "Répertoire",
			"action.stop": "Arrêter",
			"action.restart": "Redémarrer",
			"action.detail": "Détail",
			"action.open": "Ouvrir",
			"action.confirm": "Confirmer",
			"action.cancel": "Annuler",
			"action.pending": "En cours…",
			"confirm.stop": "Confirmer l’arrêt ?",
			"confirm.restart": "Confirmer le redémarrage ?",
			"confirm.txt": "{action} {name} (pid {pid}) ?",
			"result.stopped": "Arrêté",
			"result.restarted": "Redémarré",
			"result.error": "Échec de l’action",
			"own.conversation": "Cette conversation",
			"own.workspace": "Espace de travail",
			"own.other": "Autre local",
			"own.unknown": "Inconnu",
			"own.protected": "Protégé",
			"scope.filter": "Périmètre des services",
			"scope.conversation": "Cette conversation",
			"scope.workspace": "Espace de travail actuel",
			"scope.machine": "Cette machine",
			"scope.machineWarn": "Le périmètre machine peut affecter des services d’autres projets",
			"detail.title": "Détail",
			"detail.serviceRecord": "SERVICE RECORD",
			"detail.serviceId": "SERVICE ID",
			"detail.process": "PROCESS",
			"detail.parent": "PARENT",
			"detail.started": "STARTED",
			"detail.evidence": "Preuves d’attribution",
			"err.PERMISSION_DENIED": "Accès refusé à ce service",
			"err.TARGET_GONE": "Le service est terminé",
			"err.PID_REUSED": "Processus remplacé ; opération annulée",
			"err.UNKNOWN_OWNERSHIP": "Origine non confirmée ; action refusée",
			"err.PROTECTED_PROCESS": "Processus protégé ; action refusée",
			"err.GRACEFUL_TIMEOUT": "Pas terminé dans le délai",
			"err.RESTART_UNSAFE": "Informations de démarrage sûres manquantes",
			"err.PORT_CONFLICT": "Le port est toujours occupé",
			"err.START_TIMEOUT": "N’a pas commencé à écouter à temps",
			"err.FORBIDDEN_REMOTE": "Origine non locale : lecture seule",
			"err.SCAN_FAILED": "Analyse impossible : ports illisibles",
			"err.BAD_REQUEST": "Requête invalide",
			"err.INTERNAL": "Erreur interne",
			"err.SCAN_TIMEOUT": "Délai d’analyse dépassé",
			"tab.services": "Services",
			"tab.settings": "Réglages",
			"settings.title": "Réglages du panneau",
			"settings.general": "Général",
			"settings.refreshInterval": "Intervalle d’actualisation",
			"settings.refresh.desc": "Réanalyser pendant que le panneau est ouvert",
			"settings.refreshOff": "Désactivé",
			"settings.refreshN": "{n} s",
			"settings.defaultScope": "Périmètre par défaut",
			"settings.showUnknown": "Afficher les services inconnus",
			"settings.showUnknown.desc": "Masque les services d’origine inconnue si désactivé",
			"settings.gracefulTimeout": "Délai de grâce (ms)",
			"settings.forceKill": "Autoriser le kill forcé",
			"settings.forceKill.desc": "Envoie SIGKILL après le délai de grâce",
			"settings.restore": "Rétablir les valeurs",
			"settings.note": "Enregistré dans ~/.dsh/plugins/dsh-service-console/config.json — conservé après redémarrage.",
			"settings.nav": "Service Console",
			"star.developer": "Développeur",
			"star.ask": "⭐ Une étoile fait plaisir à l’auteur",
			"star.cta": "★ Donner une étoile"
		};
		// src/client/locales/de.ts
		const DE_DICT = {
			"plugin.name": "Dienstkonsole",
			"panel.title": "Dienstkonsole",
			"panel.subtitle": "Dienste, die auf dieser Maschine lauschen",
			"entry.label": "Dienste",
			"entry.tip": "Dienstkonsole",
			"search.ph": "Dienste, Ports oder Pfade suchen…",
			"status.scanning": "Wird gescannt…",
			"status.done": "{n} Dienste",
			"status.lastScan": "Letzter Scan",
			"status.error": "Scan fehlgeschlagen",
			"status.loading": "Lädt…",
			"shortcut.noSession": "Zuerst einen Chat öffnen",
			"status.rpcError": "Lokale API antwortet nicht",
			"svc.noSvc": "keine Dienste gefunden",
			"card.summary": "{count}/{total} Dienste",
			"card.more": "{n} weitere…",
			"card.confirm": "{action} für {name} ausführen?",
			"svc.restartable": "neustartbar",
			"dock.pill": "{n} Dienst(e) dieses Chats",
			"dock.open": "Dienstkonsole öffnen",
			"dock.title": "Hintergrunddienste",
			"dock.summary": "{n} aktiv",
			"dock.openShort": "Konsole",
			"dock.confirmGroup": "Aktion bestätigen",
			"dock.stopConfirm": "{name} beenden?",
			"dock.restartConfirm": "{name} neu starten?",
			"dock.stopped": "{name} beendet",
			"dock.restarted": "{name} neu gestartet",
			"dock.failed": "Aktion fehlgeschlagen: {message}",
			"svc.ports": "Ports",
			"svc.pid": "pid",
			"svc.command": "Befehl",
			"svc.cwd": "Arbeitsverzeichnis",
			"action.stop": "Stoppen",
			"action.restart": "Neustart",
			"action.detail": "Details",
			"action.open": "Öffnen",
			"action.confirm": "Bestätigen",
			"action.cancel": "Abbrechen",
			"action.pending": "Läuft…",
			"confirm.stop": "Stoppen bestätigen?",
			"confirm.restart": "Neustart bestätigen?",
			"confirm.txt": "{action} für {name} (pid {pid}) ausführen?",
			"result.stopped": "Gestoppt",
			"result.restarted": "Neu gestartet",
			"result.error": "Aktion fehlgeschlagen",
			"own.conversation": "Dieser Chat",
			"own.workspace": "Arbeitsbereich",
			"own.other": "Andere lokal",
			"own.unknown": "Unbekannt",
			"own.protected": "Geschützt",
			"scope.filter": "Dienstbereich",
			"scope.conversation": "Dieser Chat",
			"scope.workspace": "Aktueller Arbeitsbereich",
			"scope.machine": "Diese Maschine",
			"scope.machineWarn": "Der Maschinenbereich kann Dienste anderer Projekte betreffen",
			"detail.title": "Details",
			"detail.serviceRecord": "SERVICE RECORD",
			"detail.serviceId": "SERVICE ID",
			"detail.process": "PROCESS",
			"detail.parent": "PARENT",
			"detail.started": "STARTED",
			"detail.evidence": "Zuordnungsnachweise",
			"err.PERMISSION_DENIED": "Keine Berechtigung für diesen Dienst",
			"err.TARGET_GONE": "Der Dienst ist bereits beendet",
			"err.PID_REUSED": "Prozess ausgetauscht; Aktion abgebrochen",
			"err.UNKNOWN_OWNERSHIP": "Herkunft unklar; Aktion nicht erlaubt",
			"err.PROTECTED_PROCESS": "Geschützter Prozess; Aktion nicht erlaubt",
			"err.GRACEFUL_TIMEOUT": "Nicht innerhalb der Wartezeit beendet",
			"err.RESTART_UNSAFE": "Keine sicheren Startinformationen",
			"err.PORT_CONFLICT": "Port noch belegt",
			"err.START_TIMEOUT": "Kein Lauschen innerhalb der erwarteten Zeit",
			"err.FORBIDDEN_REMOTE": "Nicht lokal: schreibgeschützt",
			"err.SCAN_FAILED": "Scan fehlgeschlagen: Ports nicht lesbar",
			"err.BAD_REQUEST": "Ungültige Anfrage",
			"err.INTERNAL": "Interner Fehler",
			"err.SCAN_TIMEOUT": "Zeitüberschreitung beim Scan",
			"tab.services": "Dienste",
			"tab.settings": "Einstellungen",
			"settings.title": "Panel-Einstellungen",
			"settings.general": "Allgemein",
			"settings.refreshInterval": "Automatisches Aktualisieren",
			"settings.refresh.desc": "Erneut scannen, solange das Panel offen ist",
			"settings.refreshOff": "Aus",
			"settings.refreshN": "{n} s",
			"settings.defaultScope": "Standardbereich",
			"settings.showUnknown": "Unbekannte Dienste zeigen",
			"settings.showUnknown.desc": "Blendet Dienste mit unbekannter Herkunft aus",
			"settings.gracefulTimeout": "Kulanz-Timeout (ms)",
			"settings.forceKill": "Hartes Beenden erlauben",
			"settings.forceKill.desc": "Sendet SIGKILL nach dem Kulanz-Timeout",
			"settings.restore": "Standard wiederherstellen",
			"settings.note": "Gespeichert in ~/.dsh/plugins/dsh-service-console/config.json — bleibt nach Neustart erhalten.",
			"settings.nav": "Service Console",
			"star.developer": "Entwickler",
			"star.ask": "⭐ Ein Stern erfreut den Autor",
			"star.cta": "★ Stern geben"
		};
		// src/client/locales/ru.ts
		const RU_DICT = {
			"plugin.name": "Консоль сервисов",
			"panel.title": "Консоль сервисов",
			"panel.subtitle": "Сервисы, слушающие на этой машине",
			"entry.label": "Сервисы",
			"entry.tip": "Консоль сервисов",
			"search.ph": "Поиск сервисов, портов или путей…",
			"status.scanning": "Сканирование…",
			"status.done": "Сервисов: {n}",
			"status.lastScan": "Последнее сканирование",
			"status.error": "Сканирование не удалось",
			"status.loading": "Загрузка…",
			"shortcut.noSession": "Сначала откройте чат",
			"status.rpcError": "Локальный API не отвечает",
			"svc.noSvc": "сервисы не найдены",
			"card.summary": "Сервисов: {count}/{total}",
			"card.more": "ещё {n}…",
			"card.confirm": "{action} {name}?",
			"svc.restartable": "перезапускаемый",
			"dock.pill": "Сервисов в этом чате: {n}",
			"dock.open": "Открыть консоль сервисов",
			"dock.title": "Фоновые сервисы",
			"dock.summary": "{n} работает",
			"dock.openShort": "Консоль",
			"dock.confirmGroup": "Подтверждение действия",
			"dock.stopConfirm": "Остановить {name}?",
			"dock.restartConfirm": "Перезапустить {name}?",
			"dock.stopped": "{name} остановлен",
			"dock.restarted": "{name} перезапущен",
			"dock.failed": "Ошибка: {message}",
			"svc.ports": "Порты",
			"svc.pid": "pid",
			"svc.command": "Команда",
			"svc.cwd": "Рабочий каталог",
			"action.stop": "Остановить",
			"action.restart": "Перезапустить",
			"action.detail": "Детали",
			"action.open": "Открыть",
			"action.confirm": "Подтвердить",
			"action.cancel": "Отмена",
			"action.pending": "Выполняется…",
			"confirm.stop": "Подтвердить остановку?",
			"confirm.restart": "Подтвердить перезапуск?",
			"confirm.txt": "{action} {name} (pid {pid})?",
			"result.stopped": "Остановлен",
			"result.restarted": "Перезапущен",
			"result.error": "Действие не удалось",
			"own.conversation": "Этот чат",
			"own.workspace": "Рабочая область",
			"own.other": "Другой локальный",
			"own.unknown": "Неизвестно",
			"own.protected": "Защищён",
			"scope.filter": "Область сервисов",
			"scope.conversation": "Этот чат",
			"scope.workspace": "Текущая рабочая область",
			"scope.machine": "Эта машина",
			"scope.machineWarn": "Область «машина» может затрагивать сервисы других проектов",
			"detail.title": "Детали",
			"detail.serviceRecord": "SERVICE RECORD",
			"detail.serviceId": "SERVICE ID",
			"detail.process": "PROCESS",
			"detail.parent": "PARENT",
			"detail.started": "STARTED",
			"detail.evidence": "Основания атрибуции",
			"err.PERMISSION_DENIED": "Нет доступа к этому сервису",
			"err.TARGET_GONE": "Сервис уже завершён",
			"err.PID_REUSED": "Процесс заменён; действие отменено",
			"err.UNKNOWN_OWNERSHIP": "Источник не подтверждён; действие запрещено",
			"err.PROTECTED_PROCESS": "Защищённый процесс; действие запрещено",
			"err.GRACEFUL_TIMEOUT": "Не завершился за отведённое время",
			"err.RESTART_UNSAFE": "Нет безопасных данных запуска",
			"err.PORT_CONFLICT": "Порт всё ещё занят",
			"err.START_TIMEOUT": "Не начал слушать вовремя",
			"err.FORBIDDEN_REMOTE": "Не локальный вызов: только чтение",
			"err.SCAN_FAILED": "Сканирование не удалось: порты недоступны",
			"err.BAD_REQUEST": "Некорректный запрос",
			"err.INTERNAL": "Внутренняя ошибка",
			"err.SCAN_TIMEOUT": "Тайм-аут сканирования",
			"tab.services": "Сервисы",
			"tab.settings": "Настройки",
			"settings.title": "Настройки панели",
			"settings.general": "Общие",
			"settings.refreshInterval": "Интервал автообновления",
			"settings.refresh.desc": "Повторять сканирование, пока панель открыта",
			"settings.refreshOff": "Выкл.",
			"settings.refreshN": "{n} с",
			"settings.defaultScope": "Область по умолчанию",
			"settings.showUnknown": "Показывать неизвестные сервисы",
			"settings.showUnknown.desc": "Скрывает сервисы с неизвестным источником",
			"settings.gracefulTimeout": "Тайм-аут ожидания (мс)",
			"settings.forceKill": "Разрешить жёсткое завершение",
			"settings.forceKill.desc": "Отправляет SIGKILL после тайм-аута",
			"settings.restore": "Сбросить настройки",
			"settings.note": "Сохраняется в ~/.dsh/plugins/dsh-service-console/config.json и переживает перезапуск.",
			"settings.nav": "Service Console",
			"star.developer": "Разработчик",
			"star.ask": "⭐ Поставьте звезду — автору будет приятно",
			"star.cta": "★ Поставить звезду"
		};
		// src/client/locales/pt.ts
		const PT_DICT = {
			"plugin.name": "Console de serviços",
			"panel.title": "Console de serviços",
			"panel.subtitle": "Serviços escutando nesta máquina",
			"entry.label": "Serviços",
			"entry.tip": "Console de serviços",
			"search.ph": "Pesquisar serviços, portas ou caminhos…",
			"status.scanning": "Escaneando…",
			"status.done": "{n} serviços",
			"status.lastScan": "Última varredura",
			"status.error": "A varredura falhou",
			"status.loading": "Carregando…",
			"shortcut.noSession": "Abra um chat primeiro",
			"status.rpcError": "A API local não respondeu",
			"svc.noSvc": "nenhum serviço encontrado",
			"card.summary": "{count}/{total} serviços",
			"card.more": "mais {n}…",
			"card.confirm": "{action} {name}?",
			"svc.restartable": "reiniciável",
			"dock.pill": "{n} serviço(s) deste chat",
			"dock.open": "Abrir o console de serviços",
			"dock.title": "Serviços em segundo plano",
			"dock.summary": "{n} em execução",
			"dock.openShort": "Console",
			"dock.confirmGroup": "Confirmar ação",
			"dock.stopConfirm": "Parar {name}?",
			"dock.restartConfirm": "Reiniciar {name}?",
			"dock.stopped": "{name} parado",
			"dock.restarted": "{name} reiniciado",
			"dock.failed": "Falha na operação: {message}",
			"svc.ports": "Portas",
			"svc.pid": "pid",
			"svc.command": "Comando",
			"svc.cwd": "Diretório de trabalho",
			"action.stop": "Parar",
			"action.restart": "Reiniciar",
			"action.detail": "Detalhes",
			"action.open": "Abrir",
			"action.confirm": "Confirmar",
			"action.cancel": "Cancelar",
			"action.pending": "Processando…",
			"confirm.stop": "Confirmar parada?",
			"confirm.restart": "Confirmar reinício?",
			"confirm.txt": "{action} {name} (pid {pid})?",
			"result.stopped": "Parado",
			"result.restarted": "Reiniciado",
			"result.error": "A ação falhou",
			"own.conversation": "Este chat",
			"own.workspace": "Área de trabalho",
			"own.other": "Outro local",
			"own.unknown": "Desconhecido",
			"own.protected": "Protegido",
			"scope.filter": "Escopo dos serviços",
			"scope.conversation": "Este chat",
			"scope.workspace": "Área de trabalho atual",
			"scope.machine": "Esta máquina",
			"scope.machineWarn": "O escopo da máquina pode afetar serviços de outros projetos",
			"detail.title": "Detalhes",
			"detail.serviceRecord": "SERVICE RECORD",
			"detail.serviceId": "SERVICE ID",
			"detail.process": "PROCESS",
			"detail.parent": "PARENT",
			"detail.started": "STARTED",
			"detail.evidence": "Evidências de atribuição",
			"err.PERMISSION_DENIED": "Sem permissão para este serviço",
			"err.TARGET_GONE": "O serviço já terminou",
			"err.PID_REUSED": "Processo substituído; ação cancelada",
			"err.UNKNOWN_OWNERSHIP": "Origem não confirmada; ação não permitida",
			"err.PROTECTED_PROCESS": "Processo protegido; ação não permitida",
			"err.GRACEFUL_TIMEOUT": "Não terminou dentro do tempo",
			"err.RESTART_UNSAFE": "Faltam informações seguras de inicialização",
			"err.PORT_CONFLICT": "A porta continua em uso",
			"err.START_TIMEOUT": "Não começou a escutar a tempo",
			"err.FORBIDDEN_REMOTE": "Origem não local: somente leitura",
			"err.SCAN_FAILED": "A varredura falhou: portas ilegíveis",
			"err.BAD_REQUEST": "Requisição inválida",
			"err.INTERNAL": "Erro interno",
			"err.SCAN_TIMEOUT": "A varredura excedeu o tempo",
			"tab.services": "Serviços",
			"tab.settings": "Configurações",
			"settings.title": "Configurações do painel",
			"settings.general": "Geral",
			"settings.refreshInterval": "Intervalo de atualização",
			"settings.refresh.desc": "Refazer a varredura enquanto o painel estiver aberto",
			"settings.refreshOff": "Desligado",
			"settings.refreshN": "{n} s",
			"settings.defaultScope": "Escopo padrão",
			"settings.showUnknown": "Mostrar serviços desconhecidos",
			"settings.showUnknown.desc": "Oculta serviços de origem desconhecida quando desligado",
			"settings.gracefulTimeout": "Tempo de espera (ms)",
			"settings.forceKill": "Permitir encerramento forçado",
			"settings.forceKill.desc": "Envia SIGKILL após o tempo de espera",
			"settings.restore": "Restaurar padrões",
			"settings.note": "Salvo em ~/.dsh/plugins/dsh-service-console/config.json e mantido após reiniciar.",
			"settings.nav": "Service Console",
			"star.developer": "Desenvolvedor",
			"star.ask": "⭐ Se ajudou, uma estrela alegra o dia do autor",
			"star.cta": "★ Dar uma estrela"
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
					en: EN_DICT,
					ja: JA_DICT,
					es: ES_DICT,
					fr: FR_DICT,
					de: DE_DICT,
					ru: RU_DICT,
					pt: PT_DICT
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
				ctx.inject(["shortcuts"], (sub) => {
					const shortcuts = sub.get("shortcuts");
					if (shortcuts === void 0) return;
					const registerShortcut = () => {
						try {
							return shortcuts.register({
								id: "service-console.open",
								label: () => labelFn("plugin.name"),
								aliases: ["service console", "services"],
								defaults: {
									"web:macos": {
										code: "KeyS",
										modifiers: ["meta", "shift"]
									},
									"web:windows": {
										code: "KeyS",
										modifiers: ["control", "shift"]
									},
									"desktop:macos": {
										code: "KeyS",
										modifiers: ["meta", "shift"]
									},
									"desktop:windows": {
										code: "KeyS",
										modifiers: ["control", "shift"]
									},
									"desktop:linux": {
										code: "KeyS",
										modifiers: ["control", "shift"]
									}
								},
								regions: ["page"],
								modals: [],
								resolve: ({ target }) => {
									console.log("[sc] shortcut resolve, mounted=" + String(ctx.sidebarRight.mounted.getSnapshot()));
									if (ctx.sidebarRight.mounted.getSnapshot() === void 0) return {
										status: "blocked",
										reason: labelFn("shortcut.noSession")
									};
									const sidebarTarget = ctx.sidebarRight.commandTarget(target);
									return {
										status: "handled",
										run: () => {
											try {
												if (sidebarTarget === void 0) ctx.sidebarRight.openTab(TAB_KIND);
												else ctx.sidebarRight.openTabFromTarget(TAB_KIND, sidebarTarget);
											} catch (error) {
												console.warn("[dsh-service-console] shortcut open failed:", String(error));
											}
										}
									};
								}
							});
						} catch (error) {
							console.warn("[dsh-service-console] shortcut registration failed:", String(error?.message ?? error));
							return () => {};
						}
					};
					sub.effect(registerShortcut, "service-console: shortcut");
				});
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
				ctx.effect(() => registerSafely("service dock", () => ctx.slots.inject("conversation.input.dock", () => ctx.slots.register({
					name: "conversation.input.dock",
					id: "dsh-service-console",
					order: 10,
					locale: NS,
					inject: (sessionId) => ({ sessionId: String(sessionId) })
				}, ServiceDock))), "service-console: service dock");
				ctx.effect(() => registerSafely("settings icon", () => ctx.slots.inject("settings.section.icon", () => ctx.slots.register({
					name: "settings.section.icon",
					id: "dsh-service-console"
				}, ServiceConsoleIcon))), "service-console: settings icon");
			}
		};
		return module.exports;
	}
});
