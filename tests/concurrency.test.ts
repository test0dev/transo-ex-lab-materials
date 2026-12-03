import assert from 'node:assert/strict'
import { execFile } from 'node:child_process'
import { resolve } from 'node:path'
import { test } from 'node:test'
import { promisify } from 'node:util'
import { call, tempLab } from './helpers.ts'

const run = promisify(execFile)
const cli = resolve(import.meta.dirname, '../src/cli.ts')

async function cliCall(dir: string, args: string[]): Promise<{ ok: boolean; data?: any; error?: { code: string; message: string } }> {
  const { stdout } = await run(process.execPath, ['--import', 'tsx', cli, ...args, '--data-dir', dir], { env: { ...process.env, LAB_MATERIALS_OPERATOR: 'cli' } })
  return JSON.parse(stdout) as { ok: boolean }
}

test('CLI processes and the host store write concurrently without losing or duplicating records', async () => {
  const { ctx, dir, cleanup } = await tempLab()
  try {
    const cliJobs = Array.from({ length: 6 }, (_, i) => cliCall(dir, ['samples.create', '--name', `cli-${String(i)}`, '--count', '4']))
    const hostJobs = Array.from({ length: 6 }, (_, i) => call(ctx, 'samples.create', { name: `host-${String(i)}`, count: 4 }))
    const results = await Promise.all([...cliJobs, ...hostJobs])
    for (const r of results.slice(0, 6) as { ok: boolean }[]) assert.equal(r.ok, true)

    const all = await call<{ items: { id: string }[]; total: number }>(ctx, 'samples.list', { limit: 1000 })
    assert.equal(all.total, 48)
    assert.equal(new Set(all.items.map(s => s.id)).size, 48, 'sample ids must be unique')

    const report = await call<{ ok: boolean; issues: unknown[] }>(ctx, 'doctor')
    assert.equal(report.ok, true, JSON.stringify(report.issues))

    // Every registration is in the audit log exactly once.
    const events = await call<{ items: { entity: string; action: string }[] }>(ctx, 'events.list', { entity: 'sample', action: 'register', limit: 1000 })
    assert.equal(events.items.length, 48)
  } finally {
    await cleanup()
  }
})

test('stock moves from CLI and host interleave to a consistent balance', async () => {
  const { ctx, dir, cleanup } = await tempLab()
  try {
    await call(ctx, 'materials.create', { code: 'PBS', name: 'PBS', baseUnit: 'mL' })
    await call(ctx, 'batches.receive', { material: 'PBS', lotNo: 'L1', qty: 1000 })
    const jobs: Promise<unknown>[] = []
    for (let i = 0; i < 5; i += 1) {
      jobs.push(cliCall(dir, ['stock.issue', '--material', 'PBS', '--qty', '10']))
      jobs.push(call(ctx, 'stock.issue', { material: 'PBS', qty: 10 }))
    }
    await Promise.all(jobs)
    const material = await call<{ items: { stock: number }[] }>(ctx, 'materials.list')
    assert.equal(material.items[0]?.stock, 900)
    const report = await call<{ ok: boolean; issues: unknown[] }>(ctx, 'doctor')
    assert.equal(report.ok, true, JSON.stringify(report.issues))
  } finally {
    await cleanup()
  }
})
