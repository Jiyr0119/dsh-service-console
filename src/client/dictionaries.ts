/**
 * dsh-service-console — i18n 词典（对齐 DSH locale.register 机制）
 * 与 dsh-workspace-explorer 共享设计语言：flat key → template string with {vars}
 *
 * 类型化：ZH_DICT 的键集是词典权威（ConsoleKey）；EN_DICT 必须同键集
 * （satisfies Record<ConsoleKey, string> —— 缺键/多键都是编译错误）。
 */
export const ZH_DICT = {
  // 插件名称
  'plugin.name': '服务控制台',

  // 面板标题
  'panel.title': '服务控制台',
  'panel.subtitle': '本机监听服务',

  // Header 入口
  'entry.label': '服务',
  'entry.tip': '服务控制台',

  // 搜索
  'search.ph': '搜索服务、端口或路径…',

  // 状态
  'status.scanning': '正在扫描…',
  'status.done': '{n} 项服务',
  'status.shown': '已显示 {shown} / {total} 项服务',
  'status.scannedAt': '扫描于 {time}',
  'status.lastScan': '最近扫描',
  'status.error': '扫描失败',
  'status.staleHint': '上次刷新失败，显示的是上一份结果',
  'status.loading': '加载中…',
  'shortcut.noSession': '请先打开一个会话再使用服务控制台',
  'status.rpcError': '本地接口无响应',

  // 服务列表
  'svc.noSvc': '未发现服务',
  'empty.hint': '启动一个本地服务后，它会自动出现在这里',
  'empty.filter': '没有匹配的服务',
  'empty.scope': '此范围内没有服务，可切换范围查看其他服务',
  'empty.clear': '清空搜索',
  'card.summary': '{count}/{total} 项服务',
  'card.more': '加载更多（还剩 {n} 项）',
  'card.confirm': '确认对 {name} 执行{action}？',
  'svc.restartable': '可重启',
  'dock.pill': '{n} 个会话服务',
  'dock.open': '打开服务控制台',
  'dock.title': '后台服务',
  'dock.summary': '{n} 个运行中',
  'dock.openShort': '控制台',
  'dock.confirmGroup': '操作确认',
  'dock.stopConfirm': '停止 {name}？',
  'dock.restartConfirm': '重启 {name}？',
  'dock.stopped': '已停止 {name}',
  'dock.restarted': '已重启 {name}',
  'dock.failed': '操作失败：{message}',
  'svc.ports': '端口',
  'svc.pid': 'pid',
  'svc.command': '命令',
  'svc.cwd': '工作目录',

  // 操作
  'action.stop': '停止',
  'action.restart': '重启',
  'action.detail': '详情',
  'action.open': '打开',
  'action.confirm': '确认',
  'action.cancel': '取消',
  'action.pending': '处理中…',
  'action.refresh': '重新扫描',
  'action.retry': '重试',

  // 确认对话框
  'confirm.stop': '确认停止?',
  'confirm.restart': '确认重启?',
  'confirm.txt': '确认对 {name} (pid {pid}) 执行 {action}?',
  'confirm.cmd': '命令：{command}',

  // 操作结果
  'result.stopped': '已停止',
  'result.restarted': '已重启',
  'result.error': '操作失败',
  'result.copied': '已复制',

  // 归属标签
  'own.conversation': '本次对话',
  'own.workspace': '工作区',
  'own.other': '本机其他',
  'own.unknown': '未知',
  'own.protected': '受保护',
  'own.unverified': '无法判定，禁止操作',

  // 范围（FR-05）
  'scope.filter': '服务范围',
  'scope.conversation': '本次对话',
  'scope.workspace': '当前工作区',
  'scope.machine': '本机',
  'scope.machineWarn': '本机范围可能影响其他项目的服务',

  // 详情面板
  'detail.title': '详情',
  'detail.serviceRecord': '服务记录',
  'detail.serviceId': '服务 ID',
  'detail.process': '进程',
  'detail.parent': '父进程',
  'detail.started': '启动于',
  'detail.evidence': '归属证据',
  'detail.copyCommand': '复制命令',

  // 错误
  'err.PERMISSION_DENIED': '没有权限读取或控制该服务',
  'err.TARGET_GONE': '该服务已结束',
  'err.PID_REUSED': '进程身份已变化，已取消操作',
  'err.UNKNOWN_OWNERSHIP': '无法确认来源，不允许控制',
  'err.PROTECTED_PROCESS': '受保护进程，不能操作',
  'err.PROTECTION_UNKNOWN': '无法判定该进程的保护状态，已禁止操作',
  'err.GRACEFUL_TIMEOUT': '未在等待时间内退出',
  'err.RESTART_UNSAFE': '缺少安全启动信息，不能重启',
  'err.RESTART_MISMATCH': '运行中的命令与本次对话的启动记录不一致，不能安全重启',
  'err.START_FAILED': '启动命令未能执行',
  'err.PROTECTED_GROUP': '进程组内含受保护进程，已拒绝整组操作',
  'err.NOT_OWNER': '目标进程不属于当前用户，不能操作',
  'err.TARGET_UNVERIFIED': '无法复核进程身份，已取消操作',
  'err.RATE_LIMITED': '操作过于频繁，请稍后再试',
  'err.PORT_CONFLICT': '端口仍被占用',
  'err.START_TIMEOUT': '未在预期时间开始监听',
  'err.FORBIDDEN_REMOTE': '非本机来源：只读（防止远程停本机进程）',
  'err.SCAN_FAILED': '扫描失败：无法读取本机监听端口',
  'err.BAD_REQUEST': '请求参数不合法',
  'err.INTERNAL': '内部错误',
  'err.SCAN_TIMEOUT': '扫描超时：系统命令未在时限内返回',
  'err.help.SCAN_TIMEOUT': '重试；持续超时说明系统负载高或 lsof 卡住，可在设置中调大扫描预算',
  'err.help.SCAN_FAILED': '在终端手动运行 lsof -nP -iTCP -sTCP:LISTEN -Fpcn 查看具体报错',
  'err.help.PERMISSION_DENIED': 'lsof 被拒绝（受限环境、SIP、容器）；请用有权限的用户运行 DSH，或只读查看',

  // 标签栏
  'tab.services': '服务',
  'tab.settings': '设置',

  // 设置
  'settings.title': '面板设置',
  'settings.general': '通用',
  'settings.advanced': '高级',
  'settings.refreshInterval': '自动刷新间隔',
  'settings.refresh.desc': '面板打开时定期自动重新扫描',
  'settings.refreshOff': '关闭',
  'settings.refreshN': '{n} 秒',
  'settings.defaultScope': '默认范围',
  'settings.showUnknown': '显示未知服务',
  'settings.showUnknown.desc': '关闭后隐藏归属未知的服务',
  'settings.gracefulTimeout': '优雅超时 (ms)',
  'settings.scanTimeout': '扫描超时预算 (ms)',
  'settings.scanTimeout.desc': '一次扫描的时限（1000–30000 ms）；超时后中止系统命令并提示重试',
  'settings.forceKill': '允许强制终止',
  'settings.forceKill.desc': '优雅超时后发送 SIGKILL',
  'settings.restore': '恢复默认',
  'settings.note': '配置持久保存在 ~/.dsh/plugins/dsh-service-console/config.json。',
  'settings.nav': '服务控制台',

  // Star
  'star.developer': '开发者',
  'star.ask': '⭐ 顺手留颗 Star，作者能高兴一整天',
  'star.cta': '行，给你一颗 Star',
} satisfies Record<string, string>

