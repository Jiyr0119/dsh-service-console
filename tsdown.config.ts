/**
 * tsdown build: host half (lib/index.js, ESM node) + browser client bundle
 * (lib/client.js, CJS closure factory via window.__ModuleLoader__.load).
 * Mirrors the official DSH client-bundle preset and dsh-workspace-explorer's
 * verified tsdown.config.ts: externals resolve through the loader module
 * table; CSS modules compile inline via lightningcss and inject
 * <style data-plugin-css> tags; everything else inlines.
 *
 * CSS 注入必须可热更新：同级插件热重挂载后旧 <style> 仍在文档里，若只在
 * `querySelector(...) === null` 时写入，新 bundle 会跳过注入、旧 CSS 滞留到整页刷新。
 * 因此「存在 → 仅内容不同时原地替换 textContent；不存在 → 创建并 append」。
 */
import { readFile } from 'node:fs/promises'
import { basename, dirname, resolve as resolvePath } from 'node:path'
import type { UserConfig } from 'tsdown'
import { transform } from 'lightningcss'

const ID = '@jiyr0119/dsh-service-console'

/**
 * Module-table externals — specifiers a client bundle may leave external in
 * DSH 0.4.0-rc.1. Two sources back them:
 *
 * - shell-provided statics (`react` family, `@deepseek-ai/cordis`, `zod`,
 *   `@tanstack/react-virtual`, `@deepseek-ai/dsh-client-store`); since
 *   0.2.3-alpha.2 `ui-slots`/`ui-primitives`/`ui-dockkit` are no longer static:
 *   each ships an `immediately: true` row whose `/client` bundle registers the
 *   module id, and `require('<pkg>')` / `require('<pkg>/client')` both resolve
 *   to it (`dsh-client-modules` `resolveModuleId` strips the suffix).
 * - any other `@deepseek-ai/*` import must be inlined (INLINE_SAFE) or listed
 *   in package.json `dsh.client.external`, otherwise the module table throws at
 *   runtime (`cannot resolve "..." ...`) or a second copy is silently inlined.
 */
const PLATFORM_MODULES = [
  'react', 'react/jsx-runtime', 'react-dom', 'react-dom/client', '@deepseek-ai/cordis',
  'zod', '@tanstack/react-virtual',
  '@deepseek-ai/dsh-client-store',
  '@deepseek-ai/dsh-client-ui-slots',
  '@deepseek-ai/dsh-client-ui-primitives',
  '@deepseek-ai/dsh-client-ui-dockkit',
] as const
const CLIENT_EXTERNALS: readonly string[] = [...PLATFORM_MODULES]

const CSS_PREFIX = '\0dsh-css:'
const CSS_SUFFIX = '.mjs'

/** Browser-safe wire layers a client bundle may inline. */
const INLINE_SAFE = /^@deepseek-ai\/dsh-(host-apiproxy|session|llm|tools|brand)(\/|$)/

