import { z } from 'zod'
import { resolveOperator } from '../core/lab.ts'
import { LabStore, resolveDataDir } from '../core/store.ts'
import { createSkillProvider, cliPath, listSkillNames, type RuntimeInfo, type SkillProviderLike } from './skills.ts'
import { registerRoutes, type HostConnectionLike } from './routes.ts'

export const name = 'transo-lab-materials'

const configSchema = z.object({
  dataDir: z.string().default(''),
  operator: z.string().default(''),
  node: z.string().default(''),
})

export type Config = z.input<typeof configSchema>

interface SkillRegistryLike {
  registerProvider(create: () => SkillProviderLike): () => void
}

interface HostContextLike {
  get(name: string): unknown
  inject(deps: string[], cb: (ctx: HostContextLike) => void): void
  effect(fn: () => (() => unknown) | void, label?: string): unknown
  logger(scope: string): { info(msg: string, ...args: unknown[]): void; warn(msg: string, ...args: unknown[]): void }
}

function nodeBinary(configured: string): string {
  if (configured !== '') return configured
  return process.versions.electron === undefined ? process.execPath : 'node'
}

export function apply(ctx: HostContextLike, rawConfig: Config = {}): void {
  const config = configSchema.parse(rawConfig ?? {})
  const logger = ctx.logger('transo-lab-materials')
  const lifetime = new AbortController()
  const dataDir = resolveDataDir(undefined, config.dataDir)
  const operator = resolveOperator(undefined, config.operator)
  const store = new LabStore(dataDir)
  const runtime: RuntimeInfo = { node: nodeBinary(config.node), cli: cliPath, dataDir, operator }

  store.init().then(
    () => { logger.info('data directory ready: %s', dataDir) },
    (error: unknown) => { logger.warn('data directory init failed: %s', error instanceof Error ? error.message : String(error)) },
  )

  ctx.inject(['skills'], (skillsCtx) => {
    const registry = skillsCtx.get('skills') as SkillRegistryLike | undefined
    if (registry === undefined || typeof registry.registerProvider !== 'function') return
    skillsCtx.effect(() => registry.registerProvider(() => createSkillProvider(runtime)), 'transo-lab-materials: skills')
  })

  ctx.inject(['connection'], (connCtx) => {
    const connection = connCtx.get('connection') as HostConnectionLike | undefined
    if (connection === undefined || typeof connection.fetch?.register !== 'function') return
    connCtx.effect(() => registerRoutes(connection, {
      store,
      defaultOperator: operator,
      signal: lifetime.signal,
      info: () => ({ dataDir, cli: runtime.cli, node: runtime.node, operator, skills: listSkillNames() }),
    }), 'transo-lab-materials: routes')
  })

  ctx.effect(() => () => { lifetime.abort() }, 'transo-lab-materials: dispose')
  logger.info('transo-lab-materials mounted (dataDir=%s)', dataDir)
}
