/**
 * 日本語辞書（DSH 内蔵ロケールの 1 つ）
 * キーは `dictionaries.ts` の `ZH_DICT` が権威。`{n}` / `{name}` などの
 * プレースホルダは他言語とバイト単位で一致させる（型で強制）。
 */
import type { ConsoleKey } from '../dictionaries'

export const JA_DICT = {
  'plugin.name': 'サービスコンソール',
  'panel.title': 'Service Console',
  'panel.subtitle': 'このマシンで待ち受け中のサービス',

  'entry.label': 'サービス',
  'entry.tip': 'サービスコンソール',

  'search.ph': 'サービス・ポート・パスを検索…',

  'status.scanning': 'スキャン中…',
  'status.done': '{n} 件のサービス',
  'status.lastScan': '最終スキャン',
  'status.error': 'スキャンに失敗しました',
  'status.loading': '読み込み中…',
  'shortcut.noSession': '先にセッションを開いてください',
  'status.rpcError': 'ローカル API が応答しません',

  'svc.noSvc': 'サービスが見つかりません',
  'card.summary': '{count}/{total} 件のサービス',
  'card.more': 'ほか {n} 件…',
  'card.confirm': '{name} に対して{action}を実行しますか？',
  'svc.restartable': '再起動可能',
  'dock.pill': 'このチャットのサービス {n} 件',
  'dock.open': 'サービスコンソールを開く',
  'svc.ports': 'ポート',
  'svc.pid': 'pid',
  'svc.command': 'コマンド',
  'svc.cwd': '作業ディレクトリ',

  'action.stop': '停止',
  'action.restart': '再起動',
  'action.detail': '詳細',
  'action.open': '開く',
  'action.confirm': '確認',
  'action.cancel': 'キャンセル',
  'action.pending': '処理中…',

  'confirm.stop': '停止しますか？',
  'confirm.restart': '再起動しますか？',
  'confirm.txt': '{name} (pid {pid}) に対して{action}を実行しますか？',

  'result.stopped': '停止しました',
  'result.restarted': '再起動しました',
  'result.error': '操作に失敗しました',

  'own.conversation': 'このチャット',
  'own.workspace': 'ワークスペース',
  'own.other': 'ローカルその他',
  'own.unknown': '不明',
  'own.protected': '保護済み',

  'scope.filter': 'サービスの範囲',
  'scope.conversation': 'このチャット',
  'scope.workspace': '現在のワークスペース',
  'scope.machine': 'このマシン',
  'scope.machineWarn': 'マシン範囲では他のプロジェクトのサービスに影響する可能性があります',

  'detail.title': '詳細',
  'detail.serviceRecord': 'SERVICE RECORD',
  'detail.serviceId': 'SERVICE ID',
  'detail.process': 'PROCESS',
  'detail.parent': 'PARENT',
  'detail.started': 'STARTED',
  'detail.evidence': '帰属の根拠',

  'err.PERMISSION_DENIED': 'このサービスを読み取る権限がありません',
  'err.TARGET_GONE': 'サービスは既に終了しています',
  'err.PID_REUSED': 'プロセスが入れ替わったため操作を中止しました',
  'err.UNKNOWN_OWNERSHIP': '由来を確認できないため操作できません',
  'err.PROTECTED_PROCESS': '保護されたプロセスのため操作できません',
  'err.GRACEFUL_TIMEOUT': '待機時間内に終了しませんでした',
  'err.RESTART_UNSAFE': '安全な起動情報がないため再起動できません',
  'err.PORT_CONFLICT': 'ポートがまだ使用中です',
  'err.START_TIMEOUT': '想定時間内に待ち受けを開始しませんでした',
  'err.FORBIDDEN_REMOTE': 'ローカル以外からの操作は読み取り専用です',
  'err.SCAN_FAILED': 'スキャンに失敗しました：待ち受けポートを取得できません',
  'err.BAD_REQUEST': 'リクエストが不正です',
  'err.INTERNAL': '内部エラー',
  'err.SCAN_TIMEOUT': 'スキャンがタイムアウトしました',

  'tab.services': 'サービス',
  'tab.settings': '設定',

  'settings.title': 'パネル設定',
  'settings.general': '一般',
  'settings.refreshInterval': '自動更新の間隔',
  'settings.refresh.desc': 'パネルを開いている間、定期的に再スキャンします',
  'settings.refreshOff': 'オフ',
  'settings.refreshN': '{n} 秒',
  'settings.defaultScope': '既定の範囲',
  'settings.showUnknown': '不明なサービスを表示',
  'settings.showUnknown.desc': 'オフにすると帰属不明のサービスを隠します',
  'settings.gracefulTimeout': '猶予タイムアウト (ms)',
  'settings.forceKill': '強制終了を許可',
  'settings.forceKill.desc': '猶予タイムアウト後に SIGKILL を送信します',
  'settings.restore': '既定に戻す',
  'settings.note': '設定は ~/.dsh/plugins/dsh-service-console/config.json に保存され、再起動後も保持されます。',
  'settings.nav': 'Service Console',

  'star.developer': '開発者',
  'star.ask': '⭐ 役に立ったら Star をいただけると励みになります',
  'star.cta': '★ Star を贈る',
} satisfies Record<ConsoleKey, string>
