// i18n 词典一致性：8 语言键集与占位符必须完全一致（翻译漏 key / 丢 {n} 会静默回退成英文）
import { test } from 'node:test'
import assert from 'node:assert/strict'

const dicts = {
  zh: (await import('../lib/client/dictionaries.js')).ZH_DICT,
  en: (await import('../lib/client/dictionaries.js')).EN_DICT,
  ja: (await import('../lib/client/locales/ja.js')).JA_DICT,
  es: (await import('../lib/client/locales/es.js')).ES_DICT,
  fr: (await import('../lib/client/locales/fr.js')).FR_DICT,
  de: (await import('../lib/client/locales/de.js')).DE_DICT,
  ru: (await import('../lib/client/locales/ru.js')).RU_DICT,
  pt: (await import('../lib/client/locales/pt.js')).PT_DICT,
}

const PLACEHOLDER = /\{[a-zA-Z]+\}/g
const placeholders = (value) => (String(value).match(PLACEHOLDER) ?? []).sort().join(',')

test('8 语言词典键集完全一致（以 zh 为权威）', () => {
  const keys = Object.keys(dicts.zh).sort()
  for (const [lang, dict] of Object.entries(dicts)) {
    assert.deepEqual(Object.keys(dict).sort(), keys, lang + ' 的键集与 zh 不一致')
  }
})

test('每个键的占位符集合在各语言间一致', () => {
  for (const key of Object.keys(dicts.zh)) {
    const expected = placeholders(dicts.zh[key])
    for (const [lang, dict] of Object.entries(dicts)) {
      assert.equal(placeholders(dict[key]), expected, `${lang}:${key} 的占位符与 zh 不一致`)
    }
  }
})

test('没有空字符串 / 未翻译的原始键', () => {
  for (const [lang, dict] of Object.entries(dicts)) {
    for (const [key, value] of Object.entries(dict)) {
      assert.ok(String(value).trim() !== '', `${lang}:${key} 为空`)
      assert.notEqual(value, key, `${lang}:${key} 直接回显了键名`)
    }
  }
})

test('扫描预算控件与 fail-closed 文案：8 语言都有可展示的值（死路提示回归）', () => {
  for (const [lang, dict] of Object.entries(dicts)) {
    assert.ok(dict['settings.scanTimeout'].trim() !== '', lang + ': settings.scanTimeout')
    assert.ok(dict['settings.scanTimeout.desc'].trim() !== '', lang + ': settings.scanTimeout.desc')
    assert.ok(dict['own.unverified'].trim() !== '', lang + ': own.unverified')
    assert.ok(dict['err.PROTECTION_UNKNOWN'].trim() !== '', lang + ': err.PROTECTION_UNKNOWN')
    assert.match(dict['card.more'], /\{n\}/, lang + ': 加载更多需保留剩余数量占位符')
    assert.match(dict['status.shown'], /\{shown\}[\s\S]*\{total\}/, lang + ': 已显示 X / Y 占位符')
  }
})

test('M2/M3 新错误码与「确认命令」：8 语言均有本地化说明（不退化为英文/键名）', () => {
  const keys = [
    'err.PROTECTED_GROUP',
    'err.NOT_OWNER',
    'err.RESTART_MISMATCH',
    'err.START_FAILED',
    'err.TARGET_UNVERIFIED',
    'err.RATE_LIMITED',
    'confirm.cmd',
  ]
  for (const [lang, dict] of Object.entries(dicts)) {
    for (const key of keys) {
      assert.ok(typeof dict[key] === 'string' && dict[key].trim().length >= 4, `${lang}:${key} 缺少本地化文案`)
    }
    assert.match(dict['confirm.cmd'], /\{command\}/, lang + ': confirm.cmd 需要 {command} 占位符')
  }
  // 错误码到词典键的约定：err.<CODE>（ServiceConsole/ServiceDock/ServiceListCard 共用）
  for (const code of ['PROTECTED_GROUP', 'NOT_OWNER', 'RESTART_MISMATCH', 'START_FAILED', 'TARGET_UNVERIFIED', 'RATE_LIMITED']) {
    assert.ok('err.' + code in dicts.zh, '缺少词典键 err.' + code)
  }
})
