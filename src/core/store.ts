import { AsyncLocalStorage } from 'node:async_hooks'
import { randomBytes } from 'node:crypto'
import { watch as fsWatch, type FSWatcher } from 'node:fs'
import { appendFile, mkdir, readdir, readFile, rename, rm, stat, writeFile } from 'node:fs/promises'
import { homedir } from 'node:os'
import { join, resolve } from 'node:path'
import { LabError } from './errors.ts'

export const SCHEMA_VERSION = 1

export const COLLECTIONS = [
  'samples',
  'materials',
  'batches',
  'stock-tx',
  'approvals',
  'equipment',
  'maintenance',
  'usage',
  'reservations',
] as const

export type Collection = typeof COLLECTIONS[number]

export interface LabRecord {
  id: string
  createdAt: string
  updatedAt: string
  createdBy: string
}

export interface LabEvent {
  id: string
  ts: string
  entity: string
  entityId: string
  action: string
  operator: string
  fromStatus?: string | undefined
  toStatus?: string | undefined
  fromLocation?: string | undefined
  toLocation?: string | undefined
  note?: string | undefined
  data?: Record<string, unknown> | undefined
}

export interface EventQuery {
  entity?: string | undefined
  entityId?: string | undefined
  action?: string | undefined
  operator?: string | undefined
  since?: string | undefined
  until?: string | undefined
  limit?: number | undefined
}

interface Meta {
  schema: number
  createdAt: string
  counters: Record<string, number>
}

const LOCK_STALE_MS = 30_000
const LOCK_WAIT_MS = 10_000
const ENV_DATA_DIR = 'LAB_MATERIALS_DATA_DIR'

export function defaultDataDir(): string {
  return join(homedir(), '.transo', 'lab-materials')
}

export function resolveDataDir(explicit?: string, configured?: string): string {
  const picked = [explicit, process.env[ENV_DATA_DIR], configured].find(v => typeof v === 'string' && v.trim() !== '')
  return resolve(picked?.trim() ?? defaultDataDir())
}

export function nowIso(): string {
  return new Date().toISOString()
}

function sleep(ms: number): Promise<void> {
  return new Promise(res => setTimeout(res, ms))
}

function isMissing(error: unknown): boolean {
  return typeof error === 'object' && error !== null && (error as { code?: string }).code === 'ENOENT'
}

function safeId(id: string): string {
  if (!/^[A-Za-z0-9][A-Za-z0-9._-]*$/.test(id)) throw new LabError('invalid', `illegal id: ${id}`)
  return id
}

export class LabStore {
  readonly dir: string
  private readonly lockDir: string
  private readonly held = new AsyncLocalStorage<true>()
  private queue: Promise<unknown> = Promise.resolve()
  private initialized = false

  constructor(dir: string) {
    this.dir = resolve(dir)
    this.lockDir = join(this.dir, '.lock')
  }

  private path(...parts: string[]): string {
    return join(this.dir, ...parts)
  }

  async init(): Promise<void> {
    if (this.initialized) return
    await mkdir(this.dir, { recursive: true })
    await Promise.all([
      ...COLLECTIONS.map(c => mkdir(this.path(c), { recursive: true })),
      mkdir(this.path('config'), { recursive: true }),
      mkdir(this.path('events'), { recursive: true }),
    ])
    await this.tx(async () => {
      const meta = await this.readJson<Meta>(this.path('meta.json'))
      if (meta === undefined) {
        await this.writeJson(this.path('meta.json'), { schema: SCHEMA_VERSION, createdAt: nowIso(), counters: {} } satisfies Meta)
      } else if (meta.schema > SCHEMA_VERSION) {
        throw new LabError('state', `data directory schema ${String(meta.schema)} is newer than supported ${String(SCHEMA_VERSION)}`)
      }
    })
    this.initialized = true
  }

  async tx<T>(fn: () => Promise<T>): Promise<T> {
    if (this.held.getStore() === true) return fn()
    const run = async (): Promise<T> => {
      await this.acquire()
      try {
        return await this.held.run(true, fn)
      } finally {
        await rm(this.lockDir, { recursive: true, force: true })
      }
    }
    const next = this.queue.then(run, run)
    this.queue = next.catch(() => undefined)
    return next
  }

  private async acquire(): Promise<void> {
    const deadline = Date.now() + LOCK_WAIT_MS
    for (;;) {
      try {
        await mkdir(this.lockDir)
        return
      } catch (error) {
        if ((error as { code?: string }).code !== 'EEXIST') throw error
        try {
          const info = await stat(this.lockDir)
          if (Date.now() - info.mtimeMs > LOCK_STALE_MS) {
            await rm(this.lockDir, { recursive: true, force: true })
            continue
          }
        } catch (statError) {
          if (isMissing(statError)) continue
          throw statError
        }
        if (Date.now() > deadline) throw new LabError('locked', 'data directory is locked by another process')
        await sleep(20 + Math.floor(Math.random() * 30))
      }
    }
  }

  private async readJson<T>(file: string): Promise<T | undefined> {
    let text: string
    try {
      text = await readFile(file, 'utf8')
    } catch (error) {
      if (isMissing(error)) return undefined
      throw error
    }
    try {
      return JSON.parse(text) as T
    } catch {
      throw new LabError('io', `invalid JSON in ${file}`)
    }
  }

  private async writeJson(file: string, value: unknown): Promise<void> {
    await this.writeText(file, `${JSON.stringify(value, null, 2)}\n`)
  }

  private async writeText(file: string, text: string): Promise<void> {
    const tmp = `${file}.${String(process.pid)}.${randomBytes(4).toString('hex')}.tmp`
    await writeFile(tmp, text, 'utf8')
    await rename(tmp, file)
  }

