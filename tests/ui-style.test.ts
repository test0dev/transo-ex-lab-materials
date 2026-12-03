import assert from 'node:assert/strict'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { test } from 'node:test'

const clientDir = resolve(import.meta.dirname, '../src/client')
const files = (ext: string): string[] => readdirSync(clientDir).filter(f => f.endsWith(ext)).map(f => join(clientDir, f))

/** Strip comments so documentation text cannot trip the checks. */
const stripCss = (css: string): string => css.replace(/\/\*[\s\S]*?\*\//g, '')

const FORBIDDEN: [RegExp, string][] = [
  [/#[0-9a-fA-F]{3,8}\b/, 'literal hex color'],
  [/\b(?:rgb|rgba|hsl|hsla|hwb|lab|lch|oklab|oklch|color)\(/, 'literal color function'],
  [/box-shadow/, 'box-shadow (use the primitives\' elevation)'],
  [/font-family/, 'font-family (use the --dsw-font-* shorthand)'],
  [/!important/, '!important'],
  [/@media\s*\([^)]*(?:min|max)-(?:width|height)/, 'viewport media query (use @container)'],
  [/\bfont-weight\s*:\s*(?:[6-9]00|bold|bolder)/, 'font weight above 500'],
]

test('plugin CSS Modules are layout-only and use Transo Reasona tokens', () => {
  const sheets = files('.css')
  assert.ok(sheets.length > 0)
  for (const file of sheets) {
    const css = stripCss(readFileSync(file, 'utf8'))
    for (const [pattern, what] of FORBIDDEN) assert.doesNotMatch(css, pattern, `${file}: ${what}`)
    // Every custom property read by the plugin must be a Transo Reasona token.
    const local = new Set([...css.matchAll(/(--[a-z0-9-]+)\s*:/g)].map(m => m[1] as string).filter(n => !n.startsWith('--dsw-')))
    for (const m of css.matchAll(/var\(\s*(--[a-z0-9-]+)/g)) {
      // A property the sheet declares itself (a layout measure) is not a design token.
      if (local.has(m[1] as string)) continue
      // The one frame-level exception: the macOS titlebar clearance every first-level page honours.
      if (m[1] === '--dsh-frame-top-clearance') continue
      assert.match(m[1] as string, /^--dsw-/, `${file}: ${m[1] ?? ''} is not a --dsw-* token`)
    }
    // Hover feedback is limited to hover-capable pointers.
    for (const m of css.matchAll(/([^{}]*):hover[^{]*\{/g)) {
      const before = css.slice(0, m.index)
      const lastMedia = before.lastIndexOf('@media (hover: hover)')
      assert.ok(lastMedia !== -1, `${file}: :hover outside @media (hover: hover)`)
    }
  }
})

test('every --dsw-* token the plugin uses exists in the Transo Reasona theme', { skip: !existsSync(themeDir()) }, () => {
  const defined = new Set<string>()
  for (const f of readdirSync(themeDir()).filter(n => n.endsWith('.css'))) {
    for (const m of readFileSync(join(themeDir(), f), 'utf8').matchAll(/(--dsw-[a-z0-9-]+)\s*:/g)) defined.add(m[1] as string)
  }
  assert.ok(defined.size > 100, 'theme tokens were not read')
  for (const file of files('.css')) {
    for (const m of stripCss(readFileSync(file, 'utf8')).matchAll(/var\(\s*(--dsw-[a-z0-9-]+)/g)) {
      assert.ok(defined.has(m[1] as string), `${file}: unknown token ${m[1] ?? ''}`)
    }
  }
})

function themeDir(): string {
  return resolve(import.meta.dirname, '../../../deepseek-harness/packages/client/ui-theme/src/styles')
}

test('TSX styles itself only through primitives: no inline colors, shadows or third-party UI', () => {
  for (const file of [...files('.tsx'), ...files('.ts')]) {
    if (file.endsWith('labels.ts')) continue // barcode/QR/print layer: the documented literal-color exception
    const src = readFileSync(file, 'utf8')
    assert.doesNotMatch(src, /#[0-9a-fA-F]{6}\b/, `${file}: literal color`)
    assert.doesNotMatch(src, /style=\{\{/, `${file}: inline style`)
    assert.doesNotMatch(src, /from '(?:@mui|antd|@radix-ui|@headlessui|tailwindcss|styled-components|@emotion)/, `${file}: third-party UI library`)
    for (const m of src.matchAll(/from '(@deepseek-ai\/[^']+)'/g)) {
      assert.equal(m[1], '@deepseek-ai/dsh-client-ui-primitives', `${file}: only the primitives package may be imported`)
    }
  }
})

test('the browser client imports only types and the Node-free enums from the core', () => {
  for (const file of [...files('.tsx'), ...files('.ts')]) {
    const src = readFileSync(file, 'utf8')
    for (const m of src.matchAll(/^import (?!type\b)[^\n]*from '\.\.\/core\/([^']+)'/gm)) {
      assert.equal(m[1], 'enums.ts', `${file}: runtime import of core/${m[1] ?? ''} would pull Node modules into the browser bundle`)
    }
    assert.doesNotMatch(src, /from 'node:/, `${file}: Node import in client code`)
  }
})
