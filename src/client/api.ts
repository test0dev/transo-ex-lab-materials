/** Fetch + SSE helpers for the lab routes (work over browser HTTP and the Electron fetch bridge). */
import { ROUTES, type CommandEnvelope, type InfoResponse, type LabSseEvent } from '../shared/protocol.ts'

export interface CallError {
  code: string
  message: string
}

export type CallResult<T> = { ok: true; data: T } | { ok: false; error: CallError }

/**
 * Run one lab command through the host route.
 * @param command - registry key such as `samples.list`.
 * @param params - command parameters.
 * @param operator - audit label for this call.
 * @param signal - optional abort signal.
 * @returns the unwrapped data or a structured error; network failures become `io` errors.
 */
export async function callCommand<T>(command: string, params: Record<string, unknown>, operator: string, signal?: AbortSignal): Promise<CallResult<T>> {
  try {
    const response = await fetch(ROUTES.command, {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'content-type': 'application/json', accept: 'application/json' },
      body: JSON.stringify({ command, params, operator }),
      signal: signal ?? null,
    })
    const text = await response.text()
    let envelope: CommandEnvelope<T> | undefined
    try {
      envelope = JSON.parse(text) as CommandEnvelope<T>
    } catch {
      envelope = undefined
    }
    if (envelope === undefined) return { ok: false, error: { code: 'io', message: `HTTP ${String(response.status)}` } }
    if (envelope.ok) return { ok: true, data: envelope.data as T }
    return { ok: false, error: envelope.error ?? { code: 'internal', message: `HTTP ${String(response.status)}` } }
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') return { ok: false, error: { code: 'aborted', message: 'aborted' } }
    return { ok: false, error: { code: 'io', message: error instanceof Error ? error.message : String(error) } }
  }
}

export async function fetchInfo(signal?: AbortSignal): Promise<InfoResponse | undefined> {
  try {
    const response = await fetch(ROUTES.info, { credentials: 'same-origin', signal: signal ?? null })
    return response.ok ? await response.json() as InfoResponse : undefined
  } catch {
    return undefined
  }
}

/** Read the SSE stream until it ends or aborts; resolves when the stream closes. */
export async function consumeEvents(signal: AbortSignal, onEvent: (event: LabSseEvent) => void): Promise<void> {
  const response = await fetch(ROUTES.events, { credentials: 'same-origin', headers: { accept: 'text/event-stream' }, signal })
  if (!response.ok || response.body === null) throw new Error(`events HTTP ${String(response.status)}`)
  const reader = response.body.getReader()
  const decoder = new TextDecoder()
  let buffer = ''
  try {
    for (;;) {
      const { value, done } = await reader.read()
      if (done) break
      buffer += decoder.decode(value, { stream: true })
      let boundary = buffer.indexOf('\n\n')
      while (boundary !== -1) {
        const frame = buffer.slice(0, boundary)
        buffer = buffer.slice(boundary + 2)
        const data = frame.split(/\r?\n/).filter(line => line.startsWith('data:')).map(line => line.slice(5).trimStart()).join('\n')
        if (data !== '') {
          try {
            onEvent(JSON.parse(data) as LabSseEvent)
          } catch { /* malformed frame */ }
        }
        boundary = buffer.indexOf('\n\n')
      }
    }
  } finally {
    await reader.cancel().catch(() => undefined)
  }
}
