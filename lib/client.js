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
		const css$1 = ".citwcW_console{height:100%;min-height:0;color:var(--dsw-alias-label-primary,#e8e8e8);--dsh-sc-link:color-mix(in srgb, var(--dsw-alias-state-business-primary,#4176e6) 70%, var(--dsw-alias-label-primary,#e8e8e8));--dsh-sc-warn-icon:color-mix(in srgb, var(--dsw-alias-state-warn-primary,#e7b85d) 60%, var(--dsw-alias-label-primary,#1f2328));--dsh-scrollbar-thumb:var(--dsw-alias-scrollbar-bg-l2,#80808066);--dsh-scrollbar-thumb-hover:var(--dsw-alias-scrollbar-hover-l2,#80808099);flex-direction:column;font:13px/1.45 -apple-system,BlinkMacSystemFont,Segoe UI,PingFang SC,Microsoft YaHei,sans-serif;display:flex;overflow:hidden}.citwcW_title{color:var(--dsw-alias-label-primary,#e8e8e8);flex:none;margin:0;padding:10px 12px 0;font-size:13px;font-weight:600}.citwcW_head{flex:none;align-items:center;gap:6px;padding:10px 12px 4px;display:flex}.citwcW_scope{flex:auto;min-width:0}.citwcW_iconBtn{width:28px;height:28px;color:var(--dsw-alias-label-tertiary,#9a9a9a);cursor:pointer;background:0 0;border:0;border-radius:7px;flex:none;justify-content:center;align-items:center;display:inline-flex}.citwcW_iconBtn:hover{background:var(--dsw-alias-interactive-bg-hover,#80808024);color:var(--dsw-alias-label-primary,#e8e8e8)}.citwcW_refreshing{animation:.9s linear infinite citwcW_sc-spin}@keyframes citwcW_sc-spin{to{transform:rotate(360deg)}}.citwcW_searchRow{flex:none;align-items:center;gap:4px;padding:4px 12px 0;display:flex}.citwcW_filter{flex:1;min-width:0}.citwcW_filterClear{width:26px;height:26px;color:var(--dsw-alias-label-tertiary,#9a9a9a);cursor:pointer;background:0 0;border:0;border-radius:6px;flex:none;justify-content:center;align-items:center;display:inline-flex}.citwcW_filterClear:hover{color:var(--dsw-alias-label-primary,#e8e8e8);background:var(--dsw-alias-interactive-bg-hover,#8080801f)}.citwcW_statusLine{color:var(--dsw-alias-label-secondary,#61666b);flex:none;align-items:center;gap:6px;min-height:26px;padding:7px 14px 8px;font-size:11px;display:flex}.citwcW_statusText{white-space:nowrap;text-overflow:ellipsis;overflow:hidden}.citwcW_statusSpacer{flex:1}.citwcW_statusCount{font-variant-numeric:tabular-nums;color:var(--dsw-alias-label-secondary,#61666b);flex:none}.citwcW_progress{background:var(--dsw-alias-border-l3,#80808026);border-radius:2px;flex:none;height:2px;margin:0 12px;position:relative;overflow:hidden}.citwcW_progress:after{content:\"\";background:var(--dsw-alias-state-business-primary,#4176e6);border-radius:inherit;width:40%;animation:1.1s ease-in-out infinite citwcW_sc-progress;position:absolute;inset:0}@keyframes citwcW_sc-progress{0%{transform:translate(-110%)}to{transform:translate(280%)}}.citwcW_errorBox{border:1px solid color-mix(in srgb, var(--dsw-alias-state-error-primary,#e5484d) 28%, transparent);background:color-mix(in srgb, var(--dsw-alias-state-error-primary,#e5484d) 7%, transparent);border-radius:8px;flex:none;align-items:flex-start;gap:8px;margin:6px 12px 2px;padding:9px 10px;display:flex}.citwcW_errorIcon{color:var(--dsw-alias-state-error-primary,#e5484d);flex:none;margin-top:1px}.citwcW_errorBody{flex:1;min-width:0}.citwcW_errorTitle{color:var(--dsw-alias-label-primary,#e8e8e8);font-size:12px;font-weight:600}.citwcW_errorDetail{color:var(--dsw-alias-label-secondary,#9a9a9a);overflow-wrap:anywhere;margin-top:2px;font-size:11px;line-height:1.4}.citwcW_errorHint{color:var(--dsw-alias-label-secondary,#61666b);overflow-wrap:anywhere;margin-top:4px;font-size:11px;line-height:1.45}.citwcW_notice{background:var(--dsw-alias-state-warn-tertiary,color-mix(in srgb, var(--dsw-alias-state-warn-primary,#e7b85d) 14%, transparent));color:var(--dsw-alias-label-primary,#1f2328);border-radius:7px;flex:none;align-items:center;gap:6px;margin:4px 12px 2px;padding:5px 8px;font-size:11px;display:flex}.citwcW_noticeIcon{color:var(--dsh-sc-warn-icon,#977c48);flex:none;display:inline-flex}.citwcW_scroll{scrollbar-width:thin;flex:1;min-height:0;padding:2px 10px 16px;overflow:hidden auto}.citwcW_scroll::-webkit-scrollbar{width:6px}.citwcW_scroll::-webkit-scrollbar-thumb{background:var(--dsh-scrollbar-thumb);border-radius:3px}.citwcW_scroll::-webkit-scrollbar-thumb:hover{background:var(--dsh-scrollbar-thumb-hover)}.citwcW_scroll::-webkit-scrollbar-track{background:0 0}.citwcW_scroll:focus-visible{outline:2px solid var(--dsw-alias-state-business-primary,#4176e6);outline-offset:-2px}.citwcW_group{margin-top:6px}.citwcW_group:first-child{margin-top:2px}.citwcW_groupHead{width:100%;color:var(--dsw-alias-label-secondary,#9a9a9a);font:inherit;cursor:pointer;text-align:left;background:0 0;border:0;border-radius:6px;align-items:center;gap:6px;padding:5px 4px;font-size:11px;font-weight:600;display:flex}.citwcW_groupHead:hover{color:var(--dsw-alias-label-primary,#e8e8e8)}.citwcW_groupDot{border-radius:50%;flex:none;width:6px;height:6px;display:inline-block}.citwcW_groupLabel{letter-spacing:.02em;flex:none}.citwcW_groupCount{font-variant-numeric:tabular-nums;color:var(--dsw-alias-label-secondary,#61666b);flex:none;font-weight:500}.citwcW_groupRule{background:var(--dsw-alias-border-l3,#80808026);flex:1;height:1px;margin-left:4px}.citwcW_chevron{color:var(--dsw-alias-label-tertiary,#9a9a9a);flex:none;transition:transform .12s}.citwcW_chevron[data-open]{transform:rotate(90deg)}.citwcW_groupHead:hover .citwcW_chevron{color:var(--dsw-alias-label-secondary,#b0b3ba)}.citwcW_groupBody{border:1px solid var(--dsw-alias-border-l3,#80808026);background:var(--dsw-alias-bg-layer-1,#ffffff05);border-radius:8px;overflow:hidden}.citwcW_groupBody[hidden]{display:none}.citwcW_groupMore{border:0;border-top:1px solid var(--dsw-alias-border-l3,#80808021);width:100%;color:var(--dsw-alias-label-secondary,#61666b);font:inherit;text-align:center;cursor:pointer;background:0 0;padding:7px 10px;font-size:11px;display:block}.citwcW_groupMore:hover{background:var(--dsw-alias-interactive-bg-hover,#8080800f);color:var(--dsw-alias-label-primary,#e8e8e8)}.citwcW_groupMore:focus-visible{outline:2px solid var(--dsw-alias-state-business-primary,#4176e6);outline-offset:-2px}.citwcW_svc{padding:8px 10px}.citwcW_svc+.citwcW_svc{border-top:1px solid var(--dsw-alias-border-l3,#80808021)}.citwcW_svc:hover{background:var(--dsw-alias-interactive-bg-hover,#8080800d)}.citwcW_svcTop{align-items:center;gap:7px;min-width:0;display:flex}.citwcW_svcDot{border-radius:50%;flex:none;width:6px;height:6px;display:inline-block}.citwcW_svcName{white-space:nowrap;text-overflow:ellipsis;letter-spacing:-.005em;min-width:0;color:var(--dsw-alias-label-primary,#e8e8e8);flex:0 auto;font-size:12px;font-weight:600;overflow:hidden}.citwcW_svcLock{color:var(--dsw-alias-label-tertiary,#8a8d95);flex:none;display:inline-flex}.citwcW_svcLock svg{width:11px;height:11px}.citwcW_svcBlocked{background:var(--dsw-alias-state-warn-tertiary,color-mix(in srgb, var(--dsw-alias-state-warn-primary,#e7b85d) 16%, transparent));height:18px;color:var(--dsw-alias-label-primary,#1f2328);white-space:nowrap;border-radius:5px;flex:none;align-items:center;padding:0 6px;font-size:11px;font-weight:500;display:inline-flex}.citwcW_svcPorts{flex:none;align-items:center;gap:3px;max-width:46%;margin-left:auto;display:inline-flex;overflow:hidden}.citwcW_port,.citwcW_portStatic{border:1px solid var(--dsw-alias-border-l2,#80808047);background:var(--dsw-alias-bg-layer-2,#ffffff08);height:24px;color:var(--dsw-alias-label-secondary,#b0b3ba);font-variant-numeric:tabular-nums;white-space:nowrap;border-radius:6px;align-items:center;gap:3px;padding:0 6px;font:500 11px/1 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;text-decoration:none;display:inline-flex}.citwcW_port{cursor:pointer;transition:color .1s,border-color .1s,background .1s}.citwcW_port:hover{color:var(--dsh-sc-link,#375dad);border-color:color-mix(in srgb, var(--dsw-alias-state-business-primary,#4176e6) 55%, transparent);background:var(--dsw-alias-state-business-tertiary,color-mix(in srgb, var(--dsw-alias-state-business-primary,#4176e6) 8%, transparent))}.citwcW_portArrow{font-size:9px}.citwcW_svcActions{opacity:.78;flex:none;align-items:center;gap:1px;margin-left:2px;transition:opacity .12s;display:inline-flex}.citwcW_svc:hover .citwcW_svcActions,.citwcW_svc:focus-within .citwcW_svcActions{opacity:1}.citwcW_act{width:24px;height:24px;color:var(--dsw-alias-label-secondary,#9a9a9a);cursor:pointer;background:0 0;border:0;border-radius:6px;justify-content:center;align-items:center;padding:0;text-decoration:none;display:inline-flex}.citwcW_act:hover{background:var(--dsw-alias-interactive-bg-hover,#80808024);color:var(--dsw-alias-label-primary,#e8e8e8)}.citwcW_actDanger:hover{background:var(--dsw-alias-interactive-bg-hover-danger,#e5484d1f);color:var(--dsw-alias-state-error-primary,#e5484d)}.citwcW_act[aria-disabled=true]{opacity:.4;cursor:default}.citwcW_svcMeta{min-width:0;color:var(--dsw-alias-label-secondary,#61666b);align-items:center;gap:5px;margin-top:3px;padding-left:14px;font-size:11px;display:flex}.citwcW_pid{font-variant-numeric:tabular-nums;flex:none;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace}.citwcW_metaSep{opacity:.45;flex:none}.citwcW_svcPath{white-space:nowrap;text-overflow:ellipsis;flex:1;min-width:0;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:11px;overflow:hidden}.citwcW_confirm{border:1px solid color-mix(in srgb, var(--dsw-alias-state-warn-primary,#e7b85d) 26%, transparent);background:var(--dsw-alias-state-warn-tertiary,color-mix(in srgb, var(--dsw-alias-state-warn-primary,#e7b85d) 14%, transparent));border-radius:8px;flex-wrap:wrap;align-items:center;gap:7px;margin-top:8px;padding:7px 9px;display:flex}.citwcW_confirmIcon{color:var(--dsh-sc-warn-icon,#977c48);flex:none;display:inline-flex}.citwcW_confirmBody{flex-direction:column;flex:200px;gap:2px;min-width:0;display:flex}.citwcW_confirmTxt{min-width:0;color:var(--dsw-alias-label-primary,#1f2328);overflow-wrap:anywhere;font-size:12px}.citwcW_confirmCmd{min-width:0;color:var(--dsw-alias-label-primary,#1f2328);overflow-wrap:anywhere;word-break:break-word;font:500 11px/1.45 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace}.citwcW_confirmActions{flex:none;gap:5px;margin-left:auto;display:inline-flex}.citwcW_confirmActions button[aria-disabled=true]{opacity:.6;cursor:default}.citwcW_result{color:var(--dsw-alias-label-secondary,#b0b3ba);align-items:center;gap:5px;margin-top:7px;padding-left:14px;font-size:11px;display:flex}.citwcW_resultMark{width:14px;height:14px;color:var(--dsw-alias-label-primary,#1f2328);background:color-mix(in srgb, var(--dsw-alias-state-error-primary,#e5484d) 18%, transparent);border-radius:50%;flex:none;justify-content:center;align-items:center;font-size:9px;font-weight:700;line-height:1;display:inline-flex}.citwcW_result[data-ok] .citwcW_resultMark{background:var(--dsw-alias-state-success-tertiary,color-mix(in srgb, var(--dsw-alias-state-success-primary,#2f9e44) 18%, transparent))}.citwcW_inspector{border:1px solid var(--dsw-alias-border-l3,#8080802e);background:var(--dsw-alias-bg-layer-2,#00000014);border-radius:8px;margin-top:8px;padding:9px 10px 10px}.citwcW_inspector[hidden]{display:none}.citwcW_inspectHead{justify-content:space-between;align-items:center;gap:8px;margin-bottom:7px;display:flex}.citwcW_inspectTitle{color:var(--dsw-alias-label-secondary,#b0b3ba);font-size:11px;font-weight:600}.citwcW_copyBtn{height:24px;color:var(--dsw-alias-label-secondary,#9a9a9a);font:inherit;cursor:pointer;background:0 0;border:1px solid #0000;border-radius:6px;align-items:center;gap:4px;padding:0 6px;font-size:11px;display:inline-flex}.citwcW_copyBtn:hover{color:var(--dsw-alias-label-primary,#e8e8e8);background:var(--dsw-alias-interactive-bg-hover,#8080801f)}.citwcW_facts{grid-template-columns:64px minmax(0,1fr);gap:5px 10px;margin:0;display:grid}.citwcW_facts dt{color:var(--dsw-alias-label-secondary,#61666b);margin:0;font-size:11px;line-height:1.5}.citwcW_facts dd{min-width:0;color:var(--dsw-alias-label-secondary,#b0b3ba);overflow-wrap:anywhere;margin:0;font-size:11px;line-height:1.5}.citwcW_mono{font-variant-numeric:tabular-nums;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace}.citwcW_wrapMono{overflow-wrap:anywhere;word-break:break-word;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:11px}.citwcW_evidence{border-top:1px solid var(--dsw-alias-border-l3,#80808024);margin-top:8px;padding-top:7px}.citwcW_evidenceTitle{color:var(--dsw-alias-label-secondary,#61666b);margin-bottom:3px;font-size:11px}.citwcW_endpointBlock{border-top:1px solid var(--dsw-alias-border-l3,#80808024);margin-top:8px;padding-top:7px}.citwcW_endpointList{flex-wrap:wrap;gap:4px;display:flex}.citwcW_evidenceList{margin:0;padding:0;list-style:none}.citwcW_evidenceItem{color:var(--dsw-alias-label-secondary,#61666b);overflow-wrap:anywhere;padding-left:10px;font-size:11px;line-height:1.5;position:relative}.citwcW_evidenceItem:before{content:\"\";opacity:.5;background:currentColor;border-radius:50%;width:3px;height:3px;position:absolute;top:.55em;left:2px}.citwcW_note{color:var(--dsw-alias-label-secondary,#9a9a9a);padding:10px 8px;font-size:12px}.citwcW_noteWarn{border-left:2px solid var(--dsw-alias-state-warn-primary,#e7b85d);color:var(--dsw-alias-label-secondary,#9a9a9a);margin:0 0 6px;padding:5px 8px;font-size:11px}.citwcW_empty{text-align:center;flex-direction:column;align-items:center;gap:6px;padding:40px 20px 32px;display:flex}.citwcW_emptyGlyph{color:var(--dsw-alias-label-tertiary,#8a8d95);opacity:.55;margin-bottom:4px}.citwcW_emptyTitle{color:var(--dsw-alias-label-secondary,#b0b3ba);font-size:12px;font-weight:600}.citwcW_emptyHint{max-width:240px;color:var(--dsw-alias-label-secondary,#61666b);overflow-wrap:anywhere;font-size:11px;line-height:1.5}.citwcW_empty>button{margin-top:6px}.citwcW_srOnly{clip:rect(0 0 0 0);white-space:nowrap;border:0;width:1px;height:1px;margin:-1px;padding:0;position:absolute;overflow:hidden}.citwcW_setPage{max-width:620px;padding:12px 14px 28px}.citwcW_setGroup{margin-bottom:18px}.citwcW_setSection{letter-spacing:.04em;color:var(--dsw-alias-label-secondary,#9a9a9a);margin:0 0 6px;padding-left:2px;font-size:11px;font-weight:600}.citwcW_setRows{border:1px solid var(--dsw-alias-border-l3,#80808029);background:var(--dsw-alias-bg-layer-1,#ffffff05);border-radius:10px;overflow:hidden}.citwcW_setRow{align-items:center;gap:14px;padding:10px 12px;display:flex}.citwcW_setRow+.citwcW_setRow{border-top:1px solid var(--dsw-alias-border-l3,#80808021)}.citwcW_setInfo{flex-direction:column;flex:1;gap:2px;min-width:0;display:flex}.citwcW_setLabel{color:var(--dsw-alias-label-primary,#e8e8e8);cursor:default;font-size:12px}.citwcW_setCap{color:var(--dsw-alias-label-secondary,#61666b);font-size:11px;line-height:1.45}.citwcW_setControl{flex:none;align-items:center;gap:6px;display:flex}.citwcW_setInput{border:1px solid var(--dsw-alias-border-l2,#8080804d);background:var(--dsw-alias-bg-base,transparent);width:84px;height:28px;color:var(--dsw-alias-label-primary,#e8e8e8);font:inherit;font-variant-numeric:tabular-nums;border-radius:7px;padding:0 8px;font-size:12px}.citwcW_setSelect{width:104px}.citwcW_setInput:focus-visible{border-color:var(--dsw-alias-state-business-primary,#4176e6);outline:2px solid var(--dsw-alias-state-business-primary,#4176e6);outline-offset:1px}.citwcW_setFooter{justify-content:flex-end;padding:2px 0;display:flex}.citwcW_setNote{color:var(--dsw-alias-label-secondary,#61666b);overflow-wrap:anywhere;margin:12px 2px 0;font-size:11px;line-height:1.5}.citwcW_starSection{--dsh-sc-link:color-mix(in srgb, var(--dsw-alias-state-business-primary,#4176e6) 70%, var(--dsw-alias-label-primary,#e8e8e8));border:1px solid var(--dsw-alias-border-l3,#80808029);background:var(--dsw-alias-bg-layer-1,#ffffff05);border-radius:10px;margin-top:12px;padding:12px}.citwcW_starRow{flex-wrap:wrap;align-items:center;gap:6px 12px;display:flex}.citwcW_starInfo{flex-direction:column;flex:160px;gap:2px;min-width:0;display:flex}.citwcW_starLabel{color:var(--dsw-alias-label-primary,#e8e8e8);overflow-wrap:anywhere;font-size:12.5px;line-height:1.5}.citwcW_starLink{max-width:100%;color:var(--dsh-sc-link,#375dad);text-underline-offset:2px;overflow-wrap:anywhere;border-radius:3px;flex:none;font-size:12px;line-height:1.6;text-decoration:underline}.citwcW_starLink:hover{text-decoration-thickness:2px}.citwcW_starLink:focus-visible{outline:2px solid var(--dsw-alias-state-business-primary,#4176e6);outline-offset:2px}.citwcW_iconBtn:focus-visible,.citwcW_filterClear:focus-visible,.citwcW_groupHead:focus-visible,.citwcW_port:focus-visible,.citwcW_act:focus-visible,.citwcW_copyBtn:focus-visible{outline:2px solid var(--dsw-alias-state-business-primary,#4176e6);outline-offset:-2px}.citwcW_dock{box-sizing:border-box;width:calc(100% - var(--dsh-composer-side-clearance) - var(--dsh-composer-side-clearance) - var(--dsh-composer-dock-inset) - var(--dsh-composer-dock-inset) - var(--dsh-composer-dock-inset) - var(--dsh-composer-dock-inset));max-width:calc(var(--dsh-composer-card-max-width) - var(--dsh-composer-dock-inset) - var(--dsh-composer-dock-inset) - var(--dsh-composer-dock-inset) - var(--dsh-composer-dock-inset));border:1px solid var(--dsw-alias-border-l3,#80808029);border-radius:var(--dsw-radius-lg,12px);background:var(--dsw-specific-menu,#282828eb);backdrop-filter:var(--dsw-menu-backdrop-filter,blur(12px));box-shadow:var(--dsw-elevation-panel,0 8px 24px #0000003d);--dsh-scrollbar-thumb:var(--dsw-alias-scrollbar-bg-l2);--dsh-scrollbar-thumb-hover:var(--dsw-alias-scrollbar-hover-l2);color:var(--dsw-alias-label-primary,#e8e8e8);flex:none;margin:0 auto;font:13px/1.45 -apple-system,BlinkMacSystemFont,Segoe UI,PingFang SC,Microsoft YaHei,sans-serif;overflow:hidden}.citwcW_dockHead{align-items:center;gap:4px;padding:4px 6px 4px 10px;display:flex}.citwcW_dockToggle{min-width:0;color:inherit;font:inherit;text-align:left;cursor:pointer;background:0 0;border:0;border-radius:7px;flex:auto;align-items:center;gap:7px;padding:3px 4px;display:flex}.citwcW_dockToggle:hover{background:var(--dsw-alias-interactive-bg-hover,#8080801f)}.citwcW_dockToggle:focus-visible{outline:2px solid var(--dsw-alias-state-business-primary,#4176e6);outline-offset:1px}.citwcW_dockLead{color:var(--dsw-alias-label-tertiary,#9a9a9a);flex:none;place-items:center;display:grid}.citwcW_dockTitle{flex:none;font-size:12px;font-weight:600;line-height:22px}.citwcW_dockCount{border:1px solid var(--dsw-alias-border-l3,#8080802e);background:var(--dsw-alias-interactive-bg-hover,#8080801a);min-width:18px;height:17px;color:var(--dsw-alias-label-secondary,#b0b3ba);font-variant-numeric:tabular-nums;text-align:center;border-radius:999px;flex:none;padding:0 5px;font-size:11px;line-height:17px}.citwcW_dockSummary{min-width:0;color:var(--dsw-alias-label-secondary,#61666b);white-space:nowrap;text-overflow:ellipsis;flex:auto;gap:5px;font-size:11px;display:flex;overflow:hidden}.citwcW_dockPorts{color:var(--dsw-alias-label-secondary,#b0b3ba);font-variant-numeric:tabular-nums;text-overflow:ellipsis;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:11px;overflow:hidden}.citwcW_dockChevron{color:var(--dsw-alias-label-tertiary,#9a9a9a);flex:none}.citwcW_dockOpen{height:24px;color:var(--dsw-alias-label-secondary,#61666b);font:inherit;cursor:pointer;background:0 0;border:1px solid #0000;border-radius:6px;flex:none;padding:0 8px;font-size:11px}.citwcW_dockOpen:hover{color:var(--dsw-alias-label-primary,#e8e8e8);background:var(--dsw-alias-interactive-bg-hover,#8080801f)}.citwcW_dockOpen:focus-visible{outline:2px solid var(--dsw-alias-state-business-primary,#4176e6);outline-offset:-2px}.citwcW_dockList{flex-direction:column;max-height:210px;margin:0;padding:0 6px 6px;list-style:none;display:flex;overflow-y:auto}.citwcW_dockRow{min-width:0;min-height:32px;color:var(--dsw-alias-label-secondary,#b0b3ba);border-radius:7px;align-items:center;gap:7px;padding:4px 6px;display:flex}.citwcW_dockRow+.citwcW_dockRow{box-shadow:inset 0 1px 0 var(--dsw-alias-border-l3,#8080801f)}.citwcW_dockRow:hover{background:var(--dsw-alias-interactive-bg-hover,#80808012)}.citwcW_dockName{min-width:0;max-width:42%;color:var(--dsw-alias-label-primary,#e8e8e8);white-space:nowrap;text-overflow:ellipsis;flex:0 auto;font-size:12px;font-weight:500;overflow:hidden}.citwcW_dockMeta{max-width:34%;color:var(--dsw-alias-label-secondary,#61666b);font-variant-numeric:tabular-nums;white-space:nowrap;text-overflow:ellipsis;flex:none;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:11px;overflow:hidden}.citwcW_dockSpacer{flex:auto;min-width:4px}.citwcW_dockActions{flex:none;align-items:center;gap:3px;display:inline-flex}.citwcW_dockBtn,.citwcW_dockBtnPrimary{border:1px solid var(--dsw-alias-border-l2,#80808042);height:24px;color:var(--dsw-alias-label-secondary,#9a9a9a);font:inherit;cursor:pointer;background:0 0;border-radius:5px;flex:none;justify-content:center;align-items:center;padding:0 7px;font-size:11px;line-height:1;text-decoration:none;display:inline-flex}.citwcW_dockBtn:hover{color:var(--dsw-alias-label-primary,#e8e8e8);background:var(--dsw-alias-interactive-bg-hover,#8080801f);border-color:var(--dsw-alias-border-l1,#80808066)}.citwcW_dockBtnPrimary{border-color:var(--dsw-alias-state-business-primary,#4176e6);background:var(--dsw-alias-state-business-primary,#4176e6);color:#fff}.citwcW_dockBtnPrimary:hover{filter:brightness(1.08)}.citwcW_dockBtn:focus-visible,.citwcW_dockBtnPrimary:focus-visible{outline:2px solid var(--dsw-alias-state-business-primary,#4176e6);outline-offset:-2px}.citwcW_dockBtn[aria-disabled=true],.citwcW_dockBtnPrimary[aria-disabled=true]{opacity:.55;cursor:default}.citwcW_dockConfirm{flex:none;align-items:center;gap:5px;display:inline-flex}.citwcW_dockConfirmTxt{max-width:220px;color:var(--dsw-alias-label-secondary,#b0b3ba);white-space:nowrap;text-overflow:ellipsis;font-size:11px;overflow:hidden}.citwcW_dockNotice{border-left:2px solid var(--dsw-alias-state-error-primary,#e5484d);color:var(--dsw-alias-label-secondary,#b0b3ba);margin:0 12px 6px;padding:1px 0 1px 8px;font-size:11px}.citwcW_dockNotice[data-ok]{border-left-color:var(--dsw-alias-state-success-primary,#55d187)}@media (width<=440px){.citwcW_svcPorts{max-width:38%}.citwcW_svcPath{font-size:11px}.citwcW_facts{grid-template-columns:1fr;gap:2px 0}.citwcW_facts dt{margin-top:5px}}@media (hover:none){.citwcW_svcActions{opacity:1}}@media (prefers-reduced-motion:reduce){.citwcW_refreshing,.citwcW_progress:after{animation:none}.citwcW_chevron,.citwcW_port,.citwcW_svcActions,.citwcW_dock *{transition:none!important}}";
		const tagId$1 = "@jiyr0119/dsh-service-console/service-console.module.css";
		if (typeof document !== "undefined") {
			const existing = document.querySelector("style[data-plugin-css=" + JSON.stringify(tagId$1) + "]");
			if (existing) {
				if (existing.textContent !== css$1) existing.textContent = css$1;
			} else {
				const tag = document.createElement("style");
				tag.dataset.plugin = "@jiyr0119/dsh-service-console";
				tag.dataset.pluginCss = tagId$1;
				tag.textContent = css$1;
				document.head.appendChild(tag);
			}
		}
		var service_console_module_css_default = {
			"portStatic": "citwcW_portStatic",
			"filterClear": "citwcW_filterClear",
			"setRow": "citwcW_setRow",
			"dockConfirmTxt": "citwcW_dockConfirmTxt",
			"head": "citwcW_head",
			"svcActions": "citwcW_svcActions",
			"dockActions": "citwcW_dockActions",
			"dockBtnPrimary": "citwcW_dockBtnPrimary",
			"chevron": "citwcW_chevron",
			"svcPorts": "citwcW_svcPorts",
			"wrapMono": "citwcW_wrapMono",
			"filter": "citwcW_filter",
			"emptyHint": "citwcW_emptyHint",
			"starRow": "citwcW_starRow",
			"title": "citwcW_title",
			"confirmBody": "citwcW_confirmBody",
			"progress": "citwcW_progress",
			"actDanger": "citwcW_actDanger",
			"confirmActions": "citwcW_confirmActions",
			"statusText": "citwcW_statusText",
			"svcDot": "citwcW_svcDot",
			"note": "citwcW_note",
			"svc": "citwcW_svc",
			"console": "citwcW_console",
			"svcLock": "citwcW_svcLock",
			"inspector": "citwcW_inspector",
			"dock": "citwcW_dock",
			"metaSep": "citwcW_metaSep",
			"starSection": "citwcW_starSection",
			"starInfo": "citwcW_starInfo",
			"dockHead": "citwcW_dockHead",
			"groupMore": "citwcW_groupMore",
			"endpointList": "citwcW_endpointList",
			"dockPorts": "citwcW_dockPorts",
			"svcMeta": "citwcW_svcMeta",
			"setGroup": "citwcW_setGroup",
			"svcName": "citwcW_svcName",
			"emptyGlyph": "citwcW_emptyGlyph",
			"dockRow": "citwcW_dockRow",
			"scroll": "citwcW_scroll",
			"refreshing": "citwcW_refreshing",
			"sc-spin": "citwcW_sc-spin",
			"setRows": "citwcW_setRows",
			"portArrow": "citwcW_portArrow",
			"confirm": "citwcW_confirm",
			"dockCount": "citwcW_dockCount",
			"evidenceList": "citwcW_evidenceList",
			"setSelect": "citwcW_setSelect",
			"mono": "citwcW_mono",
			"groupCount": "citwcW_groupCount",
			"errorBox": "citwcW_errorBox",
			"noteWarn": "citwcW_noteWarn",
			"setSection": "citwcW_setSection",
			"setLabel": "citwcW_setLabel",
			"act": "citwcW_act",
			"confirmCmd": "citwcW_confirmCmd",
			"resultMark": "citwcW_resultMark",
			"facts": "citwcW_facts",
			"svcTop": "citwcW_svcTop",
			"empty": "citwcW_empty",
			"starLabel": "citwcW_starLabel",
			"scope": "citwcW_scope",
			"errorDetail": "citwcW_errorDetail",
			"groupLabel": "citwcW_groupLabel",
			"groupDot": "citwcW_groupDot",
			"evidence": "citwcW_evidence",
			"errorHint": "citwcW_errorHint",
			"setPage": "citwcW_setPage",
			"group": "citwcW_group",
			"dockNotice": "citwcW_dockNotice",
			"inspectHead": "citwcW_inspectHead",
			"notice": "citwcW_notice",
			"dockSummary": "citwcW_dockSummary",
			"setInput": "citwcW_setInput",
			"statusSpacer": "citwcW_statusSpacer",
			"confirmIcon": "citwcW_confirmIcon",
			"dockChevron": "citwcW_dockChevron",
			"groupBody": "citwcW_groupBody",
			"endpointBlock": "citwcW_endpointBlock",
			"groupHead": "citwcW_groupHead",
			"dockToggle": "citwcW_dockToggle",
			"dockList": "citwcW_dockList",
			"iconBtn": "citwcW_iconBtn",
			"dockName": "citwcW_dockName",
			"port": "citwcW_port",
			"dockLead": "citwcW_dockLead",
			"errorBody": "citwcW_errorBody",
			"setNote": "citwcW_setNote",
			"dockConfirm": "citwcW_dockConfirm",
			"svcBlocked": "citwcW_svcBlocked",
			"errorIcon": "citwcW_errorIcon",
			"statusCount": "citwcW_statusCount",
			"setInfo": "citwcW_setInfo",
			"dockMeta": "citwcW_dockMeta",
			"srOnly": "citwcW_srOnly",
			"searchRow": "citwcW_searchRow",
			"dockOpen": "citwcW_dockOpen",
			"setCap": "citwcW_setCap",
			"dockBtn": "citwcW_dockBtn",
			"evidenceItem": "citwcW_evidenceItem",
			"dockTitle": "citwcW_dockTitle",
			"emptyTitle": "citwcW_emptyTitle",
			"svcPath": "citwcW_svcPath",
			"inspectTitle": "citwcW_inspectTitle",
			"evidenceTitle": "citwcW_evidenceTitle",
			"errorTitle": "citwcW_errorTitle",
			"copyBtn": "citwcW_copyBtn",
			"starLink": "citwcW_starLink",
			"pid": "citwcW_pid",
			"groupRule": "citwcW_groupRule",
			"statusLine": "citwcW_statusLine",
			"result": "citwcW_result",
			"setFooter": "citwcW_setFooter",
			"confirmTxt": "citwcW_confirmTxt",
			"noticeIcon": "citwcW_noticeIcon",
			"dockSpacer": "citwcW_dockSpacer",
			"setControl": "citwcW_setControl",
			"sc-progress": "citwcW_sc-progress"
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
		// src/client/client-timer.ts
		/**
		* 浏览器全局定时器兜底。方法内部**在调用时**读取 `globalThis.*`，因此测试可以
		* 临时替换全局定时器来断言调度与清理；返回值与 cordis timer 一样是取消函数。
		*/
		const GLOBAL_TIMER = {
			timeout(callback, delay) {
				const id = globalThis.setTimeout(callback, delay);
				return () => globalThis.clearTimeout(id);
			},
			interval(callback, delay) {
				const id = globalThis.setInterval(callback, delay);
				return () => globalThis.clearInterval(id);
			}
		};
		/** 当前生效的定时器：平台 timer 或全局兜底。 */
		let activeTimer = GLOBAL_TIMER;
		/**
		* 注入平台 timer；传 `null` / `undefined`（组合里没有 timer 服务）时退回全局兜底。
		* 面板与 dock 共用一次注入——它们本来就该是同一个时间源。
		*/
		function bindTimer(timer) {
			activeTimer = timer ?? GLOBAL_TIMER;
		}
		/** 面板的唯一时间源：扫描预算超时与自动轮询都走这里（便于测试与清理审计）。 */
		function schedulePanelTimeout(callback, delay) {
			return activeTimer.timeout(callback, delay);
		}
		/** 会话 dock 的唯一时间源：后台服务轮询走这里。 */
		function scheduleDockInterval(callback, delay) {
			return activeTimer.interval(callback, delay);
		}
		/** 与 host/types.ts 的 Ownership 联合一致（运行时无从推导，靠单测对齐） */
		const OWNERSHIP_LEVELS = [
			"conversation-confirmed",
			"workspace-inferred",
			"other-local",
			"unknown",
			"protected"
		];
		/**
		* 归属 → 主题色（两处 UI 共用，避免各写一份）。
		*
		* 成功/告警两档在同色系里混入 label-primary（浅色主题里它接近黑、深色里接近白），
		* 让 6px 圆点在浅色底上也达到图形对比 3:1（平台 success-primary 白底仅 2.28:1）。
		*/
		const OWNERSHIP_COLOR = {
			"conversation-confirmed": "color-mix(in srgb, var(--dsw-alias-state-success-primary, #4ade80) 60%, var(--dsw-alias-label-primary, #e8e8e8))",
			"workspace-inferred": "var(--dsw-alias-state-business-primary, #4176e6)",
			"other-local": "var(--dsw-alias-label-tertiary, #94a3b8)",
			unknown: "color-mix(in srgb, var(--dsw-alias-state-warn-primary, #e7b85d) 60%, var(--dsw-alias-label-primary, #e8e8e8))",
			protected: "var(--dsw-alias-label-tertiary, #94a3b8)"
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
				protectionUnknown: raw.protectionUnknown === true,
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
					protectionUnknown: raw.protectionUnknown === true,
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
		// src/client/service-model.ts
		const SCOPE_VALUES = [
			"conversation",
			"workspace",
			"machine"
		];
		/** 分组展示顺序：用户自己的服务在前，系统/受保护进程在后 */
		const GROUP_ORDER = [
			"conversation-confirmed",
			"workspace-inferred",
			"other-local",
			"unknown",
			"protected"
		];
		/**
		* 范围过滤：本对话 / 工作区 / 本机。
		* 受保护进程不属于任何归属范围，但也不该消失在界面里——它在每个范围下都保留，
		* 由列表把它收进默认折叠的「受保护」分组。
		*/
		function scopeIncludes(level, scope) {
			if (level === "protected") return true;
			if (scope === "machine") return true;
			if (scope === "workspace") return level === "conversation-confirmed" || level === "workspace-inferred";
			return level === "conversation-confirmed";
		}
		/** 搜索：服务名、pid、命令、cwd、端口（大小写不敏感） */
		function matchesQuery(svc, query) {
			const q = query.trim().toLowerCase();
			if (q === "") return true;
			if (svc.name.toLowerCase().includes(q)) return true;
			if (String(svc.pid).includes(q)) return true;
			if ((svc.commandSummary ?? "").toLowerCase().includes(q)) return true;
			if ((svc.cwd ?? "").toLowerCase().includes(q)) return true;
			return svc.listeners.some((l) => String(l.port).includes(q));
		}
		/** 组内排序：展示名优先（数字感知），同名按 pid */
		function compareWithinGroup(a, b) {
			const byName = a.name.localeCompare(b.name, void 0, {
				numeric: true,
				sensitivity: "base"
			});
			return byName !== 0 ? byName : a.pid - b.pid;
		}
		/**
		* 一次投影：范围 → 未知开关 → 搜索 → 按归属分组 → 组内排序。
		* 返回的组只包含有行的档位，调用方按顺序渲染即可画出分组计数。
		*/
		function groupServices(services, options) {
			const buckets = /* @__PURE__ */ new Map();
			for (const svc of services) {
				const level = ownershipLevel(svc.ownership);
				if (!scopeIncludes(level, options.scope)) continue;
				if (!options.showUnknown && level === "unknown") continue;
				if (!matchesQuery(svc, options.query)) continue;
				const bucket = buckets.get(level);
				if (bucket === void 0) buckets.set(level, [svc]);
				else bucket.push(svc);
			}
			const groups = [];
			for (const level of GROUP_ORDER) {
				const rows = buckets.get(level);
				if (rows === void 0 || rows.length === 0) continue;
				rows.sort(compareWithinGroup);
				groups.push({
					level,
					rows
				});
			}
			return groups;
		}
		/** 分组内行数合计（搜索/范围过滤后） */
		function countRows(groups) {
			return groups.reduce((total, group) => total + group.rows.length, 0);
		}
		/** 去重后的端口（保持监听顺序；同一端口 v4/v6 双监听只留一次） */
		function uniquePorts(svc) {
			const ports = [];
			for (const listener of svc.listeners ?? []) if (Number.isFinite(listener.port) && !ports.includes(listener.port)) ports.push(listener.port);
			return ports;
		}
		/** 可打开的本机地址（宿主只会给回环监听生成 url） */
		function primaryUrl(svc) {
			for (const listener of svc.listeners ?? []) if (typeof listener.url === "string" && listener.url !== "") return listener.url;
			return null;
		}
		/**
		* 路径压缩：把用户主目录写成 `~`，让长 cwd 在窄栏里保留有信息量的尾部。
		* 兼容 macOS/Linux（/Users/x、/home/x）与 Windows（C:\Users\x）。
		*/
		function shortPath(value) {
			const path = String(value ?? "");
			if (path === "") return "";
			return path.replace(/^(\/Users\/[^/]+|\/home\/[^/]+|[A-Za-z]:\\Users\\[^\\]+)(?=$|[\\/])/, "~");
		}
		/** 行副标题：优先工作目录；根目录/缺失时退回命令（比 ` / ` 更有信息量） */
		function serviceSubtitle(svc) {
			const cwd = String(svc.cwd ?? "");
			if (cwd !== "" && cwd !== "/") return shortPath(cwd);
			const command = String(svc.commandSummary ?? "");
			return command !== "" ? command : "—";
		}
		/**
		* 分组 → 有界渲染计划。
		* @param groups `groupServices` 的结果（每组已排序）
		* @param limits 各分组当前上限；缺省为 `GROUP_PAGE_SIZE`
		*/
		function pageGroups(groups, limits = {}) {
			return groups.map((group) => {
				const requested = limits[group.level];
				const limit = Math.min(group.rows.length, Math.max(40, Number.isFinite(requested) ? Math.trunc(requested) : 40));
				return {
					level: group.level,
					rows: group.rows.slice(0, limit),
					total: group.rows.length,
					hidden: group.rows.length - limit
				};
			});
		}
		/** 下一次「加载更多」应使用的上限（非法值回退到首屏值 + 一页） */
		function nextGroupLimit(current) {
			return (Number.isFinite(current) && current > 0 ? Math.trunc(current) : 40) + 40;
		}
		/** 错误码 → 词典里的下一步提示键（仅收录有确定处理建议的码） */
		const SCAN_ERROR_HINT_KEYS = {
			SCAN_TIMEOUT: "err.help.SCAN_TIMEOUT",
			SCAN_FAILED: "err.help.SCAN_FAILED",
			PERMISSION_DENIED: "err.help.PERMISSION_DENIED"
		};
		/** 扫描错误码 → 提示键；未知/缺失返回 null（不发散猜测） */
		function scanErrorHintKey(code) {
			if (code === null || code === void 0 || code === "") return null;
			return Object.hasOwn(SCAN_ERROR_HINT_KEYS, code) ? SCAN_ERROR_HINT_KEYS[code] : null;
		}
		/**
		* 一行里最多展示 3 枚端口胶囊，其余收进 `+N`；检查器需要能看全。
		* 按端口去重（同一端口的 v4/v6 双监听只留一条），优先保留带 URL 的监听。
		*/
		function listeningEndpoints(svc) {
			const byPort = /* @__PURE__ */ new Map();
			for (const listener of svc.listeners ?? []) {
				if (!Number.isFinite(listener.port)) continue;
				const url = typeof listener.url === "string" && listener.url !== "" ? listener.url : null;
				const existing = byPort.get(listener.port);
				if (existing === void 0) {
					byPort.set(listener.port, {
						port: listener.port,
						host: typeof listener.host === "string" ? listener.host : "",
						protocol: typeof listener.protocol === "string" && listener.protocol !== "" ? listener.protocol : "tcp",
						url
					});
					continue;
				}
				if (existing.url === null && url !== null) byPort.set(listener.port, {
					...existing,
					url
				});
			}
			return [...byPort.values()].sort((a, b) => a.port - b.port);
		}
		/** 是否应该武装下一次自动扫描：只在用户看得见、且没有扫描在途时轮询 */
		function shouldScheduleAutoScan(input) {
			return input.tabVisible && !input.pageHidden && input.refreshInterval > 0 && input.phase !== "scanning";
		}
		/** 失败后第一次自动重试的等待时间（确定性错误不重试） */
		const SCAN_BACKOFF_BASE_MS = 3e4;
		/** 自动重试等待时间上限 */
		const SCAN_BACKOFF_MAX_MS = 3e5;
		/**
		* 确定性扫描错误：重试不会自愈，继续轮询只会反复播报同一错误。
		* 权限被拒、非本机来源、请求非法都属于这一类。
		*/
		const DETERMINISTIC_SCAN_ERRORS = /* @__PURE__ */ new Set([
			"PERMISSION_DENIED",
			"FORBIDDEN_REMOTE",
			"BAD_REQUEST"
		]);
		/** 该错误是否值得自动重试（确定性错误一律不自动重试） */
		function isDeterministicScanError(code) {
			return typeof code === "string" && code !== "" && DETERMINISTIC_SCAN_ERRORS.has(code);
		}
		/**
		* 下一次自动扫描的延迟（毫秒）；返回 null 表示不再武装定时器。
		*
		* 失败态不再沿用普通刷新间隔：确定性错误（如权限被拒）直接停试；
		* 其余错误按 30s 起、逐次翻倍、上限 5 分钟退避——避免每 5 秒重挂一次
		* `role="alert"` 的错误块。空白期由用户点「重试」手动恢复。
		*/
		function autoScanDelay(input) {
			if (!shouldScheduleAutoScan(input)) return null;
			if (input.phase !== "error" && input.phase !== "timeout") return input.refreshInterval;
			if (isDeterministicScanError(input.errCode)) return null;
			const streak = Math.max(1, Math.trunc(Number(input.failureStreak) || 1));
			return Math.min(SCAN_BACKOFF_MAX_MS, SCAN_BACKOFF_BASE_MS * 2 ** (streak - 1));
		}
		// src/client/ServiceConsole.tsx
		/**
		* dsh-service-console — 控制台内容组件（rc.5 右侧栏 tab 版）
		*
		* 信息架构（0.15.0 重做）：
		* - 顶部：范围切换 + 搜索 + 扫描状态；列表按归属分组（本次对话 / 工作区 / 本机其他 / 未知 / 受保护），
		*   受保护分组默认折叠，系统进程不再淹没用户自己的开发服务。
		* - 每个服务是一条紧凑三行结构：名称 + 端口（端口即可点击打开） / pid + 工作目录 / 展开后的进程详情。
		* - 生命周期动作（停止 / 重启）保持既有安全语义：受保护只读、二次确认、在途去重。
		* - 设置页与状态页同为全局 `settings.section`。
		*
		* 入口不再注册在会话头部；打开方式见 `index.tsx`（右侧栏 Start 卡片、
		* composer dock、聊天卡片、⌘⇧S 快捷键）。
		*/
		/** 动态错误码 → 词典键（err.<CODE>）；未收录的码回退 fallback */
		function trError(t, code, fallback) {
			if (!code) return fallback;
			const key = "err." + code;
			const s = t(key);
			return s === key ? fallback : s;
		}
		const DEFAULT_CONFIG_UI = {
			refreshInterval: 5e3,
			defaultScope: "workspace",
			gracefulTimeout: 3e3,
			showUnknown: true,
			forceKill: false,
			scanTimeoutMs: 8e3
		};
		const SCOPE_KEY = {
			conversation: "scope.conversation",
			workspace: "scope.workspace",
			machine: "scope.machine"
		};
		/** 展开详情时的时间展示；非法值保持 `—`，不让 UI 出现 NaN */
		function formatStartedAt(value) {
			if (typeof value !== "number" || !Number.isFinite(value) || value <= 0) return "—";
			try {
				return new Intl.DateTimeFormat(void 0, {
					dateStyle: "medium",
					timeStyle: "short"
				}).format(new Date(value));
			} catch {
				return new Date(value).toLocaleString();
			}
		}
		function Glyph({ children }) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("svg", {
				viewBox: "0 0 16 16",
				width: "14",
				height: "14",
				"aria-hidden": "true",
				fill: "none",
				children
			});
		}
		function SearchIcon() {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(Glyph, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("circle", {
				cx: "7",
				cy: "7",
				r: "4.25",
				stroke: "currentColor",
				strokeWidth: "1.4"
			}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
				d: "m10.4 10.4 2.7 2.7",
				stroke: "currentColor",
				strokeWidth: "1.4",
				strokeLinecap: "round"
			})] });
		}
		function RefreshIcon({ busy }) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("svg", {
				viewBox: "0 0 16 16",
				width: "14",
				height: "14",
				"aria-hidden": "true",
				fill: "none",
				className: busy ? service_console_module_css_default.refreshing : void 0,
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
					d: "M13 8a5 5 0 1 1-1.46-3.54M13 2.75v3h-3",
					stroke: "currentColor",
					strokeWidth: "1.5",
					strokeLinecap: "round",
					strokeLinejoin: "round"
				})
			});
		}
		function Chevron$1({ open }) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("svg", {
				viewBox: "0 0 16 16",
				width: "12",
				height: "12",
				"aria-hidden": "true",
				fill: "none",
				className: service_console_module_css_default.chevron,
				"data-open": open ? "" : void 0,
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
					d: "M6 4l4 4-4 4",
					stroke: "currentColor",
					strokeWidth: "1.5",
					strokeLinecap: "round",
					strokeLinejoin: "round"
				})
			});
		}
		function LockIcon() {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(Glyph, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("rect", {
				x: "3.25",
				y: "7",
				width: "9.5",
				height: "6.25",
				rx: "1.75",
				stroke: "currentColor",
				strokeWidth: "1.25"
			}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
				d: "M5.5 7V5.5a2.5 2.5 0 0 1 5 0V7",
				stroke: "currentColor",
				strokeWidth: "1.25",
				strokeLinecap: "round"
			})] });
		}
		function CopyIcon() {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(Glyph, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("rect", {
				x: "5.25",
				y: "5.25",
				width: "7.5",
				height: "7.5",
				rx: "1.75",
				stroke: "currentColor",
				strokeWidth: "1.25"
			}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
				d: "M10.75 5.25V4.5a1.75 1.75 0 0 0-1.75-1.75H4.5A1.75 1.75 0 0 0 2.75 4.5V9a1.75 1.75 0 0 0 1.75 1.75h.75",
				stroke: "currentColor",
				strokeWidth: "1.25",
				strokeLinecap: "round"
			})] });
		}
		function WarningIcon() {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(Glyph, { children: [
				/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
					d: "M8 2.75 13.5 12.5h-11L8 2.75Z",
					stroke: "currentColor",
					strokeWidth: "1.25",
					strokeLinejoin: "round"
				}),
				/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
					d: "M8 6.5v2.5",
					stroke: "currentColor",
					strokeWidth: "1.4",
					strokeLinecap: "round"
				}),
				/* @__PURE__ */ (0, react_jsx_runtime.jsx)("circle", {
					cx: "8",
					cy: "11",
					r: ".8",
					fill: "currentColor"
				})
			] });
		}
		/** 空状态图形：一个没有信号的显示器，传达「等待服务启动」 */
		function EmptyGlyph() {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("svg", {
				viewBox: "0 0 48 48",
				width: "40",
				height: "40",
				"aria-hidden": "true",
				fill: "none",
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("rect", {
						x: "7",
						y: "11",
						width: "34",
						height: "23",
						rx: "4",
						stroke: "currentColor",
						strokeWidth: "1.5"
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
						d: "M17 39h14",
						stroke: "currentColor",
						strokeWidth: "1.5",
						strokeLinecap: "round"
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
						d: "M24 34v5",
						stroke: "currentColor",
						strokeWidth: "1.5",
						strokeLinecap: "round"
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
						d: "M19 21h10",
						stroke: "currentColor",
						strokeWidth: "1.5",
						strokeLinecap: "round",
						strokeDasharray: "2 3"
					})
				]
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
		/** 设置项：左标签/说明，右控件；行间用发丝线分隔 */
		function SettingRow({ label, desc, htmlFor, children }) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: service_console_module_css_default.setRow,
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: service_console_module_css_default.setInfo,
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("label", {
						className: service_console_module_css_default.setLabel,
						htmlFor,
						children: label
					}), desc === void 0 ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: service_console_module_css_default.setCap,
						children: desc
					})]
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
					className: service_console_module_css_default.setControl,
					children
				})]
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
					className: service_console_module_css_default.setGroup,
					children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: service_console_module_css_default.note,
						children: tr("status.loading")
					})
				})
			});
			const id = (suffix) => "dsh-sc-setting-" + suffix;
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: service_console_module_css_default.setPage,
				"data-dsh-sc": "settings",
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("section", {
						className: service_console_module_css_default.setGroup,
						"aria-labelledby": id("general"),
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h3", {
							className: service_console_module_css_default.setSection,
							id: id("general"),
							children: tr("settings.general")
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: service_console_module_css_default.setRows,
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(SettingRow, {
								label: tr("settings.refreshInterval"),
								desc: tr("settings.refresh.desc"),
								htmlFor: id("refresh"),
								children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("select", {
									className: service_console_module_css_default.setInput + " " + service_console_module_css_default.setSelect,
									id: id("refresh"),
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
								})
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(SettingRow, {
								label: tr("settings.defaultScope"),
								htmlFor: id("scope"),
								children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("select", {
									className: service_console_module_css_default.setInput + " " + service_console_module_css_default.setSelect,
									id: id("scope"),
									value: config.defaultScope,
									onChange: (e) => updateConfig({ defaultScope: e.target.value }),
									children: SCOPE_VALUES.map((s) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
										value: s,
										children: tr(SCOPE_KEY[s])
									}, s))
								})
							})]
						})]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("section", {
						className: service_console_module_css_default.setGroup,
						"aria-labelledby": id("advanced"),
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h3", {
							className: service_console_module_css_default.setSection,
							id: id("advanced"),
							children: tr("settings.advanced")
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: service_console_module_css_default.setRows,
							children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)(SettingRow, {
									label: tr("settings.showUnknown"),
									desc: tr("settings.showUnknown.desc"),
									children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Switch, {
										checked: config.showUnknown,
										label: tr("settings.showUnknown"),
										onChange: (next) => updateConfig({ showUnknown: next })
									})
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)(SettingRow, {
									label: tr("settings.gracefulTimeout"),
									htmlFor: id("timeout"),
									children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
										className: service_console_module_css_default.setInput,
										id: id("timeout"),
										type: "number",
										min: 0,
										step: 500,
										defaultValue: config.gracefulTimeout,
										onBlur: (e) => updateConfig({ gracefulTimeout: parseInt(e.target.value, 10) })
									})
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)(SettingRow, {
									label: tr("settings.scanTimeout"),
									desc: tr("settings.scanTimeout.desc"),
									htmlFor: id("scan-timeout"),
									children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
										className: service_console_module_css_default.setInput,
										id: id("scan-timeout"),
										type: "number",
										min: 1e3,
										max: 3e4,
										step: 1e3,
										defaultValue: config.scanTimeoutMs,
										onBlur: (e) => {
											const n = parseInt(e.target.value, 10);
											if (Number.isFinite(n) && n >= 1e3 && n <= 3e4) updateConfig({ scanTimeoutMs: n });
										}
									})
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)(SettingRow, {
									label: tr("settings.forceKill"),
									desc: tr("settings.forceKill.desc"),
									children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Switch, {
										checked: config.forceKill,
										label: tr("settings.forceKill"),
										onChange: (next) => updateConfig({ forceKill: next })
									})
								})
							]
						})]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: service_console_module_css_default.setFooter,
						children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
							variant: "outline",
							size: "sm",
							onClick: () => updateConfig({ ...DEFAULT_CONFIG_UI }),
							children: tr("settings.restore")
						})
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						className: service_console_module_css_default.setNote,
						children: tr("settings.note")
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: service_console_module_css_default.starSection,
						"data-dsh-sc": "star",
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
				err: null,
				errCode: null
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
			const panelId = `${idBase}-scope-${scope}-panel`;
			const [pageHidden, setPageHidden] = react.useState(() => typeof document !== "undefined" && document.visibilityState === "hidden");
			const [collapsed, setCollapsed] = react.useState(["protected"]);
			const [groupLimits, setGroupLimits] = react.useState({});
			const [pending, setPending] = react.useState(false);
			const [failureStreak, setFailureStreak] = react.useState(0);
			const [loadAnnounce, setLoadAnnounce] = react.useState("");
			const timeoutRef = react.useRef(null);
			const focusAfter = (rowId) => {
				requestAnimationFrame(() => {
					const detail = document.getElementById(`${idBase}-detail-btn-${rowId}`);
					if (detail !== null) {
						detail.focus();
						return;
					}
					document.getElementById(panelId)?.focus();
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
				let budgetFailed = false;
				setView((v) => ({
					phase: "scanning",
					at,
					data: v.data,
					err: null,
					errCode: null
				}));
				timeoutRef.current?.();
				const budget = config?.scanTimeoutMs ?? 8e3;
				timeoutRef.current = schedulePanelTimeout(() => {
					budgetFailed = true;
					setFailureStreak((n) => n + 1);
					setView((v) => v.phase === "scanning" ? {
						phase: "timeout",
						at,
						data: v.data,
						err: "timeout",
						errCode: "SCAN_TIMEOUT"
					} : v);
				}, budget);
				api("services/scan", { sessionId }).then((res) => {
					timeoutRef.current?.();
					timeoutRef.current = null;
					if (res?.ok === false) {
						if (!budgetFailed) setFailureStreak((n) => n + 1);
						const code = res.error?.code ?? "";
						setView((v) => ({
							phase: "error",
							at,
							data: v.data,
							err: trError(tr, code, res.error?.message ?? tr("status.error")),
							errCode: code === "" ? null : code
						}));
						return;
					}
					setFailureStreak(0);
					setView({
						phase: "done",
						at,
						data: res?.data ?? null,
						err: null,
						errCode: null
					});
					if (typeof document !== "undefined" && document.activeElement === document.body) document.getElementById(panelId)?.focus();
				}).catch((e) => {
					timeoutRef.current?.();
					timeoutRef.current = null;
					if (!budgetFailed) setFailureStreak((n) => n + 1);
					setView({
						phase: "error",
						at,
						data: null,
						err: String(e?.message || e),
						errCode: null
					});
				});
			}, [
				sessionId,
				config?.scanTimeoutMs,
				panelId
			]);
			react.useEffect(() => {
				if (visible && view.phase === "idle") scan();
			}, [
				visible,
				scan,
				view.phase
			]);
			react.useEffect(() => {
				const sync = () => {
					const hidden = document.visibilityState === "hidden";
					setPageHidden(hidden);
					if (!hidden && visible && (config?.refreshInterval ?? 0) > 0 && view.phase !== "scanning") scan();
				};
				document.addEventListener("visibilitychange", sync);
				return () => document.removeEventListener("visibilitychange", sync);
			}, [
				visible,
				config?.refreshInterval,
				scan,
				view.phase
			]);
			react.useEffect(() => {
				if (!config) return;
				const delay = autoScanDelay({
					tabVisible: visible,
					pageHidden,
					refreshInterval: config.refreshInterval,
					phase: view.phase,
					errCode: view.errCode,
					failureStreak
				});
				if (delay === null) return;
				const cancel = schedulePanelTimeout(() => scan(), delay);
				return () => {
					cancel();
				};
			}, [
				config,
				visible,
				pageHidden,
				view.phase,
				view.errCode,
				failureStreak,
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
				api("services/" + action, {
					serviceId: svc.id,
					sessionId
				}).then((res) => {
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
				}).catch(() => {
					const text = tr("status.rpcError");
					setOpResult({
						id: svc.id,
						ok: false,
						text
					});
					showToast(text);
				}).finally(() => {
					setPending(false);
					setConfirming(null);
					scan();
					focusAfter(svc.id);
				});
			};
			const groups = react.useMemo(() => groupServices(view.data?.services ?? [], {
				scope,
				showUnknown: config?.showUnknown ?? true,
				query
			}), [
				view.data,
				scope,
				config?.showUnknown,
				query
			]);
			const pagedGroups = react.useMemo(() => pageGroups(groups, groupLimits), [groups, groupLimits]);
			const shown = countRows(groups);
			const searching = query.trim() !== "";
			const isOpen = (level) => searching || !collapsed.includes(level);
			const toggleGroup = (level) => {
				setCollapsed((prev) => prev.includes(level) ? prev.filter((l) => l !== level) : [...prev, level]);
			};
			const changeScope = (next) => {
				scopeTouched.current = true;
				setGroupLimits({});
				setScope(next);
			};
			const changeQuery = (next) => {
				setGroupLimits({});
				setQuery(next);
			};
			const clearQuery = () => changeQuery("");
			const scanning = view.phase === "scanning";
			const failed = view.phase === "error" || view.phase === "timeout";
			const errorHintKey = scanErrorHintKey(view.errCode);
			const errorHint = errorHintKey === null ? "" : tr(errorHintKey);
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: service_console_module_css_default.console,
				"data-dsh-sc": "panel",
				"data-dsh-sc-phase": view.phase,
				"data-dsh-sc-session": sessionId,
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h2", {
						className: service_console_module_css_default.title,
						children: tr("panel.title")
					}),
					toast ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Toast, {
						text: toast.text,
						tone: toast.tone,
						onDone: () => setToast(null)
					}, toast.seq) : null,
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: service_console_module_css_default.head,
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.SegmentedControl, {
							className: service_console_module_css_default.scope,
							id: idBase + "-scope",
							label: tr("scope.filter"),
							value: scope,
							options: SCOPE_VALUES.map((s) => ({
								value: s,
								label: tr(SCOPE_KEY[s])
							})),
							onChange: changeScope
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Tooltip, {
							label: tr("action.refresh"),
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								className: service_console_module_css_default.iconBtn,
								onClick: scan,
								"aria-label": tr("action.refresh"),
								children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(RefreshIcon, { busy: scanning })
							})
						})]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: service_console_module_css_default.searchRow,
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Input, {
							className: service_console_module_css_default.filter,
							icon: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(SearchIcon, {}),
							type: "text",
							value: query,
							"aria-label": tr("search.ph"),
							placeholder: tr("search.ph"),
							onChange: (e) => changeQuery(e.target.value),
							onKeyDown: (e) => {
								if (e.key === "Escape" && query !== "") {
									e.preventDefault();
									clearQuery();
								}
							}
						}), query !== "" ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
							type: "button",
							className: service_console_module_css_default.filterClear,
							onClick: clearQuery,
							title: tr("empty.clear"),
							"aria-label": tr("empty.clear"),
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("svg", {
								viewBox: "0 0 16 16",
								width: "12",
								height: "12",
								"aria-hidden": "true",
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
						className: service_console_module_css_default.statusLine,
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.StateDot, {
								state: failed ? "error" : scanning ? "ongoing" : (view.data?.count ?? 0) > 0 ? "done" : "idle",
								size: 7
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: service_console_module_css_default.statusText,
								children: scanning ? tr("status.scanning") : failed ? tr("status.error") : view.at === null ? tr("panel.subtitle") : tr("status.scannedAt", { time: view.at })
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { className: service_console_module_css_default.statusSpacer }),
							view.data === null ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: service_console_module_css_default.statusCount,
								children: tr("status.done", { n: shown })
							})
						]
					}),
					scanning ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: service_console_module_css_default.progress,
						"aria-hidden": "true"
					}) : null,
					failed ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: service_console_module_css_default.errorBox,
						role: failureStreak <= 1 ? "alert" : void 0,
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: service_console_module_css_default.errorIcon,
								"aria-hidden": "true",
								children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(WarningIcon, {})
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: service_console_module_css_default.errorBody,
								children: [
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
										className: service_console_module_css_default.errorTitle,
										children: tr("status.error")
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
										className: service_console_module_css_default.errorDetail,
										children: view.phase === "timeout" ? tr("err.SCAN_TIMEOUT") : view.err
									}),
									errorHint === "" ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
										className: service_console_module_css_default.errorHint,
										children: errorHint
									}),
									view.data === null ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
										className: service_console_module_css_default.errorHint,
										children: tr("status.staleHint")
									})
								]
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
								variant: "outline",
								size: "sm",
								onClick: scan,
								children: tr("action.retry")
							})
						]
					}) : null,
					scope === "machine" ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: service_console_module_css_default.notice,
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: service_console_module_css_default.noticeIcon,
							"aria-hidden": "true",
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(WarningIcon, {})
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: tr("scope.machineWarn") })]
					}) : null,
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						id: panelId,
						"data-dsh-sc": "scroll",
						tabIndex: -1,
						role: "tabpanel",
						"aria-labelledby": idBase + "-scope-" + scope,
						className: service_console_module_css_default.scroll,
						"aria-busy": scanning,
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								role: "status",
								"aria-live": "polite",
								className: service_console_module_css_default.srOnly,
								children: scanning ? tr("status.scanning") : tr("status.done", { n: shown })
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								role: "status",
								"aria-live": "polite",
								className: service_console_module_css_default.srOnly,
								children: loadAnnounce
							}),
							(view.data?.partialWarnings ?? []).map((w, i) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								className: service_console_module_css_default.noteWarn,
								role: "status",
								children: w
							}, `w${i}`)),
							groups.length === 0 ? view.data === null ? null : searching ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: service_console_module_css_default.empty,
								"data-dsh-sc": "empty-filter",
								children: [
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
										className: service_console_module_css_default.emptyTitle,
										children: tr("empty.filter")
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
										className: service_console_module_css_default.emptyHint,
										children: query
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
										variant: "outline",
										size: "sm",
										onClick: clearQuery,
										children: tr("empty.clear")
									})
								]
							}) : view.data.services.length > 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: service_console_module_css_default.empty,
								"data-dsh-sc": "empty-scope",
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
									className: service_console_module_css_default.emptyTitle,
									children: tr("empty.scope")
								}), scope === "machine" ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
									variant: "outline",
									size: "sm",
									onClick: () => changeScope("machine"),
									children: tr("scope.machine")
								})]
							}) : /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: service_console_module_css_default.empty,
								"data-dsh-sc": "empty",
								children: [
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: service_console_module_css_default.emptyGlyph,
										"aria-hidden": "true",
										children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(EmptyGlyph, {})
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
										className: service_console_module_css_default.emptyTitle,
										children: tr("svc.noSvc")
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
										className: service_console_module_css_default.emptyHint,
										children: tr("empty.hint")
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
										variant: "outline",
										size: "sm",
										onClick: scan,
										children: tr("action.refresh")
									})
								]
							}) : pagedGroups.map((group) => {
								const open = isOpen(group.level);
								const bodyId = `${idBase}-group-${group.level}`;
								return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("section", {
									className: service_console_module_css_default.group,
									"data-dsh-sc-group": group.level,
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
										type: "button",
										className: service_console_module_css_default.groupHead,
										"aria-expanded": open,
										"aria-controls": bodyId,
										onClick: () => toggleGroup(group.level),
										children: [
											/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
												className: service_console_module_css_default.groupDot,
												style: { background: OWNERSHIP_COLOR[group.level] },
												"aria-hidden": "true"
											}),
											/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
												className: service_console_module_css_default.groupLabel,
												children: tr(OWNERSHIP_KEY[group.level])
											}),
											/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
												className: service_console_module_css_default.groupCount,
												children: group.total
											}),
											/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
												className: service_console_module_css_default.groupRule,
												"aria-hidden": "true"
											}),
											/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Chevron$1, { open })
										]
									}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
										id: bodyId,
										className: service_console_module_css_default.groupBody,
										hidden: !open,
										children: [group.rows.map((svc) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ServiceRow, {
											t: tr,
											idBase,
											svc,
											level: group.level,
											expanded: expanded === svc.id,
											confirming: confirming?.id === svc.id ? confirming : null,
											pending,
											result: opResult?.id === svc.id ? opResult : null,
											onToggleDetail: () => setExpanded(expanded === svc.id ? null : svc.id),
											onAction: (action) => runAction(svc, action),
											onConfirm: (action) => confirmAction(svc, action),
											onCancel: () => setConfirming(null),
											scrollId: panelId
										}, svc.id)), group.hidden > 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
											type: "button",
											className: service_console_module_css_default.groupMore,
											"data-dsh-sc": "group-more",
											"aria-label": tr("card.more", { n: group.hidden }) + " — " + tr(OWNERSHIP_KEY[group.level]),
											onClick: () => {
												const source = groups.find((g) => g.level === group.level);
												const nextLimit = nextGroupLimit(groupLimits[group.level]);
												const fullyLoaded = nextLimit >= group.total;
												setGroupLimits((prev) => ({
													...prev,
													[group.level]: nextGroupLimit(prev[group.level])
												}));
												setLoadAnnounce(tr("status.shown", {
													shown: String(Math.min(nextLimit, group.total)),
													total: String(group.total)
												}));
												if (fullyLoaded) {
													const firstNew = source?.rows[group.rows.length];
													if (firstNew !== void 0) requestAnimationFrame(() => {
														document.getElementById(`${idBase}-detail-btn-${firstNew.id}`)?.focus();
													});
												}
											},
											children: tr("card.more", { n: group.hidden })
										}) : null]
									})]
								}, group.level);
							})
						]
					})
				]
			});
		}
		function ServiceRow({ t, idBase, svc, level, expanded, confirming, pending, result, onToggleDetail, onAction, onConfirm, onCancel, scrollId }) {
			const ports = uniquePorts(svc);
			const url = primaryUrl(svc);
			const controllable = !svc.protected;
			const protectionUnknown = svc.protectionUnknown === true;
			const protectionLabel = protectionUnknown ? t("own.unverified") : t("own.protected");
			const subtitle = serviceSubtitle(svc);
			const command = svc.commandSummary ?? "";
			const copy = (0, _deepseek_ai_dsh_client_ui_primitives.useClipboardCopy)(command);
			const detailId = `${idBase}-detail-${svc.id}`;
			const visiblePorts = ports.slice(0, 3);
			const hiddenPorts = ports.slice(3);
			const endpoints = listeningEndpoints(svc);
			const listeners = Array.isArray(svc.listeners) ? svc.listeners : [];
			const evidence = Array.isArray(svc.ownershipEvidence) ? svc.ownershipEvidence : [];
			const stopRef = react.useRef(null);
			const restartRef = react.useRef(null);
			const confirmRef = react.useRef(null);
			const lastActionRef = react.useRef(null);
			const prevConfirming = react.useRef(null);
			const confirmText = confirming === null ? "" : t("confirm.txt", {
				name: svc.name,
				pid: String(svc.pid),
				action: confirming.action === "stop" ? t("action.stop") : t("action.restart")
			});
			const confirmCmd = command === "" ? "" : t("confirm.cmd", { command });
			const confirmAnnounce = [confirmText, confirmCmd].filter((part) => part !== "").join(" ");
			react.useEffect(() => {
				const previous = prevConfirming.current;
				prevConfirming.current = confirming;
				if (confirming !== null) {
					requestAnimationFrame(() => confirmRef.current?.focus());
					return;
				}
				if (previous !== null && !pending) requestAnimationFrame(() => {
					const button = lastActionRef.current === "restart" ? restartRef.current : stopRef.current;
					if (button !== null) {
						button.focus();
						return;
					}
					document.getElementById(scrollId)?.focus();
				});
			}, [
				confirming,
				pending,
				scrollId
			]);
			const startAction = (action) => {
				lastActionRef.current = action;
				onAction(action);
			};
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: service_console_module_css_default.svc,
				"data-dsh-sc": "row",
				"data-dsh-sc-ownership": level,
				"data-dsh-sc-ports": ports.join(", "),
				"data-dsh-sc-protected": svc.protected ? "" : void 0,
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: service_console_module_css_default.svcTop,
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: service_console_module_css_default.svcDot,
								style: { background: OWNERSHIP_COLOR[level] },
								"aria-hidden": "true"
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: service_console_module_css_default.svcName,
								title: svc.name,
								children: svc.name
							}),
							svc.protected ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: service_console_module_css_default.svcLock,
								title: protectionLabel,
								role: "img",
								"aria-label": protectionLabel,
								children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(LockIcon, {})
							}) : null,
							protectionUnknown ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: service_console_module_css_default.svcBlocked,
								"data-dsh-sc": "protection-unknown",
								children: protectionLabel
							}) : null,
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
								className: service_console_module_css_default.svcPorts,
								children: [visiblePorts.map((port) => {
									const listener = listeners.find((l) => l.port === port && typeof l.url === "string" && l.url !== "");
									return listener !== void 0 && listener.url ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Tooltip, {
										label: t("action.open") + " localhost:" + String(port),
										children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("a", {
											className: service_console_module_css_default.port,
											href: listener.url,
											target: "_blank",
											rel: "noreferrer",
											"aria-label": t("action.open") + " localhost:" + String(port),
											children: [port, /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
												className: service_console_module_css_default.portArrow,
												"aria-hidden": "true",
												children: "↗"
											})]
										})
									}, port) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: service_console_module_css_default.portStatic,
										children: port
									}, port);
								}), hiddenPorts.length > 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Tooltip, {
									label: hiddenPorts.join(" · "),
									children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
										className: service_console_module_css_default.portStatic,
										role: "img",
										"aria-label": hiddenPorts.join(", "),
										children: ["+", hiddenPorts.length]
									})
								}) : null]
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
								className: service_console_module_css_default.svcActions,
								children: [
									url === null ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Tooltip, {
										label: t("action.open"),
										children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("a", {
											className: service_console_module_css_default.act,
											href: url,
											target: "_blank",
											rel: "noreferrer",
											"aria-label": t("action.open") + " " + svc.name,
											children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(Glyph, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
												d: "M9 3.5h3.5V7M12.5 3.5 7 9",
												stroke: "currentColor",
												strokeWidth: "1.4",
												strokeLinecap: "round",
												strokeLinejoin: "round"
											}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
												d: "M11.5 9.5v2a1.5 1.5 0 0 1-1.5 1.5H4.5A1.5 1.5 0 0 1 3 11.5V6a1.5 1.5 0 0 1 1.5-1.5h2",
												stroke: "currentColor",
												strokeWidth: "1.3",
												strokeLinecap: "round"
											})] })
										})
									}),
									controllable ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Tooltip, {
										label: t("action.stop"),
										children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
											type: "button",
											className: service_console_module_css_default.act + " " + service_console_module_css_default.actDanger,
											ref: stopRef,
											"aria-disabled": pending ? true : void 0,
											"aria-label": t("action.stop") + " " + svc.name,
											onClick: () => {
												if (!pending) startAction("stop");
											},
											children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Glyph, { children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("rect", {
												x: "4.5",
												y: "4.5",
												width: "7",
												height: "7",
												rx: "1.6",
												stroke: "currentColor",
												strokeWidth: "1.4"
											}) })
										})
									}) : null,
									controllable && svc.restartable ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Tooltip, {
										label: t("action.restart"),
										children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
											type: "button",
											className: service_console_module_css_default.act,
											ref: restartRef,
											"aria-disabled": pending ? true : void 0,
											"aria-label": t("action.restart") + " " + svc.name,
											onClick: () => {
												if (!pending) startAction("restart");
											},
											children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(Glyph, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
												d: "M12.6 6.4A4.8 4.8 0 1 0 13 8.6",
												stroke: "currentColor",
												strokeWidth: "1.4",
												strokeLinecap: "round"
											}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
												d: "M12.9 3.1v3.5H9.4",
												stroke: "currentColor",
												strokeWidth: "1.4",
												strokeLinecap: "round",
												strokeLinejoin: "round"
											})] })
										})
									}) : null,
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Tooltip, {
										label: t("action.detail"),
										children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
											type: "button",
											className: service_console_module_css_default.act,
											id: `${idBase}-detail-btn-${svc.id}`,
											"aria-expanded": expanded,
											"aria-controls": detailId,
											"aria-label": t("action.detail") + " " + svc.name,
											onClick: onToggleDetail,
											children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Chevron$1, { open: expanded })
										})
									})
								]
							})
						]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: service_console_module_css_default.svcMeta,
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
								className: service_console_module_css_default.pid,
								children: ["pid ", svc.pid]
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: service_console_module_css_default.metaSep,
								"aria-hidden": "true",
								children: "·"
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: service_console_module_css_default.svcPath,
								title: svc.cwd ?? subtitle,
								children: subtitle
							})
						]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						role: "status",
						"aria-live": "polite",
						className: service_console_module_css_default.srOnly,
						children: confirmAnnounce
					}),
					confirming === null ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: service_console_module_css_default.confirm,
						role: "group",
						"aria-label": confirmAnnounce,
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: service_console_module_css_default.confirmIcon,
								"aria-hidden": "true",
								children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(WarningIcon, {})
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
								className: service_console_module_css_default.confirmBody,
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: service_console_module_css_default.confirmTxt,
									children: confirmText
								}), confirmCmd === "" ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: service_console_module_css_default.confirmCmd,
									"data-dsh-sc": "confirm-command",
									children: confirmCmd
								})]
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
								className: service_console_module_css_default.confirmActions,
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
									variant: "primary",
									size: "sm",
									ref: confirmRef,
									"aria-disabled": pending ? true : void 0,
									onClick: () => {
										if (!pending) onConfirm(confirming.action);
									},
									children: pending ? t("action.pending") : t("action.confirm")
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
									variant: "outline",
									size: "sm",
									onClick: () => {
										if (!pending) onCancel();
									},
									children: t("action.cancel")
								})]
							})
						]
					}),
					result === null ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: service_console_module_css_default.result,
						"data-ok": result.ok ? "" : void 0,
						role: result.ok ? "status" : "alert",
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: service_console_module_css_default.resultMark,
							"aria-hidden": "true",
							children: result.ok ? "✓" : "✕"
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: result.text })]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: service_console_module_css_default.inspector,
						id: detailId,
						role: "region",
						"aria-label": t("detail.title"),
						hidden: !expanded,
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: service_console_module_css_default.inspectHead,
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: service_console_module_css_default.inspectTitle,
									children: t("detail.title")
								}), command === "" ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
									type: "button",
									className: service_console_module_css_default.copyBtn,
									onClick: copy.onCopy,
									title: t("detail.copyCommand"),
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(CopyIcon, {}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: copy.copied ? t("result.copied") : t("detail.copyCommand") })]
								})]
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("dl", {
								className: service_console_module_css_default.facts,
								children: [
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("dt", { children: t("svc.command") }),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("dd", {
										className: service_console_module_css_default.wrapMono,
										children: command === "" ? "—" : command
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("dt", { children: t("svc.cwd") }),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("dd", {
										className: service_console_module_css_default.wrapMono,
										children: svc.cwd ?? "—"
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("dt", { children: t("detail.process") }),
									/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("dd", {
										className: service_console_module_css_default.mono,
										children: [
											"PID ",
											svc.pid,
											" · PGID ",
											String(svc.processGroupId ?? "—"),
											" · PPID ",
											String(svc.parentPid ?? "—")
										]
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("dt", { children: t("detail.started") }),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("dd", { children: formatStartedAt(svc.startedAt) }),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("dt", { children: t("detail.serviceId") }),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("dd", {
										className: service_console_module_css_default.mono,
										children: svc.id
									})
								]
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: service_console_module_css_default.endpointBlock,
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
									className: service_console_module_css_default.evidenceTitle,
									children: t("svc.ports")
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
									className: service_console_module_css_default.endpointList,
									children: endpoints.length === 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: service_console_module_css_default.evidenceItem,
										children: "—"
									}) : endpoints.map((endpoint) => endpoint.url === null ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: service_console_module_css_default.portStatic,
										children: endpoint.host === "" ? ":" + String(endpoint.port) : endpoint.host + ":" + String(endpoint.port)
									}, endpoint.port) : /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("a", {
										className: service_console_module_css_default.port,
										href: endpoint.url,
										target: "_blank",
										rel: "noreferrer",
										"aria-label": t("action.open") + " localhost:" + String(endpoint.port),
										children: [endpoint.port, /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
											className: service_console_module_css_default.portArrow,
											"aria-hidden": "true",
											children: "↗"
										})]
									}, endpoint.port))
								})]
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: service_console_module_css_default.evidence,
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
									className: service_console_module_css_default.evidenceTitle,
									children: t("detail.evidence")
								}), evidence.length === 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
									className: service_console_module_css_default.evidenceItem,
									children: "—"
								}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("ul", {
									className: service_console_module_css_default.evidenceList,
									children: evidence.map((ev, i) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("li", {
										className: service_console_module_css_default.evidenceItem,
										children: ev
									}, i))
								})]
							})
						]
					})
				]
			});
		}
		// \0dsh-css:/Users/jonathan/workspaceforme/dsh-service-console/src/client/service-list-card.module.css.mjs
		const css = ".lhcxMG_card{border:1px solid var(--dsw-alias-border-l3,#80808026);background:var(--dsw-alias-bg-layer-1,#ffffff08);color:var(--dsw-alias-label-primary,#e8e8e8);--dsh-sc-link:color-mix(in srgb, var(--dsw-alias-state-business-primary,#4176e6) 70%, var(--dsw-alias-label-primary,#e8e8e8));border-radius:12px;margin:6px 0 10px;padding:10px 12px;font:12px/1.45 -apple-system,BlinkMacSystemFont,Segoe UI,PingFang SC,Microsoft YaHei,sans-serif}.lhcxMG_summary{color:var(--dsw-alias-label-secondary,#9a9a9a);font-size:12px}.lhcxMG_spacer{flex:1}.lhcxMG_openConsole{border:1px solid var(--dsw-alias-border-l2,#8080804d);height:24px;color:var(--dsw-alias-label-secondary,#9a9a9a);font:inherit;cursor:pointer;background:0 0;border-radius:6px;flex:none;padding:0 8px;font-size:11px}.lhcxMG_openConsole:hover{color:var(--dsw-alias-label-primary,#e8e8e8);background:var(--dsw-alias-interactive-bg-hover,#8080801f)}.lhcxMG_openConsole:focus-visible,.lhcxMG_action:focus-visible,.lhcxMG_link:focus-visible{outline:2px solid var(--dsw-alias-state-business-primary,#4176e6);outline-offset:1px}.lhcxMG_row{border-top:1px solid var(--dsw-alias-border-l3,#8080801f);padding:6px 0}.lhcxMG_row+.lhcxMG_row{border-top:1px solid var(--dsw-alias-border-l3,#8080801f)}.lhcxMG_rowMain{flex-wrap:wrap;align-items:center;gap:7px;min-width:0;display:flex}.lhcxMG_dot{border-radius:50%;flex:none;width:6px;height:6px;display:inline-block}.lhcxMG_name{word-break:break-word;font-weight:600}.lhcxMG_meta{color:var(--dsw-alias-label-secondary,#9a9a9a);font-variant-numeric:tabular-nums;font-size:11px}.lhcxMG_link{color:var(--dsh-sc-link,#375dad);font-size:11px;text-decoration:none}.lhcxMG_link:hover{text-decoration:underline}.lhcxMG_action{border:1px solid var(--dsw-alias-border-l2,#8080804d);height:24px;color:var(--dsw-alias-label-secondary,#9a9a9a);font:inherit;cursor:pointer;background:0 0;border-radius:6px;flex:none;padding:0 7px;font-size:11px}.lhcxMG_action:hover{color:var(--dsw-alias-label-primary,#e8e8e8);background:var(--dsw-alias-interactive-bg-hover,#8080801f)}.lhcxMG_empty{color:var(--dsw-alias-label-secondary,#9a9a9a);padding:4px 0;font-size:11px}.lhcxMG_more{color:var(--dsw-alias-label-secondary,#9a9a9a);padding-top:4px;font-size:11px}.lhcxMG_text{white-space:pre-wrap;word-break:break-word;color:var(--dsw-alias-label-secondary,#9a9a9a);margin:4px 0 0;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:11px}.lhcxMG_okText{color:var(--dsw-alias-label-secondary,#9a9a9a);border-left:2px solid var(--dsw-alias-state-success-primary,#4ade80);margin-top:4px;padding-left:6px;font-size:11px}.lhcxMG_error{color:var(--dsw-alias-label-secondary,#9a9a9a);border-left:2px solid var(--dsw-alias-state-error-primary,#f87171);margin-top:4px;padding-left:6px;font-size:11px}@media (prefers-reduced-motion:reduce){.lhcxMG_card{transition:none}}.lhcxMG_accessory{align-items:center;gap:8px;display:inline-flex}.lhcxMG_confirmRow{background:var(--dsw-alias-state-warn-tertiary,color-mix(in srgb, var(--dsw-alias-state-warn-primary,#e7b85d) 14%, transparent));border:1px solid color-mix(in srgb, var(--dsw-alias-state-warn-primary,#e7b85d) 15%, transparent);border-radius:8px;flex-wrap:wrap;align-items:center;gap:6px;margin-top:6px;padding:6px 8px;display:flex}.lhcxMG_confirmTxt{min-width:0;color:var(--dsw-alias-label-primary,#1f2328);flex:1;font-size:11px}";
		const tagId = "@jiyr0119/dsh-service-console/service-list-card.module.css";
		if (typeof document !== "undefined") {
			const existing = document.querySelector("style[data-plugin-css=" + JSON.stringify(tagId) + "]");
			if (existing) {
				if (existing.textContent !== css) existing.textContent = css;
			} else {
				const tag = document.createElement("style");
				tag.dataset.plugin = "@jiyr0119/dsh-service-console";
				tag.dataset.pluginCss = tagId;
				tag.textContent = css;
				document.head.appendChild(tag);
			}
		}
		var service_list_card_module_css_default = {
			"row": "lhcxMG_row",
			"empty": "lhcxMG_empty",
			"spacer": "lhcxMG_spacer",
			"summary": "lhcxMG_summary",
			"confirmRow": "lhcxMG_confirmRow",
			"action": "lhcxMG_action",
			"openConsole": "lhcxMG_openConsole",
			"more": "lhcxMG_more",
			"meta": "lhcxMG_meta",
			"text": "lhcxMG_text",
			"error": "lhcxMG_error",
			"rowMain": "lhcxMG_rowMain",
			"link": "lhcxMG_link",
			"dot": "lhcxMG_dot",
			"accessory": "lhcxMG_accessory",
			"name": "lhcxMG_name",
			"card": "lhcxMG_card",
			"confirmTxt": "lhcxMG_confirmTxt",
			"okText": "lhcxMG_okText"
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
				api("services/" + action, {
					serviceId: row.id,
					sessionId: props.sessionId
				}).then((res) => {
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
						children: [protectedCount > 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(_deepseek_ai_dsh_client_ui_primitives.Tag, {
							tone: "outline",
							children: [
								t("own.protected"),
								" ",
								protectedCount
							]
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
												style: { background: color },
												"aria-hidden": "true"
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
											row.protectionUnknown === true ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Tag, {
												tone: "outline",
												children: t("own.unverified")
											}) : null,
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
			const dockToggleRef = react.useRef(null);
			const confirmRef = react.useRef(null);
			const actionRefs = react.useRef(/* @__PURE__ */ new Map());
			const lastActionRef = react.useRef(null);
			const prevConfirming = react.useRef(null);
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
				const cancel = scheduleDockInterval(load, expanded ? DOCK_POLL_EXPANDED_MS : DOCK_POLL_COLLAPSED_MS);
				const onVisible = () => {
					if (document.visibilityState === "visible") load();
				};
				document.addEventListener("visibilitychange", onVisible);
				return () => {
					cancel();
					document.removeEventListener("visibilitychange", onVisible);
				};
			}, [expanded, load]);
			react.useEffect(() => {
				const previous = prevConfirming.current;
				prevConfirming.current = confirming;
				if (confirming !== null) {
					requestAnimationFrame(() => confirmRef.current?.focus());
					return;
				}
				if (previous === null) return;
				requestAnimationFrame(() => {
					const last = lastActionRef.current;
					const button = last === null ? void 0 : actionRefs.current.get(last.id + ":" + last.action);
					if (button !== void 0) {
						button.focus();
						return;
					}
					dockToggleRef.current?.focus();
				});
			}, [confirming]);
			if (rows === null || rows.length === 0) return null;
			const summary = summarizeSessionServices(rows);
			const runAction = (row, action) => {
				if (pendingId !== null) return;
				lastActionRef.current = {
					id: row.id,
					action
				};
				setConfirming({
					id: row.id,
					action
				});
				setNotice(null);
			};
			const confirmAction = (row, action) => {
				if (pendingId !== null) return;
				setPendingId(row.id);
				api("services/" + action, {
					serviceId: row.id,
					sessionId
				}).then((res) => {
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
				}).finally(() => {
					setPendingId(null);
					setConfirming(null);
				});
			};
			const confirmingRow = confirming === null ? null : rows.find((row) => row.id === confirming.id) ?? null;
			const confirmAnnounce = confirming === null || confirmingRow === null ? "" : actionText(t, confirmingRow.name, confirming.action);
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
							ref: dockToggleRef,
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
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: service_console_module_css_default.dockCount,
									"aria-hidden": "true",
									children: summary.count
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: service_console_module_css_default.dockSummary,
									children: summary.ports === "" ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: service_console_module_css_default.dockPorts,
										children: summary.ports
									})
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
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						role: "status",
						"aria-live": "polite",
						className: service_console_module_css_default.srOnly,
						children: confirmAnnounce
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
									row.url === null ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Tooltip, {
										label: t("action.open") + " " + row.name,
										children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("a", {
											className: service_console_module_css_default.port,
											href: row.url,
											target: "_blank",
											rel: "noreferrer noopener",
											"aria-label": t("action.open") + " " + row.name,
											title: row.url,
											children: [row.ports.split(",")[0]?.trim(), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
												className: service_console_module_css_default.portArrow,
												"aria-hidden": "true",
												children: "↗"
											})]
										})
									}),
									row.pid > 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
										className: service_console_module_css_default.dockMeta,
										children: ["pid ", row.pid]
									}) : null,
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
												ref: confirmRef,
												className: service_console_module_css_default.dockBtnPrimary,
												"aria-disabled": isPending ? true : void 0,
												onClick: () => {
													if (!isPending) confirmAction(row, confirming.action);
												},
												children: isPending ? t("action.pending") : t("action.confirm")
											}),
											/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
												type: "button",
												className: service_console_module_css_default.dockBtn,
												onClick: () => {
													if (!isPending) setConfirming(null);
												},
												children: t("action.cancel")
											})
										]
									}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: service_console_module_css_default.dockActions,
										children: row.protected ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
											className: service_console_module_css_default.dockMeta,
											children: row.protectionUnknown === true ? t("own.unverified") : t("own.protected")
										}) : /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
											type: "button",
											className: service_console_module_css_default.dockBtn,
											ref: (node) => {
												if (node === null) actionRefs.current.delete(row.id + ":stop");
												else actionRefs.current.set(row.id + ":stop", node);
											},
											"aria-label": t("action.stop") + " " + row.name,
											"aria-disabled": isPending ? true : void 0,
											onClick: () => runAction(row, "stop"),
											children: isPending ? t("action.pending") : t("action.stop")
										}), row.restartable ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
											type: "button",
											className: service_console_module_css_default.dockBtn,
											ref: (node) => {
												if (node === null) actionRefs.current.delete(row.id + ":restart");
												else actionRefs.current.set(row.id + ":restart", node);
											},
											"aria-label": t("action.restart") + " " + row.name,
											"aria-disabled": isPending ? true : void 0,
											onClick: () => runAction(row, "restart"),
											children: t("action.restart")
										}) : null] })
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
		// src/client/register-slot.ts
		/**
		* dsh-service-console · 客户端 slot 注册的崩溃安全封装（0.16.1）
		*
		* ## 为什么需要它
		*
		* 平台 `ui-slots` 的 `register(options, component)` 在「同 cell + 同 priority」
		* 时**同步 throw**（single：同槽；keyed：同 key；list：同 id）。而
		* `slots.inject(name, cb)` 有两条完全不同的失败路径（ui-renderer `registry.ts`）：
		*
		* 1. **槽已声明**：cb 同步执行，异常同步抛给 `inject` 的调用栈 → 插件自己的
		*    try/catch 能接住。
		* 2. **槽尚未声明**（owner 包晚于本插件 apply，或 owner 在 HMR/重挂载中塌陷）：
		*    cb 推迟到声明事件；此路径里的异常会被平台 `stop()` 后
		*    `queueMicrotask(() => { throw failure })` 重抛 —— **任何插件/入口的
		*    try/catch 都兜不住**，等于 web boot 级崩溃（DSH 0.3.0-rc.3 的行为）。
		*
		* 因此真正的防线不是「apply 外层包一个 catch」，而是：
		* - 每个注册点**逐点**隔离（一个点失败只影响它自己）；
		* - 槽已声明时先做 cell 占用预检，自己已挂 → 幂等跳过，他人占用 → 留 error 跳过；
		* - 注册回调内部再包一层 try/catch，保证异常**永不**冒进 `queueMicrotask`；
		* - 显式 priority：平台内置条目默认 0，本仓注册的都是平台未占用的新 cell
		*   （keyed key = 插件包名 / 工具 wire 名；list id = `dsh-service-console`），
		*   属于追加而非替换，故取 `0`（见 index.tsx 的 `SLOT_PRIORITY` 注释）。
		*
		* ## 生命周期
		*
		* 返回的 disposer 直接交给 `ctx.effect(...)`：inject 控制器属于调用方 fiber，
		* 插件卸载会撤销等待与已生效的贡献；重复 apply 只留一条注册。
		*/
		/** 插件包名：注册项自报身份，也是「重复 apply 时判断是不是自己」的依据。 */
		const PLUGIN_ID = "@jiyr0119/dsh-service-console";
		/** 平台「cell 已被占用」的 4 种错误文案（single/keyed/list/hoc 分支）。 */
		const OCCUPIED_ERROR = /already has a registration|already has an entry/;
		/** 槽未声明时 `register()` 抛出的错误（不应在 inject 回调里出现，但声明塌陷竞态可能）。 */
		const UNDECLARED_ERROR = /is not declared/;
		/** cordis：effect 所属 fiber 已卸载（平台 inject 内部也按静默处理）。 */
		function isInactiveEffect(error) {
			if (typeof error !== "object" || error === null) return false;
			const candidate = error;
			return candidate.code === "INACTIVE_EFFECT" || /inactive context|inactive effect/i.test(String(candidate.message ?? ""));
		}
		function messageOf(error) {
			if (error instanceof Error) return error.message;
			return String(error);
		}
		function describeCell(cell) {
			if (cell.key !== void 0) return `${cell.name}[key=${cell.key}]`;
			if (cell.id !== void 0) return `${cell.name}[id=${cell.id}]`;
			return cell.name;
		}
		/** 读 spec / entries 的防御式包装：平台升级若改了服务面，注册点也不至于把 apply 带崩。 */
		function specOf(slots, name) {
			try {
				return slots.spec(name);
			} catch {
				return;
			}
		}
		function entriesOf(slots, name) {
			try {
				return slots.entries(name);
			} catch {
				return [];
			}
		}
		/** 注册项是否由本插件自己创建（显式 registrant 优先，跨模块副本用组件引用兜底）。 */
		function isSelf(entry, component) {
			return entry.registrant === "@jiyr0119/dsh-service-console" || component !== void 0 && entry.component === component;
		}
		/**
		* 找出与本次注册「同 cell 同 priority」的占位者。
		* 平台全部槽种的 cell 规则：single = 槽本身；keyed = key；list = id；hoc = (id, key)。
		* `kind` 未知（声明塌陷竞态）时按 key/id 形状兜底。
		*/
		function occupantOf(kind, cell, entries, priority) {
			return entries.find((entry) => {
				if ((entry.options.priority ?? 0) !== priority) return false;
				switch (kind) {
					case "single": return true;
					case "keyed": return cell.key !== void 0 && entry.options.key === cell.key;
					case "list": return cell.id !== void 0 && entry.options.id === cell.id;
					case "hoc": return cell.id !== void 0 && entry.options.id === cell.id && (cell.key === void 0 || entry.options.key === cell.key);
					case "chain": return true;
					default:
						if (cell.key !== void 0) return entry.options.key === cell.key;
						if (cell.id !== void 0) return entry.options.id === cell.id;
						return true;
				}
			});
		}
		/**
		* 崩溃安全注册一个 slot 条目：逐点隔离 + 幂等 + 冲突留痕 + 显式 priority。
		*
		* @param ctx - 插件 ctx（只用 `effect`）或等价测试替身。
		* @param registration - 目标 cell、显式 priority、真正的 register 调用。
		* @returns disposer：交给 `ctx.effect` 管理（这里已代为建立；返回便于测试/手动回收）。
		*/
		function registerSlot(ctx, registration) {
			const { label, cell, priority, register, component } = registration;
			const prefix = `[dsh-service-console] slot ${describeCell(cell)} (${label})`;
			const noop = () => {};
			const mount = () => {
				const slots = ctx.slots;
				if (slots === void 0) {
					console.error(`${prefix}: slots service unavailable — registration skipped`);
					return noop;
				}
				/** 「已占用 / 未声明 / 其他」三类失败的统一处置：绝不把异常抛回 inject 声明栈。 */
				const handleFailure = (error) => {
					if (isInactiveEffect(error)) return;
					const message = messageOf(error);
					if (OCCUPIED_ERROR.test(message)) {
						const kind = specOf(slots, cell.name)?.kind;
						const occupant = occupantOf(kind, cell, entriesOf(slots, cell.name), priority);
						if (occupant !== void 0 && isSelf(occupant, component)) console.warn(`${prefix}: already mounted by this plugin — duplicate apply skipped`);
						else console.error(`${prefix}: cell is occupied by ${occupant?.registrant ?? "another plugin"} at priority ${priority} — registration skipped (use a fresh key/id, or an explicit shadow priority)`);
						return;
					}
					if (UNDECLARED_ERROR.test(message)) {
						console.warn(`${prefix}: slot declaration is not live (owner entry unmounted) — waiting for the next declaration`);
						return;
					}
					console.error(`${prefix}: registration failed — ${message}`, error);
				};
				const spec = specOf(slots, cell.name);
				if (spec !== void 0) {
					const occupant = occupantOf(spec.kind, cell, entriesOf(slots, cell.name), priority);
					if (occupant !== void 0) {
						if (isSelf(occupant, component)) console.warn(`${prefix}: already mounted by this plugin — duplicate apply skipped`);
						else console.error(`${prefix}: cell is occupied by ${occupant.registrant ?? "another plugin"} at priority ${priority} — registration skipped (use a fresh key/id, or an explicit shadow priority)`);
						return noop;
					}
				}
				try {
					const controller = slots.inject(cell.name, () => {
						try {
							return register();
						} catch (error) {
							handleFailure(error);
							return noop;
						}
					});
					return typeof controller === "function" ? controller : noop;
				} catch (error) {
					handleFailure(error);
					return noop;
				}
			};
			try {
				const dispose = ctx.effect(mount);
				return typeof dispose === "function" ? dispose : noop;
			} catch (error) {
				if (!isInactiveEffect(error)) console.error(`${prefix}: effect setup failed — registration skipped`, error);
				return noop;
			}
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
			"status.shown": "已显示 {shown} / {total} 项服务",
			"status.scannedAt": "扫描于 {time}",
			"status.lastScan": "最近扫描",
			"status.error": "扫描失败",
			"status.staleHint": "上次刷新失败，显示的是上一份结果",
			"status.loading": "加载中…",
			"shortcut.noSession": "请先打开一个会话再使用服务控制台",
			"status.rpcError": "本地接口无响应",
			"svc.noSvc": "未发现服务",
			"empty.hint": "启动一个本地服务后，它会自动出现在这里",
			"empty.filter": "没有匹配的服务",
			"empty.scope": "此范围内没有服务，可切换范围查看其他服务",
			"empty.clear": "清空搜索",
			"card.summary": "{count}/{total} 项服务",
			"card.more": "加载更多（还剩 {n} 项）",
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
			"action.refresh": "重新扫描",
			"action.retry": "重试",
			"confirm.stop": "确认停止?",
			"confirm.restart": "确认重启?",
			"confirm.txt": "确认对 {name} (pid {pid}) 执行 {action}?",
			"confirm.cmd": "命令：{command}",
			"result.stopped": "已停止",
			"result.restarted": "已重启",
			"result.error": "操作失败",
			"result.copied": "已复制",
			"own.conversation": "本次对话",
			"own.workspace": "工作区",
			"own.other": "本机其他",
			"own.unknown": "未知",
			"own.protected": "受保护",
			"own.unverified": "无法判定，禁止操作",
			"scope.filter": "服务范围",
			"scope.conversation": "本次对话",
			"scope.workspace": "当前工作区",
			"scope.machine": "本机",
			"scope.machineWarn": "本机范围可能影响其他项目的服务",
			"detail.title": "详情",
			"detail.serviceRecord": "服务记录",
			"detail.serviceId": "服务 ID",
			"detail.process": "进程",
			"detail.parent": "父进程",
			"detail.started": "启动于",
			"detail.evidence": "归属证据",
			"detail.copyCommand": "复制命令",
			"err.PERMISSION_DENIED": "没有权限读取或控制该服务",
			"err.TARGET_GONE": "该服务已结束",
			"err.PID_REUSED": "进程身份已变化，已取消操作",
			"err.UNKNOWN_OWNERSHIP": "无法确认来源，不允许控制",
			"err.PROTECTED_PROCESS": "受保护进程，不能操作",
			"err.PROTECTION_UNKNOWN": "无法判定该进程的保护状态，已禁止操作",
			"err.GRACEFUL_TIMEOUT": "未在等待时间内退出",
			"err.RESTART_UNSAFE": "缺少安全启动信息，不能重启",
			"err.RESTART_MISMATCH": "运行中的命令与本次对话的启动记录不一致，不能安全重启",
			"err.START_FAILED": "启动命令未能执行",
			"err.PROTECTED_GROUP": "进程组内含受保护进程，已拒绝整组操作",
			"err.NOT_OWNER": "目标进程不属于当前用户，不能操作",
			"err.TARGET_UNVERIFIED": "无法复核进程身份，已取消操作",
			"err.RATE_LIMITED": "操作过于频繁，请稍后再试",
			"err.PORT_CONFLICT": "端口仍被占用",
			"err.START_TIMEOUT": "未在预期时间开始监听",
			"err.FORBIDDEN_REMOTE": "非本机来源：只读（防止远程停本机进程）",
			"err.SCAN_FAILED": "扫描失败：无法读取本机监听端口",
			"err.BAD_REQUEST": "请求参数不合法",
			"err.INTERNAL": "内部错误",
			"err.SCAN_TIMEOUT": "扫描超时：系统命令未在时限内返回",
			"err.help.SCAN_TIMEOUT": "重试；持续超时说明系统负载高或 lsof 卡住，可在设置中调大扫描预算",
			"err.help.SCAN_FAILED": "在终端手动运行 lsof -nP -iTCP -sTCP:LISTEN -Fpcn 查看具体报错",
			"err.help.PERMISSION_DENIED": "lsof 被拒绝（受限环境、SIP、容器）；请用有权限的用户运行 DSH，或只读查看",
			"tab.services": "服务",
			"tab.settings": "设置",
			"settings.title": "面板设置",
			"settings.general": "通用",
			"settings.advanced": "高级",
			"settings.refreshInterval": "自动刷新间隔",
			"settings.refresh.desc": "面板打开时定期自动重新扫描",
			"settings.refreshOff": "关闭",
			"settings.refreshN": "{n} 秒",
			"settings.defaultScope": "默认范围",
			"settings.showUnknown": "显示未知服务",
			"settings.showUnknown.desc": "关闭后隐藏归属未知的服务",
			"settings.gracefulTimeout": "优雅超时 (ms)",
			"settings.scanTimeout": "扫描超时预算 (ms)",
			"settings.scanTimeout.desc": "一次扫描的时限（1000–30000 ms）；超时后中止系统命令并提示重试",
			"settings.forceKill": "允许强制终止",
			"settings.forceKill.desc": "优雅超时后发送 SIGKILL",
			"settings.restore": "恢复默认",
			"settings.note": "配置持久保存在 ~/.dsh/plugins/dsh-service-console/config.json。",
			"settings.nav": "服务控制台",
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
			"status.shown": "Showing {shown} / {total} services",
			"status.scannedAt": "Scanned {time}",
			"status.lastScan": "Last scan",
			"status.error": "Scan failed",
			"status.staleHint": "Last refresh failed; showing the previous result",
			"status.loading": "Loading…",
			"shortcut.noSession": "Open a session first",
			"status.rpcError": "Local API did not respond",
			"svc.noSvc": "no services found",
			"empty.hint": "Start a local service and it will appear here",
			"empty.filter": "No matching services",
			"empty.scope": "No services in this scope. Switch scopes to see more",
			"empty.clear": "Clear search",
			"card.summary": "{count}/{total} services",
			"card.more": "Load more ({n} left)",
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
			"action.confirm": "Confirm",
			"action.cancel": "Cancel",
			"action.pending": "Working…",
			"action.refresh": "Rescan",
			"action.retry": "Retry",
			"confirm.stop": "Confirm stop?",
			"confirm.restart": "Confirm restart?",
			"confirm.txt": "Run {action} on {name} (pid {pid})?",
			"confirm.cmd": "Command: {command}",
			"result.stopped": "Stopped",
			"result.restarted": "Restarted",
			"result.error": "Action failed",
			"result.copied": "Copied",
			"own.conversation": "This chat",
			"own.workspace": "Workspace",
			"own.other": "Other local",
			"own.unknown": "Unknown",
			"own.protected": "Protected",
			"own.unverified": "Unknown — actions disabled",
			"scope.filter": "Service scope",
			"scope.conversation": "This chat",
			"scope.workspace": "Workspace",
			"scope.machine": "This machine",
			"scope.machineWarn": "Machine scope may affect services of other projects",
			"detail.title": "Detail",
			"detail.serviceRecord": "Service record",
			"detail.serviceId": "Service ID",
			"detail.process": "Process",
			"detail.parent": "Parent process",
			"detail.started": "Started",
			"detail.evidence": "Ownership evidence",
			"detail.copyCommand": "Copy command",
			"err.PERMISSION_DENIED": "No permission",
			"err.TARGET_GONE": "Service gone",
			"err.PID_REUSED": "PID reused",
			"err.UNKNOWN_OWNERSHIP": "Unknown ownership",
			"err.PROTECTED_PROCESS": "Protected process",
			"err.PROTECTION_UNKNOWN": "Protection status unknown — actions disabled",
			"err.GRACEFUL_TIMEOUT": "Graceful timeout",
			"err.RESTART_UNSAFE": "Cannot restart safely",
			"err.RESTART_MISMATCH": "Running command does not match this chat’s launch record — restart refused",
			"err.START_FAILED": "The launch command could not be executed",
			"err.PROTECTED_GROUP": "Process group contains a protected process — group action refused",
			"err.NOT_OWNER": "Target belongs to another user — action refused",
			"err.TARGET_UNVERIFIED": "Could not re-verify process identity — action cancelled",
			"err.RATE_LIMITED": "Too many requests — try again shortly",
			"err.PORT_CONFLICT": "Port conflict",
			"err.START_TIMEOUT": "Start timeout",
			"err.FORBIDDEN_REMOTE": "Not a local caller — read-only",
			"err.SCAN_FAILED": "Scan failed: cannot read local listeners",
			"err.BAD_REQUEST": "Invalid request",
			"err.INTERNAL": "Internal error",
			"err.SCAN_TIMEOUT": "Scan timed out",
			"err.help.SCAN_TIMEOUT": "Retry. If it persists, the system is loaded or lsof is stuck; raise the scan budget in settings.",
			"err.help.SCAN_FAILED": "Run lsof -nP -iTCP -sTCP:LISTEN -Fpcn in a terminal to see the real error.",
			"err.help.PERMISSION_DENIED": "lsof was denied (restricted environment, SIP, container). Run DSH as a user with permission, or view read-only.",
			"tab.services": "Services",
			"tab.settings": "Settings",
			"settings.title": "Panel settings",
			"settings.general": "General",
			"settings.advanced": "Advanced",
			"settings.refreshInterval": "Auto-refresh interval",
			"settings.refresh.desc": "Re-scan automatically while the panel is open",
			"settings.refreshOff": "Off",
			"settings.refreshN": "{n}s",
			"settings.defaultScope": "Default scope",
			"settings.showUnknown": "Show unknown services",
			"settings.showUnknown.desc": "Hide services with unknown ownership when off",
			"settings.gracefulTimeout": "Graceful timeout (ms)",
			"settings.scanTimeout": "Scan timeout budget (ms)",
			"settings.scanTimeout.desc": "Time limit for one scan (1000–30000 ms); system commands are aborted on timeout",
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
			"status.shown": "{shown} / {total} 件を表示中",
			"status.scannedAt": "{time} にスキャン",
			"status.lastScan": "最終スキャン",
			"status.error": "スキャンに失敗しました",
			"status.staleHint": "前回の更新に失敗しました。以前の結果を表示しています",
			"status.loading": "読み込み中…",
			"shortcut.noSession": "先にセッションを開いてください",
			"status.rpcError": "ローカル API が応答しません",
			"svc.noSvc": "サービスが見つかりません",
			"empty.hint": "ローカルサービスを起動すると、ここに自動で表示されます",
			"empty.filter": "一致するサービスはありません",
			"empty.scope": "この範囲にサービスはありません。範囲を切り替えてください",
			"empty.clear": "検索をクリア",
			"card.summary": "{count}/{total} 件のサービス",
			"card.more": "さらに読み込む（残り {n} 件）",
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
			"action.refresh": "再スキャン",
			"action.retry": "再試行",
			"confirm.stop": "停止しますか？",
			"confirm.restart": "再起動しますか？",
			"confirm.txt": "{name} (pid {pid}) に対して{action}を実行しますか？",
			"confirm.cmd": "コマンド：{command}",
			"result.stopped": "停止しました",
			"result.restarted": "再起動しました",
			"result.error": "操作に失敗しました",
			"result.copied": "コピーしました",
			"own.conversation": "このチャット",
			"own.workspace": "ワークスペース",
			"own.other": "ローカルその他",
			"own.unknown": "不明",
			"own.protected": "保護済み",
			"own.unverified": "判定不能・操作禁止",
			"scope.filter": "サービスの範囲",
			"scope.conversation": "このチャット",
			"scope.workspace": "現在のワークスペース",
			"scope.machine": "このマシン",
			"scope.machineWarn": "マシン範囲では他のプロジェクトのサービスに影響する可能性があります",
			"detail.title": "詳細",
			"detail.serviceRecord": "サービス記録",
			"detail.serviceId": "サービス ID",
			"detail.process": "プロセス",
			"detail.parent": "親プロセス",
			"detail.started": "開始",
			"detail.evidence": "帰属の根拠",
			"detail.copyCommand": "コマンドをコピー",
			"err.PERMISSION_DENIED": "このサービスを読み取る権限がありません",
			"err.TARGET_GONE": "サービスは既に終了しています",
			"err.PID_REUSED": "プロセスが入れ替わったため操作を中止しました",
			"err.UNKNOWN_OWNERSHIP": "由来を確認できないため操作できません",
			"err.PROTECTED_PROCESS": "保護されたプロセスのため操作できません",
			"err.PROTECTION_UNKNOWN": "保護状態を判定できないため操作できません",
			"err.GRACEFUL_TIMEOUT": "待機時間内に終了しませんでした",
			"err.RESTART_UNSAFE": "安全な起動情報がないため再起動できません",
			"err.RESTART_MISMATCH": "実行中のコマンドがこの会話の起動記録と一致しないため、再起動を拒否しました",
			"err.START_FAILED": "起動コマンドを実行できませんでした",
			"err.PROTECTED_GROUP": "プロセスグループに保護されたプロセスが含まれるため、グループ操作を拒否しました",
			"err.NOT_OWNER": "対象プロセスは別ユーザーの所有のため操作できません",
			"err.TARGET_UNVERIFIED": "プロセスを再検証できないため操作を中止しました",
			"err.RATE_LIMITED": "リクエストが多すぎます。しばらくしてから再試行してください",
			"err.PORT_CONFLICT": "ポートがまだ使用中です",
			"err.START_TIMEOUT": "想定時間内に待ち受けを開始しませんでした",
			"err.FORBIDDEN_REMOTE": "ローカル以外からの操作は読み取り専用です",
			"err.SCAN_FAILED": "スキャンに失敗しました：待ち受けポートを取得できません",
			"err.BAD_REQUEST": "リクエストが不正です",
			"err.INTERNAL": "内部エラー",
			"err.SCAN_TIMEOUT": "スキャンがタイムアウトしました",
			"err.help.SCAN_TIMEOUT": "再試行してください。続く場合はシステム負荷か lsof の停止が考えられます。設定でスキャン予算を増やせます。",
			"err.help.SCAN_FAILED": "ターミナルで lsof -nP -iTCP -sTCP:LISTEN -Fpcn を実行し、実際のエラーを確認してください。",
			"err.help.PERMISSION_DENIED": "lsof が拒否されました（制限環境・SIP・コンテナ）。権限のあるユーザーで DSH を実行するか、読み取り専用で表示してください。",
			"tab.services": "サービス",
			"tab.settings": "設定",
			"settings.title": "パネル設定",
			"settings.general": "一般",
			"settings.advanced": "詳細設定",
			"settings.refreshInterval": "自動更新の間隔",
			"settings.refresh.desc": "パネルを開いている間、定期的に再スキャンします",
			"settings.refreshOff": "オフ",
			"settings.refreshN": "{n} 秒",
			"settings.defaultScope": "既定の範囲",
			"settings.showUnknown": "不明なサービスを表示",
			"settings.showUnknown.desc": "オフにすると帰属不明のサービスを隠します",
			"settings.gracefulTimeout": "猶予タイムアウト (ms)",
			"settings.scanTimeout": "スキャンタイムアウト (ms)",
			"settings.scanTimeout.desc": "1 回のスキャンの制限時間（1000〜30000 ms）。超えるとシステムコマンドを中止します",
			"settings.forceKill": "強制終了を許可",
			"settings.forceKill.desc": "猶予タイムアウト後に SIGKILL を送信します",
			"settings.restore": "既定に戻す",
			"settings.note": "設定は ~/.dsh/plugins/dsh-service-console/config.json に保存され、再起動後も保持されます。",
			"settings.nav": "サービスコンソール",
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
			"status.shown": "Mostrando {shown} / {total} servicios",
			"status.scannedAt": "Escaneado a las {time}",
			"status.lastScan": "Última exploración",
			"status.error": "La exploración falló",
			"status.staleHint": "La última actualización falló; se muestra el resultado anterior",
			"status.loading": "Cargando…",
			"shortcut.noSession": "Abre una sesión primero",
			"status.rpcError": "La API local no responde",
			"svc.noSvc": "no se encontraron servicios",
			"empty.hint": "Inicia un servicio local y aparecerá aquí",
			"empty.filter": "No hay servicios coincidentes",
			"empty.scope": "No hay servicios en este ámbito. Cambia de ámbito para ver más",
			"empty.clear": "Borrar búsqueda",
			"card.summary": "{count}/{total} servicios",
			"card.more": "Cargar más (quedan {n})",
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
			"svc.cwd": "Directorio de trabajo",
			"action.stop": "Detener",
			"action.refresh": "Volver a escanear",
			"action.retry": "Reintentar",
			"action.restart": "Reiniciar",
			"action.detail": "Detalle",
			"action.open": "Abrir",
			"action.confirm": "Aceptar",
			"action.cancel": "Cancelar",
			"action.pending": "Procesando…",
			"confirm.stop": "¿Confirmar detención?",
			"confirm.restart": "¿Confirmar reinicio?",
			"confirm.txt": "¿{action} {name} (pid {pid})?",
			"confirm.cmd": "Comando: {command}",
			"result.stopped": "Detenido",
			"result.restarted": "Reiniciado",
			"result.error": "La acción falló",
			"result.copied": "Copiado",
			"own.conversation": "Este chat",
			"own.workspace": "Espacio de trabajo",
			"own.other": "Otro local",
			"own.unknown": "Desconocido",
			"own.protected": "Protegido",
			"own.unverified": "Sin determinar: acciones bloqueadas",
			"scope.filter": "Ámbito de servicios",
			"scope.conversation": "Este chat",
			"scope.workspace": "Espacio de trabajo actual",
			"scope.machine": "Esta máquina",
			"scope.machineWarn": "El ámbito de máquina puede afectar a servicios de otros proyectos",
			"detail.title": "Detalle",
			"detail.serviceRecord": "Registro del servicio",
			"detail.serviceId": "ID del servicio",
			"detail.process": "Proceso",
			"detail.parent": "Proceso padre",
			"detail.started": "Iniciado",
			"detail.evidence": "Evidencia de atribución",
			"detail.copyCommand": "Copiar comando",
			"err.PERMISSION_DENIED": "Sin permiso para este servicio",
			"err.TARGET_GONE": "El servicio ya terminó",
			"err.PID_REUSED": "El proceso cambió; operación cancelada",
			"err.UNKNOWN_OWNERSHIP": "Origen no confirmado; no se permite operar",
			"err.PROTECTED_PROCESS": "Proceso protegido; no se puede operar",
			"err.PROTECTION_UNKNOWN": "Estado de protección desconocido: acciones bloqueadas",
			"err.GRACEFUL_TIMEOUT": "No terminó dentro del tiempo de espera",
			"err.RESTART_UNSAFE": "Falta información de arranque segura",
			"err.RESTART_MISMATCH": "El comando en ejecución no coincide con el registro de inicio de este chat: reinicio rechazado",
			"err.START_FAILED": "No se pudo ejecutar el comando de inicio",
			"err.PROTECTED_GROUP": "El grupo de procesos contiene un proceso protegido: operación de grupo rechazada",
			"err.NOT_OWNER": "El proceso destino pertenece a otro usuario: operación rechazada",
			"err.TARGET_UNVERIFIED": "No se pudo reverificar la identidad del proceso: operación cancelada",
			"err.RATE_LIMITED": "Demasiadas solicitudes: inténtalo de nuevo en un momento",
			"err.PORT_CONFLICT": "El puerto sigue ocupado",
			"err.START_TIMEOUT": "No empezó a escuchar a tiempo",
			"err.FORBIDDEN_REMOTE": "Origen no local: solo lectura",
			"err.SCAN_FAILED": "La exploración falló: no se pueden leer los puertos",
			"err.BAD_REQUEST": "Solicitud no válida",
			"err.INTERNAL": "Error interno",
			"err.SCAN_TIMEOUT": "La exploración agotó el tiempo",
			"err.help.SCAN_TIMEOUT": "Reintenta. Si persiste, el sistema está cargado o lsof se bloqueó; aumenta el presupuesto de escaneo en los ajustes.",
			"err.help.SCAN_FAILED": "Ejecuta lsof -nP -iTCP -sTCP:LISTEN -Fpcn en una terminal para ver el error real.",
			"err.help.PERMISSION_DENIED": "Se denegó lsof (entorno restringido, SIP, contenedor). Ejecuta DSH con un usuario con permisos o consulta en solo lectura.",
			"tab.services": "Servicios",
			"tab.settings": "Ajustes",
			"settings.title": "Ajustes del panel",
			"settings.general": "General",
			"settings.advanced": "Avanzado",
			"settings.refreshInterval": "Intervalo de actualización",
			"settings.refresh.desc": "Vuelve a explorar mientras el panel está abierto",
			"settings.refreshOff": "Desactivado",
			"settings.refreshN": "{n} s",
			"settings.defaultScope": "Ámbito por defecto",
			"settings.showUnknown": "Mostrar servicios desconocidos",
			"settings.showUnknown.desc": "Al desactivarlo se ocultan los de origen desconocido",
			"settings.gracefulTimeout": "Tiempo de gracia (ms)",
			"settings.scanTimeout": "Presupuesto de escaneo (ms)",
			"settings.scanTimeout.desc": "Límite de tiempo por escaneo (1000–30000 ms); los comandos del sistema se abortan al superarlo",
			"settings.forceKill": "Permitir terminación forzada",
			"settings.forceKill.desc": "Envía SIGKILL tras el tiempo de gracia",
			"settings.restore": "Restaurar valores",
			"settings.note": "Se guarda en ~/.dsh/plugins/dsh-service-console/config.json y persiste tras reiniciar.",
			"settings.nav": "Consola de servicios",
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
			"status.shown": "Affichage de {shown} / {total} services",
			"status.scannedAt": "Analysé à {time}",
			"status.lastScan": "Dernière analyse",
			"status.error": "Échec de l’analyse",
			"status.staleHint": "Dernière actualisation échouée ; affichage du résultat précédent",
			"status.loading": "Chargement…",
			"shortcut.noSession": "Ouvrez d’abord une conversation",
			"status.rpcError": "L’API locale ne répond pas",
			"svc.noSvc": "aucun service trouvé",
			"empty.hint": "Démarrez un service local et il apparaîtra ici",
			"empty.filter": "Aucun service correspondant",
			"empty.scope": "Aucun service dans cette portée. Changez de portée pour en voir d’autres",
			"empty.clear": "Effacer la recherche",
			"card.summary": "{count}/{total} services",
			"card.more": "Afficher plus ({n} restants)",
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
			"svc.cwd": "Répertoire de travail",
			"action.stop": "Arrêter",
			"action.refresh": "Relancer l’analyse",
			"action.retry": "Réessayer",
			"action.restart": "Redémarrer",
			"action.detail": "Détail",
			"action.open": "Ouvrir",
			"action.confirm": "Confirmer",
			"action.cancel": "Annuler",
			"action.pending": "En cours…",
			"confirm.stop": "Confirmer l’arrêt ?",
			"confirm.restart": "Confirmer le redémarrage ?",
			"confirm.txt": "{action} {name} (pid {pid}) ?",
			"confirm.cmd": "Commande : {command}",
			"result.stopped": "Arrêté",
			"result.restarted": "Redémarré",
			"result.error": "Échec de l’action",
			"result.copied": "Copié",
			"own.conversation": "Cette conversation",
			"own.workspace": "Espace de travail",
			"own.other": "Autre local",
			"own.unknown": "Inconnu",
			"own.protected": "Protégé",
			"own.unverified": "Indéterminé — actions bloquées",
			"scope.filter": "Périmètre des services",
			"scope.conversation": "Cette conversation",
			"scope.workspace": "Espace de travail actuel",
			"scope.machine": "Cette machine",
			"scope.machineWarn": "Le périmètre machine peut affecter des services d’autres projets",
			"detail.title": "Détail",
			"detail.serviceRecord": "Fiche du service",
			"detail.serviceId": "ID du service",
			"detail.process": "Processus",
			"detail.parent": "Processus parent",
			"detail.started": "Démarré",
			"detail.evidence": "Preuves d’attribution",
			"detail.copyCommand": "Copier la commande",
			"err.PERMISSION_DENIED": "Accès refusé à ce service",
			"err.TARGET_GONE": "Le service est terminé",
			"err.PID_REUSED": "Processus remplacé ; opération annulée",
			"err.UNKNOWN_OWNERSHIP": "Origine non confirmée ; action refusée",
			"err.PROTECTED_PROCESS": "Processus protégé ; action refusée",
			"err.PROTECTION_UNKNOWN": "État de protection indéterminé : actions bloquées",
			"err.GRACEFUL_TIMEOUT": "Pas terminé dans le délai",
			"err.RESTART_UNSAFE": "Informations de démarrage sûres manquantes",
			"err.RESTART_MISMATCH": "La commande en cours ne correspond pas au journal de démarrage de ce chat ; redémarrage refusé",
			"err.START_FAILED": "Impossible d’exécuter la commande de démarrage",
			"err.PROTECTED_GROUP": "Le groupe de processus contient un processus protégé ; action de groupe refusée",
			"err.NOT_OWNER": "Le processus cible appartient à un autre utilisateur ; action refusée",
			"err.TARGET_UNVERIFIED": "Identité du processus non revérifiable ; action annulée",
			"err.RATE_LIMITED": "Trop de requêtes ; réessayez dans un instant",
			"err.PORT_CONFLICT": "Le port est toujours occupé",
			"err.START_TIMEOUT": "N’a pas commencé à écouter à temps",
			"err.FORBIDDEN_REMOTE": "Origine non locale : lecture seule",
			"err.SCAN_FAILED": "Analyse impossible : ports illisibles",
			"err.BAD_REQUEST": "Requête invalide",
			"err.INTERNAL": "Erreur interne",
			"err.SCAN_TIMEOUT": "Délai d’analyse dépassé",
			"err.help.SCAN_TIMEOUT": "Réessayez. Si le problème persiste, le système est chargé ou lsof est bloqué ; augmentez le budget d’analyse dans les réglages.",
			"err.help.SCAN_FAILED": "Lancez lsof -nP -iTCP -sTCP:LISTEN -Fpcn dans un terminal pour voir l’erreur réelle.",
			"err.help.PERMISSION_DENIED": "lsof a été refusé (environnement restreint, SIP, conteneur). Lancez DSH avec un utilisateur autorisé ou consultez en lecture seule.",
			"tab.services": "Services",
			"tab.settings": "Réglages",
			"settings.title": "Réglages du panneau",
			"settings.general": "Général",
			"settings.advanced": "Avancé",
			"settings.refreshInterval": "Intervalle d’actualisation",
			"settings.refresh.desc": "Réanalyser pendant que le panneau est ouvert",
			"settings.refreshOff": "Désactivé",
			"settings.refreshN": "{n} s",
			"settings.defaultScope": "Périmètre par défaut",
			"settings.showUnknown": "Afficher les services inconnus",
			"settings.showUnknown.desc": "Masque les services d’origine inconnue si désactivé",
			"settings.gracefulTimeout": "Délai de grâce (ms)",
			"settings.scanTimeout": "Budget d’analyse (ms)",
			"settings.scanTimeout.desc": "Limite de temps par analyse (1000–30000 ms) ; les commandes système sont interrompues au-delà",
			"settings.forceKill": "Autoriser le kill forcé",
			"settings.forceKill.desc": "Envoie SIGKILL après le délai de grâce",
			"settings.restore": "Rétablir les valeurs",
			"settings.note": "Enregistré dans ~/.dsh/plugins/dsh-service-console/config.json — conservé après redémarrage.",
			"settings.nav": "Console des services",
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
			"status.shown": "{shown} / {total} Dienste angezeigt",
			"status.scannedAt": "Gescannt {time}",
			"status.lastScan": "Letzter Scan",
			"status.error": "Scan fehlgeschlagen",
			"status.staleHint": "Letzte Aktualisierung fehlgeschlagen; vorheriges Ergebnis wird angezeigt",
			"status.loading": "Lädt…",
			"shortcut.noSession": "Zuerst einen Chat öffnen",
			"status.rpcError": "Lokale API antwortet nicht",
			"svc.noSvc": "keine Dienste gefunden",
			"empty.hint": "Starte einen lokalen Dienst, er erscheint dann hier",
			"empty.filter": "Keine passenden Dienste",
			"empty.scope": "Keine Dienste in diesem Bereich. Wechsle den Bereich für mehr",
			"empty.clear": "Suche löschen",
			"card.summary": "{count}/{total} Dienste",
			"card.more": "Mehr laden ({n} verbleibend)",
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
			"action.refresh": "Erneut scannen",
			"action.retry": "Erneut versuchen",
			"action.restart": "Neustart",
			"action.detail": "Details",
			"action.open": "Öffnen",
			"action.confirm": "Bestätigen",
			"action.cancel": "Abbrechen",
			"action.pending": "Läuft…",
			"confirm.stop": "Stoppen bestätigen?",
			"confirm.restart": "Neustart bestätigen?",
			"confirm.txt": "{action} für {name} (pid {pid}) ausführen?",
			"confirm.cmd": "Befehl: {command}",
			"result.stopped": "Gestoppt",
			"result.restarted": "Neu gestartet",
			"result.error": "Aktion fehlgeschlagen",
			"result.copied": "Kopiert",
			"own.conversation": "Dieser Chat",
			"own.workspace": "Arbeitsbereich",
			"own.other": "Andere lokal",
			"own.unknown": "Unbekannt",
			"own.protected": "Geschützt",
			"own.unverified": "Nicht bestimmbar – Aktionen gesperrt",
			"scope.filter": "Dienstbereich",
			"scope.conversation": "Dieser Chat",
			"scope.workspace": "Aktueller Arbeitsbereich",
			"scope.machine": "Diese Maschine",
			"scope.machineWarn": "Der Maschinenbereich kann Dienste anderer Projekte betreffen",
			"detail.title": "Details",
			"detail.serviceRecord": "Diensteintrag",
			"detail.serviceId": "Dienst-ID",
			"detail.process": "Prozess",
			"detail.parent": "Elternprozess",
			"detail.started": "Gestartet",
			"detail.evidence": "Zuordnungsnachweise",
			"detail.copyCommand": "Befehl kopieren",
			"err.PERMISSION_DENIED": "Keine Berechtigung für diesen Dienst",
			"err.TARGET_GONE": "Der Dienst ist bereits beendet",
			"err.PID_REUSED": "Prozess ausgetauscht; Aktion abgebrochen",
			"err.UNKNOWN_OWNERSHIP": "Herkunft unklar; Aktion nicht erlaubt",
			"err.PROTECTED_PROCESS": "Geschützter Prozess; Aktion nicht erlaubt",
			"err.PROTECTION_UNKNOWN": "Schutzstatus nicht bestimmbar – Aktionen gesperrt",
			"err.GRACEFUL_TIMEOUT": "Nicht innerhalb der Wartezeit beendet",
			"err.RESTART_UNSAFE": "Keine sicheren Startinformationen",
			"err.RESTART_MISMATCH": "Laufender Befehl weicht vom Startprotokoll dieses Chats ab – Neustart abgelehnt",
			"err.START_FAILED": "Startbefehl konnte nicht ausgeführt werden",
			"err.PROTECTED_GROUP": "Prozessgruppe enthält einen geschützten Prozess – Gruppenaktion abgelehnt",
			"err.NOT_OWNER": "Zielprozess gehört einem anderen Benutzer – Aktion abgelehnt",
			"err.TARGET_UNVERIFIED": "Prozessidentität nicht bestätigbar – Aktion abgebrochen",
			"err.RATE_LIMITED": "Zu viele Anfragen – bitte kurz warten",
			"err.PORT_CONFLICT": "Port noch belegt",
			"err.START_TIMEOUT": "Kein Lauschen innerhalb der erwarteten Zeit",
			"err.FORBIDDEN_REMOTE": "Nicht lokal: schreibgeschützt",
			"err.SCAN_FAILED": "Scan fehlgeschlagen: Ports nicht lesbar",
			"err.BAD_REQUEST": "Ungültige Anfrage",
			"err.INTERNAL": "Interner Fehler",
			"err.SCAN_TIMEOUT": "Zeitüberschreitung beim Scan",
			"err.help.SCAN_TIMEOUT": "Erneut versuchen. Bleibt es dabei, ist das System ausgelastet oder lsof hängt; erhöhe das Scan-Budget in den Einstellungen.",
			"err.help.SCAN_FAILED": "Führe lsof -nP -iTCP -sTCP:LISTEN -Fpcn in einem Terminal aus, um den echten Fehler zu sehen.",
			"err.help.PERMISSION_DENIED": "lsof wurde verweigert (eingeschränkte Umgebung, SIP, Container). Starte DSH mit einem berechtigten Benutzer oder sieh schreibgeschützt nach.",
			"tab.services": "Dienste",
			"tab.settings": "Einstellungen",
			"settings.title": "Panel-Einstellungen",
			"settings.general": "Allgemein",
			"settings.advanced": "Erweitert",
			"settings.refreshInterval": "Automatisches Aktualisieren",
			"settings.refresh.desc": "Erneut scannen, solange das Panel offen ist",
			"settings.refreshOff": "Aus",
			"settings.refreshN": "{n} s",
			"settings.defaultScope": "Standardbereich",
			"settings.showUnknown": "Unbekannte Dienste zeigen",
			"settings.showUnknown.desc": "Blendet Dienste mit unbekannter Herkunft aus",
			"settings.gracefulTimeout": "Kulanz-Timeout (ms)",
			"settings.scanTimeout": "Scan-Zeitbudget (ms)",
			"settings.scanTimeout.desc": "Zeitlimit pro Scan (1000–30000 ms); Systembefehle werden bei Überschreitung abgebrochen",
			"settings.forceKill": "Hartes Beenden erlauben",
			"settings.forceKill.desc": "Sendet SIGKILL nach dem Kulanz-Timeout",
			"settings.restore": "Standard wiederherstellen",
			"settings.note": "Gespeichert in ~/.dsh/plugins/dsh-service-console/config.json — bleibt nach Neustart erhalten.",
			"settings.nav": "Dienstkonsole",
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
			"status.shown": "Показано {shown} / {total} сервисов",
			"status.scannedAt": "Сканировано в {time}",
			"status.lastScan": "Последнее сканирование",
			"status.error": "Сканирование не удалось",
			"status.staleHint": "Последнее обновление не удалось; показан предыдущий результат",
			"status.loading": "Загрузка…",
			"shortcut.noSession": "Сначала откройте чат",
			"status.rpcError": "Локальный API не отвечает",
			"svc.noSvc": "сервисы не найдены",
			"empty.hint": "Запустите локальный сервис, и он появится здесь",
			"empty.filter": "Нет подходящих сервисов",
			"empty.scope": "В этой области нет сервисов. Смените область, чтобы увидеть другие",
			"empty.clear": "Очистить поиск",
			"card.summary": "Сервисов: {count}/{total}",
			"card.more": "Загрузить ещё (осталось {n})",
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
			"action.refresh": "Сканировать снова",
			"action.retry": "Повторить",
			"action.restart": "Перезапустить",
			"action.detail": "Детали",
			"action.open": "Открыть",
			"action.confirm": "Подтвердить",
			"action.cancel": "Отмена",
			"action.pending": "Выполняется…",
			"confirm.stop": "Подтвердить остановку?",
			"confirm.restart": "Подтвердить перезапуск?",
			"confirm.txt": "{action} {name} (pid {pid})?",
			"confirm.cmd": "Команда: {command}",
			"result.stopped": "Остановлен",
			"result.restarted": "Перезапущен",
			"result.error": "Действие не удалось",
			"result.copied": "Скопировано",
			"own.conversation": "Этот чат",
			"own.workspace": "Рабочая область",
			"own.other": "Другой локальный",
			"own.unknown": "Неизвестно",
			"own.protected": "Защищён",
			"own.unverified": "Не определено — действия запрещены",
			"scope.filter": "Область сервисов",
			"scope.conversation": "Этот чат",
			"scope.workspace": "Текущая рабочая область",
			"scope.machine": "Эта машина",
			"scope.machineWarn": "Область «машина» может затрагивать сервисы других проектов",
			"detail.title": "Детали",
			"detail.serviceRecord": "Запись сервиса",
			"detail.serviceId": "ID сервиса",
			"detail.process": "Процесс",
			"detail.parent": "Родительский процесс",
			"detail.started": "Запущен",
			"detail.evidence": "Основания атрибуции",
			"detail.copyCommand": "Копировать команду",
			"err.PERMISSION_DENIED": "Нет доступа к этому сервису",
			"err.TARGET_GONE": "Сервис уже завершён",
			"err.PID_REUSED": "Процесс заменён; действие отменено",
			"err.UNKNOWN_OWNERSHIP": "Источник не подтверждён; действие запрещено",
			"err.PROTECTED_PROCESS": "Защищённый процесс; действие запрещено",
			"err.PROTECTION_UNKNOWN": "Статус защиты не определён — действия запрещены",
			"err.GRACEFUL_TIMEOUT": "Не завершился за отведённое время",
			"err.RESTART_UNSAFE": "Нет безопасных данных запуска",
			"err.RESTART_MISMATCH": "Выполняемая команда не совпадает с записью запуска этого чата — перезапуск отклонён",
			"err.START_FAILED": "Не удалось выполнить команду запуска",
			"err.PROTECTED_GROUP": "Группа процессов содержит защищённый процесс — групповое действие отклонено",
			"err.NOT_OWNER": "Целевой процесс принадлежит другому пользователю — действие отклонено",
			"err.TARGET_UNVERIFIED": "Не удалось повторно проверить процесс — действие отменено",
			"err.RATE_LIMITED": "Слишком много запросов — попробуйте чуть позже",
			"err.PORT_CONFLICT": "Порт всё ещё занят",
			"err.START_TIMEOUT": "Не начал слушать вовремя",
			"err.FORBIDDEN_REMOTE": "Не локальный вызов: только чтение",
			"err.SCAN_FAILED": "Сканирование не удалось: порты недоступны",
			"err.BAD_REQUEST": "Некорректный запрос",
			"err.INTERNAL": "Внутренняя ошибка",
			"err.SCAN_TIMEOUT": "Тайм-аут сканирования",
			"err.help.SCAN_TIMEOUT": "Повторите попытку. Если это повторяется, система загружена или lsof завис; увеличьте бюджет сканирования в настройках.",
			"err.help.SCAN_FAILED": "Запустите lsof -nP -iTCP -sTCP:LISTEN -Fpcn в терминале, чтобы увидеть реальную ошибку.",
			"err.help.PERMISSION_DENIED": "lsof отклонён (ограниченная среда, SIP, контейнер). Запустите DSH от пользователя с правами или смотрите только для чтения.",
			"tab.services": "Сервисы",
			"tab.settings": "Настройки",
			"settings.title": "Настройки панели",
			"settings.general": "Общие",
			"settings.advanced": "Дополнительно",
			"settings.refreshInterval": "Интервал автообновления",
			"settings.refresh.desc": "Повторять сканирование, пока панель открыта",
			"settings.refreshOff": "Выкл.",
			"settings.refreshN": "{n} с",
			"settings.defaultScope": "Область по умолчанию",
			"settings.showUnknown": "Показывать неизвестные сервисы",
			"settings.showUnknown.desc": "Скрывает сервисы с неизвестным источником",
			"settings.gracefulTimeout": "Тайм-аут ожидания (мс)",
			"settings.scanTimeout": "Бюджет сканирования (мс)",
			"settings.scanTimeout.desc": "Предел времени на одно сканирование (1000–30000 мс); по истечении системные команды прерываются",
			"settings.forceKill": "Разрешить жёсткое завершение",
			"settings.forceKill.desc": "Отправляет SIGKILL после тайм-аута",
			"settings.restore": "Сбросить настройки",
			"settings.note": "Сохраняется в ~/.dsh/plugins/dsh-service-console/config.json и переживает перезапуск.",
			"settings.nav": "Консоль сервисов",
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
			"status.shown": "Mostrando {shown} / {total} serviços",
			"status.scannedAt": "Verificado às {time}",
			"status.lastScan": "Última varredura",
			"status.error": "A varredura falhou",
			"status.staleHint": "A última atualização falhou; exibindo o resultado anterior",
			"status.loading": "Carregando…",
			"shortcut.noSession": "Abra um chat primeiro",
			"status.rpcError": "A API local não respondeu",
			"svc.noSvc": "nenhum serviço encontrado",
			"empty.hint": "Inicie um serviço local e ele aparecerá aqui",
			"empty.filter": "Nenhum serviço correspondente",
			"empty.scope": "Nenhum serviço neste escopo. Mude de escopo para ver mais",
			"empty.clear": "Limpar pesquisa",
			"card.summary": "{count}/{total} serviços",
			"card.more": "Carregar mais ({n} restantes)",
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
			"action.refresh": "Verificar novamente",
			"action.retry": "Tentar novamente",
			"action.restart": "Reiniciar",
			"action.detail": "Detalhes",
			"action.open": "Abrir",
			"action.confirm": "Confirmar",
			"action.cancel": "Cancelar",
			"action.pending": "Processando…",
			"confirm.stop": "Confirmar parada?",
			"confirm.restart": "Confirmar reinício?",
			"confirm.txt": "{action} {name} (pid {pid})?",
			"confirm.cmd": "Comando: {command}",
			"result.stopped": "Parado",
			"result.restarted": "Reiniciado",
			"result.error": "A ação falhou",
			"result.copied": "Copiado",
			"own.conversation": "Este chat",
			"own.workspace": "Área de trabalho",
			"own.other": "Outro local",
			"own.unknown": "Desconhecido",
			"own.protected": "Protegido",
			"own.unverified": "Indeterminado — ações bloqueadas",
			"scope.filter": "Escopo dos serviços",
			"scope.conversation": "Este chat",
			"scope.workspace": "Área de trabalho atual",
			"scope.machine": "Esta máquina",
			"scope.machineWarn": "O escopo da máquina pode afetar serviços de outros projetos",
			"detail.title": "Detalhes",
			"detail.serviceRecord": "Registro do serviço",
			"detail.serviceId": "ID do serviço",
			"detail.process": "Processo",
			"detail.parent": "Processo pai",
			"detail.started": "Iniciado",
			"detail.evidence": "Evidências de atribuição",
			"detail.copyCommand": "Copiar comando",
			"err.PERMISSION_DENIED": "Sem permissão para este serviço",
			"err.TARGET_GONE": "O serviço já terminou",
			"err.PID_REUSED": "Processo substituído; ação cancelada",
			"err.UNKNOWN_OWNERSHIP": "Origem não confirmada; ação não permitida",
			"err.PROTECTED_PROCESS": "Processo protegido; ação não permitida",
			"err.PROTECTION_UNKNOWN": "Estado de proteção desconhecido — ações bloqueadas",
			"err.GRACEFUL_TIMEOUT": "Não terminou dentro do tempo",
			"err.RESTART_UNSAFE": "Faltam informações seguras de inicialização",
			"err.RESTART_MISMATCH": "O comando em execução não corresponde ao registro de início desta conversa — reinício recusado",
			"err.START_FAILED": "Não foi possível executar o comando de inicialização",
			"err.PROTECTED_GROUP": "O grupo de processos contém um processo protegido — operação de grupo recusada",
			"err.NOT_OWNER": "O processo de destino pertence a outro usuário — ação recusada",
			"err.TARGET_UNVERIFIED": "Não foi possível reverificar a identidade do processo — ação cancelada",
			"err.RATE_LIMITED": "Muitas requisições — tente novamente em instantes",
			"err.PORT_CONFLICT": "A porta continua em uso",
			"err.START_TIMEOUT": "Não começou a escutar a tempo",
			"err.FORBIDDEN_REMOTE": "Origem não local: somente leitura",
			"err.SCAN_FAILED": "A varredura falhou: portas ilegíveis",
			"err.BAD_REQUEST": "Requisição inválida",
			"err.INTERNAL": "Erro interno",
			"err.SCAN_TIMEOUT": "A varredura excedeu o tempo",
			"err.help.SCAN_TIMEOUT": "Tente novamente. Se persistir, o sistema está carregado ou o lsof travou; aumente o orçamento de verificação nas configurações.",
			"err.help.SCAN_FAILED": "Execute lsof -nP -iTCP -sTCP:LISTEN -Fpcn num terminal para ver o erro real.",
			"err.help.PERMISSION_DENIED": "O lsof foi negado (ambiente restrito, SIP, contêiner). Execute o DSH com um usuário com permissão ou consulte em somente leitura.",
			"tab.services": "Serviços",
			"tab.settings": "Configurações",
			"settings.title": "Configurações do painel",
			"settings.general": "Geral",
			"settings.advanced": "Avançado",
			"settings.refreshInterval": "Intervalo de atualização",
			"settings.refresh.desc": "Refazer a varredura enquanto o painel estiver aberto",
			"settings.refreshOff": "Desligado",
			"settings.refreshN": "{n} s",
			"settings.defaultScope": "Escopo padrão",
			"settings.showUnknown": "Mostrar serviços desconhecidos",
			"settings.showUnknown.desc": "Oculta serviços de origem desconhecida quando desligado",
			"settings.gracefulTimeout": "Tempo de espera (ms)",
			"settings.scanTimeout": "Orçamento de verificação (ms)",
			"settings.scanTimeout.desc": "Limite de tempo por verificação (1000–30000 ms); os comandos do sistema são abortados ao exceder",
			"settings.forceKill": "Permitir encerramento forçado",
			"settings.forceKill.desc": "Envia SIGKILL após o tempo de espera",
			"settings.restore": "Restaurar padrões",
			"settings.note": "Salvo em ~/.dsh/plugins/dsh-service-console/config.json e mantido após reiniciar.",
			"settings.nav": "Console de serviços",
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
		/**
		* slot 注册的统一显式 priority = **0**（冲突安全值，依据见下）。
		*
		* 平台规则（ui-slots `SlotCore.register`）：`priority` 是 cell 的遮蔽等级，缺省 0；
		* 「同 cell + 同 priority」再注册必 throw，不同 priority 是遮蔽（低者渲染）。
		* 平台内置条目全部隐式 0；本仓注册的 6 个 cell 都是平台**未占用**的新 cell：
		* - `sidebar.right.pane.tab` / `.title`：key = 本插件包名（平台 15 个 tab 的 key 全是平台包名）；
		* - `settings.section` / `.icon`：id = `dsh-service-console`（平台 5 个 section id 均不同）；
		* - `tool.call.toolview`：key = host 工具 wire 名 `service_list`（平台 70 个工具名中没有它）；
		* - `conversation.input.dock`：id = `dsh-service-console`（平台 6 个 dock id 均不同）。
		*
		* 因此取 0 = 「与平台同层的追加注册」，不是替换；**不取 -1**：-1 是「抢占平台已有
		* cell 让自己渲染」的语义，会被后续维护者误读，也容易和平台未来的遮蔽者互撞。
		* 若平台日后占用同名 cell，注册会 throw，由 `registerSlot` 以 console.error 留痕并
		* 跳过（不再静默），维护者据日志换 key/id 或显式降 priority。
		*/
		const SLOT_PRIORITY = 0;
		let labelT = null;
		function labelFn(key) {
			return labelT ? labelT(key) : key;
		}
		/**
		* 幂等注册：桌面 dshmarket 热更新会把插件装载两次，第二次 `register` 抛
		* `tab type id … already registered`。cordis 会 rethrow effect 建立期的异常并
		* 中止整个 apply——那会让入口、设置页一起消失。这里把重复视为「已由存活实例
		* 注册」跳过并留痕（与 i18n 的幂等一致）。
		*
		* 注意：**slot 注册不要用这个函数**——它兜不住 `slots.inject` 声明晚到路径里的
		* 异常（平台会 `queueMicrotask` 裸抛，catch 无效），统一走 `registerSlot`。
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
				"locale",
				"sidebarRight",
				"sidebarRightTabs"
			],
			apply(ctx) {
				let platformTimer;
				try {
					platformTimer = ctx.get("std:timer") ?? ctx.get("timer");
				} catch {
					platformTimer = void 0;
				}
				bindTimer(platformTimer);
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
				registerSlot(ctx, {
					label: "tab body",
					cell: {
						name: "sidebar.right.pane.tab",
						key: TAB_ID
					},
					priority: SLOT_PRIORITY,
					component: ServiceConsoleBody,
					register: () => ctx.slots.register({
						name: "sidebar.right.pane.tab",
						key: TAB_ID,
						priority: SLOT_PRIORITY,
						registrant: PLUGIN_ID,
						locale: NS,
						inject: (sessionId) => ({ sessionId: String(sessionId) })
					}, ServiceConsoleBody)
				});
				registerSlot(ctx, {
					label: "tab title",
					cell: {
						name: "sidebar.right.pane.tab.title",
						key: TAB_ID
					},
					priority: SLOT_PRIORITY,
					component: ServiceConsoleTitle,
					register: () => ctx.slots.register({
						name: "sidebar.right.pane.tab.title",
						key: TAB_ID,
						priority: SLOT_PRIORITY,
						registrant: PLUGIN_ID,
						locale: NS
					}, ServiceConsoleTitle)
				});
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
				registerSlot(ctx, {
					label: "settings section",
					cell: {
						name: "settings.section",
						id: "dsh-service-console"
					},
					priority: SLOT_PRIORITY,
					component: ServiceConsoleSettings,
					register: () => ctx.slots.register({
						name: "settings.section",
						id: "dsh-service-console",
						order: 35,
						priority: SLOT_PRIORITY,
						registrant: PLUGIN_ID,
						locale: NS,
						label: () => labelFn("plugin.name")
					}, ServiceConsoleSettings)
				});
				registerSlot(ctx, {
					label: "service_list card",
					cell: {
						name: "tool.call.toolview",
						key: "service_list"
					},
					priority: SLOT_PRIORITY,
					component: ServiceListCard,
					register: () => ctx.slots.register({
						name: "tool.call.toolview",
						key: "service_list",
						priority: SLOT_PRIORITY,
						registrant: PLUGIN_ID,
						locale: NS,
						inject: (sessionId) => ({ sessionId: String(sessionId) })
					}, ServiceListCard)
				});
				registerSlot(ctx, {
					label: "service dock",
					cell: {
						name: "conversation.input.dock",
						id: "dsh-service-console"
					},
					priority: SLOT_PRIORITY,
					component: ServiceDock,
					register: () => ctx.slots.register({
						name: "conversation.input.dock",
						id: "dsh-service-console",
						order: 10,
						priority: SLOT_PRIORITY,
						registrant: PLUGIN_ID,
						locale: NS,
						inject: (sessionId) => ({ sessionId: String(sessionId) })
					}, ServiceDock)
				});
				registerSlot(ctx, {
					label: "settings icon",
					cell: {
						name: "settings.section.icon",
						id: "dsh-service-console"
					},
					priority: SLOT_PRIORITY,
					component: ServiceConsoleIcon,
					register: () => ctx.slots.register({
						name: "settings.section.icon",
						id: "dsh-service-console",
						priority: SLOT_PRIORITY,
						registrant: PLUGIN_ID
					}, ServiceConsoleIcon)
				});
			}
		};
		return module.exports;
	}
});
