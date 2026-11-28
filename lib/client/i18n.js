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
/** 动态错误码 → 词典键（`err.<CODE>`）；未收录的码回退 fallback */
function errorText(t, code, fallback) {
	if (!code) return fallback;
	const key = "err." + code;
	const s = t(key);
	return s === key ? fallback : s;
}
export { attachLocale, bindTranslator, errorText, registerDictionaries };
