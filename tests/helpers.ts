import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { execute, type Ctx } from '../src/core/lab.ts'
import { LabStore } from '../src/core/store.ts'

export async function tempLab(operator = 'tester'): Promise<{ ctx: Ctx; dir: string; cleanup: () => Promise<void> }> {
  const dir = await mkdtemp(join(tmpdir(), 'lab-materials-'))
  const store = new LabStore(dir)
  await store.init()
  return { ctx: { store, operator }, dir, cleanup: () => rm(dir, { recursive: true, force: true }) }
}

export async function call<T = any>(ctx: Ctx, command: string, params: Record<string, unknown> = {}): Promise<T> {
  const res = await execute(ctx, command, params)
  if (!res.ok) throw new Error(`${command}: ${res.error?.code ?? ''} ${res.error?.message ?? ''}`)
  return res.data as T
}

export async function callErr(ctx: Ctx, command: string, params: Record<string, unknown> = {}): Promise<{ code: string; message: string }> {
  const res = await execute(ctx, command, params)
  if (res.ok) throw new Error(`${command} unexpectedly succeeded`)
  return res.error as { code: string; message: string }
}
