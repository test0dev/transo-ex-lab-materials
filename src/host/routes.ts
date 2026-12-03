import { execute } from '../core/lab.ts'
import type { LabStore } from '../core/store.ts'
import { ROUTES, type CommandRequest, type InfoResponse, type LabSseEvent } from '../shared/protocol.ts'

export interface FetchRegistration {
  path: string
  methods: readonly ('GET' | 'POST')[]
  requestBody: 'buffered'
  fetch: (request: Request) => Promise<Response>
}

export interface HostConnectionLike {
  fetch: { register(route: FetchRegistration): () => unknown }
}

const SSE_HEARTBEAT_MS = 15_000
const encoder = new TextEncoder()

function json(payload: unknown, status = 200): Response {
  return Response.json(payload, { status, headers: { 'cache-control': 'no-store' } })
}

function sse(requestSignal: AbortSignal, pluginSignal: AbortSignal, subscribe: (send: (e: LabSseEvent) => void) => () => void): Response {
  const combined = AbortSignal.any([requestSignal, pluginSignal])
  let cleanup: (() => void) | undefined
  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      let closed = false
      let heartbeat: NodeJS.Timeout | undefined
      const close = (): void => {
        if (closed) return
        closed = true
        if (heartbeat !== undefined) clearInterval(heartbeat)
        cleanup?.()
        try {
          controller.close()
        } catch { /* already closed */ }
      }
      const send = (e: LabSseEvent): void => {
        if (closed) return
        try {
          controller.enqueue(encoder.encode(`data: ${JSON.stringify(e)}\n\n`))
        } catch {
          close()
        }
      }
      if (combined.aborted) {
        close()
        return
      }
      combined.addEventListener('abort', close, { once: true })
      heartbeat = setInterval(() => {
        try {
          controller.enqueue(encoder.encode(': ping\n\n'))
        } catch {
          close()
        }
      }, SSE_HEARTBEAT_MS)
      heartbeat.unref()
      send({ type: 'hello' })
      cleanup = subscribe(send)
    },
    cancel() {
      cleanup?.()
    },
  })
  return new Response(stream, {
    status: 200,
    headers: { 'content-type': 'text/event-stream; charset=utf-8', 'cache-control': 'no-cache, no-transform', connection: 'keep-alive' },
  })
}

export interface RouteDeps {
  store: LabStore
  defaultOperator: string
  info: () => InfoResponse
  signal: AbortSignal
}

export function registerRoutes(connection: HostConnectionLike, deps: RouteDeps): () => void {
  const disposers: (() => unknown)[] = []
  const subscribers = new Set<(e: LabSseEvent) => void>()
  let stopWatch: (() => void) | undefined
  const ensureWatch = (): void => {
    stopWatch ??= deps.store.watch(() => { for (const s of subscribers) s({ type: 'changed' }) })
  }
  const mount = (path: string, methods: readonly ('GET' | 'POST')[], handler: (request: Request) => Promise<Response>): void => {
    disposers.push(connection.fetch.register({
      path, methods, requestBody: 'buffered',
      fetch: async request => {
        try {
          return await handler(request)
        } catch (error) {
          return json({ ok: false, error: { code: 'internal', message: error instanceof Error ? error.message : String(error) } }, 500)
        }
      },
    }))
  }

  mount(ROUTES.command, ['POST'], async request => {
    let body: CommandRequest
    try {
      body = await request.json() as CommandRequest
    } catch {
      return json({ ok: false, error: { code: 'invalid', message: 'request body is not valid JSON' } }, 400)
    }
    if (typeof body.command !== 'string' || body.command === '') {
      return json({ ok: false, error: { code: 'invalid', message: 'command is required' } }, 400)
    }
    const operator = typeof body.operator === 'string' && body.operator.trim() !== '' ? body.operator.trim() : deps.defaultOperator
    return json(await execute({ store: deps.store, operator }, body.command, body.params ?? {}))
  })

  mount(ROUTES.info, ['GET'], async () => json(deps.info()))

  mount(ROUTES.events, ['GET'], async request => {
    ensureWatch()
    return sse(request.signal, deps.signal, send => {
      subscribers.add(send)
      return () => { subscribers.delete(send) }
    })
  })

  return () => {
    stopWatch?.()
    subscribers.clear()
    for (const d of disposers) void Promise.resolve(d()).catch(() => undefined)
  }
}