/** 词典键权威类型：tr() 与 LocaleNamespaceMap 合并共用（键名拼写错误=编译错误） */
export type ConsoleKey = keyof typeof ZH_DICT

export const EN_DICT = {
  // 插件名称
  'plugin.name': 'Service Console',

  // 面板标题
  'panel.title': 'Service Console',
  'panel.subtitle': 'Listening services on this machine',

  // Header 入口
  'entry.label': 'Services',
  'entry.tip': 'Service Console',

  // 搜索
  'search.ph': 'Search services, ports, or paths…',

  // 状态
  'status.scanning': 'Scanning…',
  'status.done': '{n} services',
  'status.shown': 'Showing {shown} / {total} services',
  'status.scannedAt': 'Scanned {time}',
  'status.lastScan': 'Last scan',
  'status.error': 'Scan failed',
  'status.staleHint': 'Last refresh failed; showing the previous result',
  'status.loading': 'Loading…',
  'shortcut.noSession': 'Open a session first',
  'status.rpcError': 'Local API did not respond',

  // 服务列表
  'svc.noSvc': 'no services found',
  'empty.hint': 'Start a local service and it will appear here',
  'empty.filter': 'No matching services',
  'empty.scope': 'No services in this scope. Switch scopes to see more',
  'empty.clear': 'Clear search',
  'card.summary': '{count}/{total} services',
  'card.more': 'Load more ({n} left)',
  'card.confirm': 'Run {action} on {name}?',
  'svc.restartable': 'restartable',
  'dock.pill': '{n} dev service(s)',
  'dock.open': 'Open the service console',
  'dock.title': 'Background services',
  'dock.summary': '{n} running',
  'dock.openShort': 'Console',
  'dock.confirmGroup': 'Confirm action',
  'dock.stopConfirm': 'Stop {name}?',
  'dock.restartConfirm': 'Restart {name}?',
  'dock.stopped': '{name} stopped',
  'dock.restarted': '{name} restarted',
  'dock.failed': 'Action failed: {message}',
  'svc.ports': 'Ports',
  'svc.pid': 'pid',
  'svc.command': 'Command',
  'svc.cwd': 'Working dir',

  // 操作
  'action.stop': 'Stop',
  'action.restart': 'Restart',
  'action.detail': 'Detail',
  'action.open': 'Open',
  'action.confirm': 'Confirm',
  'action.cancel': 'Cancel',
  'action.pending': 'Working…',
  'action.refresh': 'Rescan',
  'action.retry': 'Retry',

  // 确认对话框
  'confirm.stop': 'Confirm stop?',
  'confirm.restart': 'Confirm restart?',
  'confirm.txt': 'Run {action} on {name} (pid {pid})?',
  'confirm.cmd': 'Command: {command}',

  // 操作结果
  'result.stopped': 'Stopped',
  'result.restarted': 'Restarted',
  'result.error': 'Action failed',
  'result.copied': 'Copied',

  // 归属标签
  'own.conversation': 'This chat',
  'own.workspace': 'Workspace',
  'own.other': 'Other local',
  'own.unknown': 'Unknown',
  'own.protected': 'Protected',
  'own.unverified': 'Unknown — actions disabled',

  // 范围（FR-05）
  'scope.filter': 'Service scope',
  'scope.conversation': 'This chat',
  'scope.workspace': 'Workspace',
  'scope.machine': 'This machine',
  'scope.machineWarn': 'Machine scope may affect services of other projects',

  // 详情面板
  'detail.title': 'Detail',
  'detail.serviceRecord': 'Service record',
  'detail.serviceId': 'Service ID',
  'detail.process': 'Process',
  'detail.parent': 'Parent process',
  'detail.started': 'Started',
  'detail.evidence': 'Ownership evidence',
  'detail.copyCommand': 'Copy command',

  // 错误
  'err.PERMISSION_DENIED': 'No permission',
  'err.TARGET_GONE': 'Service gone',
  'err.PID_REUSED': 'PID reused',
  'err.UNKNOWN_OWNERSHIP': 'Unknown ownership',
  'err.PROTECTED_PROCESS': 'Protected process',
  'err.PROTECTION_UNKNOWN': 'Protection status unknown — actions disabled',
  'err.GRACEFUL_TIMEOUT': 'Graceful timeout',
  'err.RESTART_UNSAFE': 'Cannot restart safely',
  'err.RESTART_MISMATCH': 'Running command does not match this chat’s launch record — restart refused',
  'err.START_FAILED': 'The launch command could not be executed',
  'err.PROTECTED_GROUP': 'Process group contains a protected process — group action refused',
  'err.NOT_OWNER': 'Target belongs to another user — action refused',
  'err.TARGET_UNVERIFIED': 'Could not re-verify process identity — action cancelled',
  'err.RATE_LIMITED': 'Too many requests — try again shortly',
  'err.PORT_CONFLICT': 'Port conflict',
  'err.START_TIMEOUT': 'Start timeout',
  'err.FORBIDDEN_REMOTE': 'Not a local caller — read-only',
  'err.SCAN_FAILED': 'Scan failed: cannot read local listeners',
  'err.BAD_REQUEST': 'Invalid request',
  'err.INTERNAL': 'Internal error',
  'err.SCAN_TIMEOUT': 'Scan timed out',
  'err.help.SCAN_TIMEOUT': 'Retry. If it persists, the system is loaded or lsof is stuck; raise the scan budget in settings.',
  'err.help.SCAN_FAILED': 'Run lsof -nP -iTCP -sTCP:LISTEN -Fpcn in a terminal to see the real error.',
  'err.help.PERMISSION_DENIED': 'lsof was denied (restricted environment, SIP, container). Run DSH as a user with permission, or view read-only.',

  // 标签栏
  'tab.services': 'Services',
  'tab.settings': 'Settings',

  // 设置
  'settings.title': 'Panel settings',
  'settings.general': 'General',
  'settings.advanced': 'Advanced',
  'settings.refreshInterval': 'Auto-refresh interval',
  'settings.refresh.desc': 'Re-scan automatically while the panel is open',
  'settings.refreshOff': 'Off',
  'settings.refreshN': '{n}s',
  'settings.defaultScope': 'Default scope',
  'settings.showUnknown': 'Show unknown services',
  'settings.showUnknown.desc': 'Hide services with unknown ownership when off',
  'settings.gracefulTimeout': 'Graceful timeout (ms)',
  'settings.scanTimeout': 'Scan timeout budget (ms)',
  'settings.scanTimeout.desc': 'Time limit for one scan (1000–30000 ms); system commands are aborted on timeout',
  'settings.forceKill': 'Allow force kill',
  'settings.forceKill.desc': 'Send SIGKILL after graceful timeout',
  'settings.restore': 'Reset to defaults',
  'settings.note': 'Saved to ~/.dsh/plugins/dsh-service-console/config.json — persists across restarts.',
  'settings.nav': 'Service Console',

  // Star
  'star.developer': 'Developer',
  'star.ask': '⭐ Drop a Star if it helped — it makes the author\'s day',
  'star.cta': '★ Give a Star',
} satisfies Record<ConsoleKey, string>
