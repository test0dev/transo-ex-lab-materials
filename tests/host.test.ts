import assert from 'node:assert/strict'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { apply } from '../src/host/index.ts'
import type { FetchRegistration } from '../src/host/routes.ts'
import type { SkillProviderLike } from '../src/host/skills.ts'
import { ROUTES, type CommandEnvelope, type InfoResponse } from '../src/shared/protocol.ts'

function fakeHost(): { ctx: Parameters<typeof apply>[0]; routes: Map<string, FetchRegistration>; providers: (() => SkillProviderLike)[]; dispose: () => void } {
  const routes = new Map<string, FetchRegistration>()
  const providers: (() => SkillProviderLike)[] = []
  const disposers: (() => unknown)[] = []
  const services: Record<string, unknown> = {
    skills: { registerProvider: (create: () => SkillProviderLike) => { providers.push(create); return () => undefined } },
    connection: { fetch: { register: (route: FetchRegistration) => { routes.set(route.path, route); return () => routes.delete(route.path) } } },
  }
  const ctx = {
    get: (name: string) => services[name],
    inject: (_deps: string[], cb: (c: unknown) => void) => { cb(ctx) },
    effect: (fn: () => (() => unknown) | void) => {
      const d = fn()
      if (typeof d === 'function') disposers.push(d)
    },
    logger: () => ({ info: () => undefined, warn: () => undefined }),
  } as unknown as Parameters<typeof apply>[0]
  return { ctx, routes, providers, dispose: () => { for (const d of disposers.reverse()) d() } }
}

const post = (route: FetchRegistration, body: unknown): Promise<Response> =>
  route.fetch(new Request(`http://local${route.path}`, { method: 'POST', body: JSON.stringify(body) }))

test('host plugin mounts routes and a skill provider bound to the data directory', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'lab-host-'))
  const host = fakeHost()
  try {
    apply(host.ctx, { dataDir: dir, operator: 'host-op' })

    // info
    const info = await (await (host.routes.get(ROUTES.info) as FetchRegistration).fetch(new Request(`http://local${ROUTES.info}`))).json() as InfoResponse
    assert.equal(info.dataDir, dir)
    assert.equal(info.operator, 'host-op')
    assert.deepEqual(info.skills, ['lab-equipment', 'lab-materials', 'lab-samples', 'lab-stock'])

    // commands use the request operator, falling back to the configured one
    const cmd = host.routes.get(ROUTES.command) as FetchRegistration
    const created = await (await post(cmd, { command: 'samples.create', params: { name: 'via host' }, operator: 'alice' })).json() as CommandEnvelope<{ items: { createdBy: string }[] }>
    assert.equal(created.ok, true)
    assert.equal(created.data?.items[0]?.createdBy, 'alice')
    const fallback = await (await post(cmd, { command: 'samples.create', params: { name: 'default operator' } })).json() as CommandEnvelope<{ items: { createdBy: string }[] }>
    assert.equal(fallback.data?.items[0]?.createdBy, 'host-op')

    // structured errors and malformed bodies
    const missing = await (await post(cmd, { command: 'samples.get', params: { id: 'SMP-404404' } })).json() as CommandEnvelope
    assert.equal(missing.ok, false)
    assert.equal(missing.error?.code, 'not_found')
    const bad = await cmd.fetch(new Request(`http://local${cmd.path}`, { method: 'POST', body: '{nope' }))
    assert.equal(bad.status, 400)

    // SSE: hello first, then a change event after a write
    const events = host.routes.get(ROUTES.events) as FetchRegistration
    const abort = new AbortController()
    const sse = await events.fetch(new Request(`http://local${ROUTES.events}`, { signal: abort.signal }))
    const reader = (sse.body as ReadableStream<Uint8Array>).getReader()
    const decoder = new TextDecoder()
    const first = decoder.decode((await reader.read()).value)
    assert.match(first, /"type":"hello"/)
    await post(cmd, { command: 'samples.create', params: { name: 'trigger change' } })
    let seen = ''
    const deadline = Date.now() + 3000
    while (!seen.includes('"changed"') && Date.now() < deadline) {
      const chunk = await Promise.race([reader.read(), new Promise<{ value?: undefined }>(r => setTimeout(() => { r({}) }, 500))])
      if (chunk.value !== undefined) seen += decoder.decode(chunk.value)
    }
    assert.match(seen, /"changed"/)
    abort.abort()

    // skills carry the runtime block with the bound data directory
    const provider = (host.providers[0] as () => SkillProviderLike)()
    const list = await provider.list()
    assert.equal(list.length, 4)
    const got = await provider.get(list[0] as (typeof list)[number], {})
    assert.ok(got?.content.includes(dir), 'skill content embeds the data dir')
    assert.ok(got?.content.includes('"operator": "host-op"'))
  } finally {
    host.dispose()
    await rm(dir, { recursive: true, force: true })
  }
})