const nodeLib: UserConfig = {
  name: ID,
  entry: [
    'src/index.ts',
    'src/client/client-timer.ts',
    'src/client/i18n.ts',
    'src/client/dictionaries.ts',
    'src/client/locales/pt.ts',
    'src/client/locales/ru.ts',
    'src/client/locales/de.ts',
    'src/client/locales/fr.ts',
    'src/client/locales/es.ts',
    'src/client/locales/ja.ts',
    'src/client/service-list-view.ts',
    'src/client/service-model.ts',
    'src/host/process-inspector.ts',
    'src/host/redaction.ts',
    'src/host/argv.ts',
    'src/host/lru-set.ts',
    'src/host/rate-limit.ts',
    'src/host/session-context.ts',
    'src/host/ownership.ts',
    'src/host/config.ts',
    'src/host/config-schema.ts',
    'src/host/ledger.ts',
    'src/host/ledger-projection.ts',
    'src/host/lifecycle.ts',
    'src/host/protection.ts',
    'src/host/service-registry.ts',
    'src/host/snapshot-cache.ts',
    'src/host/service-tool.ts',
    'src/host/workspaces.ts',
  ],
  outDir: 'lib',
  format: ['esm'],
  platform: 'node',
  target: 'es2022',
  fixedExtension: false,
  dts: false,
  clean: true,
  // 平台包（cordis / dsh-* 等）永远来自宿主运行时，绝不打进插件产物
  external: [/^@deepseek-ai\//, /^cordis$/],
}

const client: UserConfig = {
  name: `${ID}/client`,
  entry: { client: 'src/client/index.tsx' },
  outDir: 'lib',
  format: 'cjs',
  platform: 'browser',
  dts: false,
  sourcemap: false,
  clean: false,
  external: [...CLIENT_EXTERNALS],
  define: {
    'process.env.NODE_ENV': JSON.stringify(process.env.NODE_ENV ?? 'production'),
    'import.meta.env.MODE': JSON.stringify(process.env.NODE_ENV ?? 'production'),
    'import.meta.env': JSON.stringify({ MODE: process.env.NODE_ENV ?? 'production' }),
  },
  noExternal: (id: string) => (CLIENT_EXTERNALS.includes(id) ? undefined : true),
  plugins: [
    {
      name: 'dsh-client-bundle-purity',
      resolveId(source: string) {
        if (!source.startsWith('@deepseek-ai/')) return null
        if (CLIENT_EXTERNALS.includes(source)) return null
        if (INLINE_SAFE.test(source)) return null
        throw new Error(`client bundle purity: "${source}" is not a platform module — collaborate through cordis services`)
      },
    },
    {
      name: 'dsh-css-modules-inline',
      resolveId(source: string, importer: string | undefined) {
        if (!source.endsWith('.module.css')) return null
        const abs = importer !== undefined ? resolvePath(dirname(importer), source) : source
        return CSS_PREFIX + abs + CSS_SUFFIX
      },
      async load(virtualId: string) {
        if (!virtualId.startsWith(CSS_PREFIX)) return null
        const fileId = virtualId.slice(CSS_PREFIX.length, -CSS_SUFFIX.length)
        this.addWatchFile(fileId)
        const source = await readFile(fileId)
        const { code, exports: cssExports } = transform({
          filename: fileId,
          code: source,
          cssModules: { pattern: '[hash]_[local]' },
          minify: true,
        })
        const classMap: Record<string, string> = {}
        for (const [local, exp] of Object.entries(cssExports ?? {})) classMap[local] = exp.name
        const tagId = `${ID}/${basename(fileId)}`
        // 热更新语义：旧 <style data-plugin-css> 还在时不能跳过——内容不同就原地替换
        // textContent（保留节点与 dataset）；不存在才创建并 append。类名 [hash]_[local]
        // 稳定，只替换样式内容即可让新 CSS 立即生效。
        return [
          `const css = ${JSON.stringify(code.toString())};`,
          `const tagId = ${JSON.stringify(tagId)};`,
          `if (typeof document !== 'undefined') {`,
          `  const existing = document.querySelector('style[data-plugin-css=' + JSON.stringify(tagId) + ']');`,
          `  if (existing) {`,
          `    if (existing.textContent !== css) existing.textContent = css;`,
          `  } else {`,
          `    const tag = document.createElement('style');`,
          `    tag.dataset.plugin = ${JSON.stringify(ID)};`,
          '    tag.dataset.pluginCss = tagId;',
          '    tag.textContent = css;',
          '    document.head.appendChild(tag);',
          '  }',
          `}`,
          `export default ${JSON.stringify(classMap)};`,
        ].join('\n')
      },
    },
  ],
  outputOptions: {
    entryFileNames: 'client.js',
    banner: `window.__ModuleLoader__.load({ id: ${JSON.stringify(ID)}, factory: (require) => {`,
    footer: 'return module.exports; } });',
    intro: 'var module = { exports: {} }; var exports = module.exports;',
  },
}

export default [nodeLib, client]
