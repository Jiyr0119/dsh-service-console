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
export { GLOBAL_TIMER, bindTimer, scheduleDockInterval, schedulePanelTimeout };
