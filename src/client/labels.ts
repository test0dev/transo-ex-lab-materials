/**
 * Barcode (Code 128-B) and QR generation plus label printing.
 * Scanner-readable images need a fixed black-on-white palette; these literal colors are the
 * documented exception to the theme-token rule and live only in the generated SVG / print document.
 */
import qrcode from 'qrcode-generator'

const CODE128_PATTERNS = [
  '212222', '222122', '222221', '121223', '121322', '131222', '122213', '122312', '132212', '221213',
  '221312', '231212', '112232', '122132', '122231', '113222', '123122', '123221', '223211', '221132',
  '221231', '213212', '223112', '312131', '311222', '321122', '321221', '312212', '322112', '322211',
  '212123', '212321', '232121', '111323', '131123', '131321', '112313', '132113', '132311', '211313',
  '231113', '231311', '112133', '112331', '132131', '113123', '113321', '133121', '313121', '211331',
  '231131', '213113', '213311', '213131', '311123', '311321', '331121', '312113', '312311', '332111',
  '314111', '221411', '431111', '111224', '111422', '121124', '121421', '141122', '141221', '112214',
  '112412', '122114', '122411', '142112', '142211', '241211', '221114', '413111', '241112', '134111',
  '111242', '121142', '121241', '114212', '124112', '124211', '411212', '421112', '421211', '212141',
  '214121', '412121', '111143', '111341', '131141', '114113', '114311', '411113', '411311', '113141',
  '114131', '311141', '411131', '211412', '211214', '211232',
] as const
const CODE128_STOP = '2331112'
const START_B = 104

export { CODE128_PATTERNS, CODE128_STOP }

/** Code 128-B symbol values for a text (characters outside printable ASCII become "?"), including start, checksum and stop. */
export function code128Values(text: string): number[] {
  const values = [...text].map(ch => {
    const code = ch.charCodeAt(0)
    return code >= 32 && code <= 126 ? code - 32 : '?'.charCodeAt(0) - 32
  })
  const checksum = values.reduce((sum, v, i) => sum + v * (i + 1), START_B) % 103
  return [START_B, ...values, checksum]
}

/** Bar/space widths (modules) of the full symbol, starting with a bar. */
export function code128Widths(text: string): number[] {
  const widths: number[] = []
  for (const v of code128Values(text)) for (const w of CODE128_PATTERNS[v] ?? '') widths.push(Number(w))
  for (const w of CODE128_STOP) widths.push(Number(w))
  return widths
}

const WHITE = '#ffffff'
const BLACK = '#000000'

export function barcodeSvg(text: string, height = 36): string {
  const quiet = 10
  const widths = code128Widths(text)
  const total = widths.reduce((a, b) => a + b, 0)
  let x = quiet
  let bars = ''
  widths.forEach((w, i) => {
    if (i % 2 === 0) bars += `M${String(x)} 0h${String(w)}v${String(height)}h-${String(w)}z`
    x += w
  })
  const width = total + quiet * 2
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${String(width)} ${String(height)}" role="img" aria-label="${escapeHtml(text)}" preserveAspectRatio="xMidYMid meet"><rect width="${String(width)}" height="${String(height)}" fill="${WHITE}"/><path d="${bars}" fill="${BLACK}"/></svg>`
}

export function qrSvg(text: string): string {
  const qr = qrcode(0, 'M')
  qr.addData(text, 'Byte')
  qr.make()
  const n = qr.getModuleCount()
  const quiet = 3
  let path = ''
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      if (qr.isDark(r, c)) path += `M${String(c + quiet)} ${String(r + quiet)}h1v1h-1z`
    }
  }
  const size = n + quiet * 2
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${String(size)} ${String(size)}" role="img" aria-label="${escapeHtml(text)}" shape-rendering="crispEdges"><rect width="${String(size)}" height="${String(size)}" fill="${WHITE}"/><path d="${path}" fill="${BLACK}"/></svg>`
}

export function escapeHtml(s: string): string {
  return s.replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', '\'': '&#39;' })[ch] ?? ch)
}

export interface LabelSpec {
  code: string
  title: string
  subtitle?: string | undefined
}

function labelHtml(spec: LabelSpec): string {
  return `<div class="label"><div class="top"><div class="qr">${qrSvg(spec.code)}</div><div class="text"><b>${escapeHtml(spec.title)}</b>${spec.subtitle === undefined ? '' : `<span>${escapeHtml(spec.subtitle)}</span>`}<code>${escapeHtml(spec.code)}</code></div></div><div class="bar">${barcodeSvg(spec.code)}</div></div>`
}

const PRINT_CSS = `
@page { margin: 8mm; }
body { margin: 0; font-family: sans-serif; color: ${BLACK}; background: ${WHITE}; }
.sheet { display: flex; flex-wrap: wrap; gap: 4mm; }
.label { width: 62mm; padding: 2.5mm; border: 0.3mm solid ${BLACK}; box-sizing: border-box; break-inside: avoid; }
.top { display: flex; gap: 2.5mm; align-items: center; }
.qr { width: 20mm; height: 20mm; flex: none; }
.qr svg, .bar svg { display: block; width: 100%; height: 100%; }
.text { display: flex; flex-direction: column; gap: 0.6mm; min-width: 0; font-size: 8.5pt; line-height: 1.25; }
.text b { font-size: 9.5pt; overflow-wrap: anywhere; }
.text code { font-family: monospace; font-size: 7.5pt; overflow-wrap: anywhere; }
.bar { height: 9mm; margin-top: 1.5mm; }
`

/** Full HTML document for printing labels (self-contained, no app styles). */
export function labelDocument(specs: readonly LabelSpec[]): string {
  return `<!doctype html><html><head><meta charset="utf-8"><title>Labels</title><style>${PRINT_CSS}</style></head><body><div class="sheet">${specs.map(labelHtml).join('')}</div></body></html>`
}

/** Print labels through a hidden iframe so the app UI and its theme never reach the paper. */
export function printLabels(specs: readonly LabelSpec[]): void {
  const frame = document.createElement('iframe')
  frame.setAttribute('aria-hidden', 'true')
  frame.tabIndex = -1
  frame.style.position = 'fixed'
  frame.style.width = '0'
  frame.style.height = '0'
  frame.style.border = '0'
  frame.srcdoc = labelDocument(specs)
  frame.onload = () => {
    const win = frame.contentWindow
    if (win === null) return
    win.focus()
    win.print()
    setTimeout(() => { frame.remove() }, 60_000)
  }
  document.body.appendChild(frame)
}