  async get<T extends { id: string }>(coll: Collection, id: string): Promise<T | undefined> {
    return this.readJson<T>(this.path(coll, `${safeId(id)}.json`))
  }

  async list<T extends { id: string }>(coll: Collection): Promise<T[]> {
    let names: string[]
    try {
      names = await readdir(this.path(coll))
    } catch (error) {
      if (isMissing(error)) return []
      throw error
    }
    const rows: (T | undefined)[] = await Promise.all(names
      .filter(n => n.endsWith('.json'))
      .map(n => this.readJson<T>(this.path(coll, n))))
    const present: T[] = []
    for (const r of rows) if (r !== undefined) present.push(r)
    return present.sort((a: T, b: T) => a.id.localeCompare(b.id))
  }

  async put<T extends { id: string }>(coll: Collection, rec: T): Promise<T> {
    await this.writeJson(this.path(coll, `${safeId(rec.id)}.json`), rec)
    return rec
  }

  async remove(coll: Collection, id: string): Promise<void> {
    await rm(this.path(coll, `${safeId(id)}.json`), { force: true })
  }

  async nextSeq(key: string): Promise<number> {
    const file = this.path('meta.json')
    const meta = await this.readJson<Meta>(file) ?? { schema: SCHEMA_VERSION, createdAt: nowIso(), counters: {} }
    const next = (meta.counters[key] ?? 0) + 1
    meta.counters[key] = next
    await this.writeJson(file, meta)
    return next
  }

  async counters(): Promise<Record<string, number>> {
    return (await this.readJson<Meta>(this.path('meta.json')))?.counters ?? {}
  }

  async newId(prefix: string, width: number): Promise<string> {
    const seq = await this.nextSeq(prefix)
    return `${prefix}-${String(seq).padStart(width, '0')}`
  }

  async getConfig<T>(name: string, fallback: T): Promise<T> {
    return (await this.readJson<T>(this.path('config', `${safeId(name)}.json`))) ?? fallback
  }

  async setConfig(name: string, value: unknown): Promise<void> {
    await this.writeJson(this.path('config', `${safeId(name)}.json`), value)
  }

  async readText(rel: string): Promise<string | undefined> {
    try {
      return await readFile(this.path(rel), 'utf8')
    } catch (error) {
      if (isMissing(error)) return undefined
      throw error
    }
  }

  async putText(rel: string, text: string): Promise<void> {
    await this.writeText(this.path(rel), text)
  }

  async removeText(rel: string): Promise<void> {
    await rm(this.path(rel), { force: true })
  }

  async appendEvent(input: Omit<LabEvent, 'id' | 'ts'> & { ts?: string }): Promise<LabEvent> {
    const ts = input.ts ?? nowIso()
    const event: LabEvent = { ...input, id: `EV-${ts.replace(/\D/g, '').slice(0, 17)}-${randomBytes(2).toString('hex')}`, ts }
    await appendFile(this.path('events', `${ts.slice(0, 7)}.jsonl`), `${JSON.stringify(event)}\n`, 'utf8')
    return event
  }

  async queryEvents(q: EventQuery = {}): Promise<LabEvent[]> {
    let names: string[]
    try {
      names = (await readdir(this.path('events'))).filter(n => n.endsWith('.jsonl')).sort()
    } catch (error) {
      if (isMissing(error)) return []
      throw error
    }
    const sinceMonth = q.since?.slice(0, 7)
    const untilMonth = q.until?.slice(0, 7)
    const out: LabEvent[] = []
    for (const name of names) {
      const month = name.slice(0, 7)
      if ((sinceMonth !== undefined && month < sinceMonth) || (untilMonth !== undefined && month > untilMonth)) continue
      const text = await readFile(this.path('events', name), 'utf8')
      for (const line of text.split('\n')) {
        if (line.trim() === '') continue
        let ev: LabEvent
        try {
          ev = JSON.parse(line) as LabEvent
        } catch {
          continue
        }
        if (q.entity !== undefined && ev.entity !== q.entity) continue
        if (q.entityId !== undefined && ev.entityId !== q.entityId) continue
        if (q.action !== undefined && ev.action !== q.action) continue
        if (q.operator !== undefined && ev.operator !== q.operator) continue
        if (q.since !== undefined && ev.ts < q.since) continue
        if (q.until !== undefined && ev.ts > q.until) continue
        out.push(ev)
      }
    }
    out.sort((a, b) => (a.ts === b.ts ? b.id.localeCompare(a.id) : b.ts.localeCompare(a.ts)))
    return out.slice(0, q.limit ?? 200)
  }

  watch(onChange: () => void, delayMs = 150): () => void {
    let timer: NodeJS.Timeout | undefined
    let watcher: FSWatcher | undefined
    try {
      watcher = fsWatch(this.dir, { recursive: true }, (_event, name) => {
        const file = typeof name === 'string' ? name : ''
        if (file.startsWith('.lock') || file.endsWith('.tmp')) return
        if (timer !== undefined) clearTimeout(timer)
        timer = setTimeout(onChange, delayMs)
        timer.unref()
      })
      watcher.on('error', () => undefined)
    } catch {
      watcher = undefined
    }
    return () => {
      if (timer !== undefined) clearTimeout(timer)
      watcher?.close()
    }
  }
}

export function stamp<T extends object>(operator: string, extra: T & { id: string }): T & LabRecord {
  const ts = nowIso()
  return { ...extra, createdAt: ts, updatedAt: ts, createdBy: operator }
}

export function touch<T extends { updatedAt: string }>(rec: T): T {
  rec.updatedAt = nowIso()
  return rec
}
