import assert from 'node:assert/strict'
import { test } from 'node:test'
import { CODE128_PATTERNS, CODE128_STOP, barcodeSvg, code128Values, code128Widths, labelDocument, qrSvg } from '../src/client/labels.ts'

test('Code 128 table: 106 distinct symbols, each 6 elements summing to 11 modules; stop is 13', () => {
  assert.equal(CODE128_PATTERNS.length, 106)
  assert.equal(new Set(CODE128_PATTERNS).size, 106)
  for (const p of CODE128_PATTERNS) {
    assert.equal(p.length, 6)
    assert.equal([...p].reduce((a, c) => a + Number(c), 0), 11, p)
  }
  assert.equal([...CODE128_STOP].reduce((a, c) => a + Number(c), 0), 13)
})

test('Code 128-B encodes the reference example with the right checksum', () => {
  // Wikipedia's PJJ123C example (checksum 54 with start A = 103) becomes 55 with start B = 104.
  const values = code128Values('PJJ123C')
  assert.deepEqual(values, [104, 48, 42, 42, 17, 18, 19, 35, 55])
  // Total modules: 11 per data symbol + 13 stop.
  assert.equal(code128Widths('PJJ123C').reduce((a, b) => a + b, 0), 11 * values.length + 13)
})

test('barcode and QR are self-contained SVG on a white background', () => {
  for (const svg of [barcodeSvg('SMP-000001'), qrSvg('SMP-000001')]) {
    assert.match(svg, /^<svg /)
    assert.match(svg, /fill="#ffffff"/)
    assert.doesNotMatch(svg, /<script|javascript:/i)
  }
})

test('label document escapes user text', () => {
  const html = labelDocument([{ code: 'X-1', title: '<img src=x onerror=alert(1)>', subtitle: 'a&b' }])
  assert.doesNotMatch(html, /<img src=x/)
  assert.match(html, /&lt;img src=x/)
  assert.match(html, /a&amp;b/)
})
