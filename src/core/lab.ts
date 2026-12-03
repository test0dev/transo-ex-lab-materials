import type { Ctx } from './context.ts'
import { LabError } from './errors.ts'
import { LabStore, resolveDataDir } from './store.ts'
import { runCommand } from './commands.ts'

export interface OpenOptions {
  dataDir?: string | undefined
  configuredDir?: string | undefined
  operator?: string | undefined
}

export function resolveOperator(explicit?: string, configured?: string): string {
  const picked = [explicit, process.env.LAB_MATERIALS_OPERATOR, configured, process.env.USER, process.env.USERNAME]
    .find(v => typeof v === 'string' && v.trim() !== '')
  return picked?.trim() ?? 'unknown'
}

export function openLab(opts: OpenOptions = {}): Ctx {
  return {
    store: new LabStore(resolveDataDir(opts.dataDir, opts.configuredDir)),
    operator: resolveOperator(opts.operator),
  }
}

export interface Envelope {
  ok: boolean
  data?: unknown
  error?: { code: string; message: string }
}

export async function execute(ctx: Ctx, command: string, params: Record<string, unknown>): Promise<Envelope> {
  try {
    return { ok: true, data: await runCommand(ctx, command, params) }
  } catch (error) {
    if (error instanceof LabError) return { ok: false, error: { code: error.code, message: error.message } }
    return { ok: false, error: { code: 'internal', message: error instanceof Error ? error.message : String(error) } }
  }
}

export { commandList } from './commands.ts'
export type { Ctx } from './context.ts'
