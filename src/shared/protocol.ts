export const PACKAGE_ID = '@transo/transo-lab-materials'
export const API_PREFIX = '/api/transo-lab-materials'

export const ROUTES = {
  command: `${API_PREFIX}/cmd`,
  info: `${API_PREFIX}/info`,
  events: `${API_PREFIX}/events`,
} as const

export interface CommandRequest {
  command: string
  params?: Record<string, unknown>
  operator?: string
}

export interface CommandEnvelope<T = unknown> {
  ok: boolean
  data?: T
  error?: { code: string; message: string }
}

export interface InfoResponse {
  dataDir: string
  cli: string
  node: string
  operator: string
  skills: string[]
}

export type LabSseEvent = { type: 'hello' } | { type: 'changed' }
