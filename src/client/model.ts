/** Shared client model: the LabApi handed to every view, the schema payload and the query hook. */
import { useCallback, useEffect, useRef, useState } from 'react'
import type { CustomFieldsConfig, FieldDef } from '../core/fields.ts'
import { callCommand, type CallError, type CallResult } from './api.ts'
import { errorLead } from './i18n.ts'

export interface Schema {
  customFields: CustomFieldsConfig
  people: string[]
  projects: string[]
}

export interface LabApi {
  /** Bumped whenever the data directory changes (SSE or own writes); views refetch on change. */
  readonly rev: number
  readonly operator: string
  readonly schema: Schema | undefined
  /** Run a command and return the raw result; the caller shows errors in place. */
  exec<T>(command: string, params?: Record<string, unknown>): Promise<CallResult<T>>
  /** Run a write command; errors and the success text surface as a toast. Returns the data on success. */
  act<T>(command: string, params?: Record<string, unknown>, success?: string): Promise<T | undefined>
  toast(text: string): void
}

export function formatError(error: CallError): string {
  return `${errorLead(error.code)}: ${error.message}`
}

export interface QueryState<T> {
  data: T | undefined
  error: CallError | undefined
  loading: boolean
  reload: () => void
}

/**
 * Fetch a read command and keep it fresh as `lab.rev` changes. Previous data stays visible during refetch.
 * @param lab - the shared api.
 * @param command - read command key.
 * @param params - parameters; `undefined` skips the fetch.
 */
export function useQuery<T>(lab: LabApi, command: string, params: Record<string, unknown> | undefined): QueryState<T> {
  const key = JSON.stringify(params ?? null)
  const [data, setData] = useState<T | undefined>(undefined)
  const [error, setError] = useState<CallError | undefined>(undefined)
  const [loading, setLoading] = useState(params !== undefined)
  const [tick, setTick] = useState(0)
  const operator = useRef(lab.operator)
  operator.current = lab.operator

  useEffect(() => {
    if (params === undefined) {
      setLoading(false)
      return undefined
    }
    const controller = new AbortController()
    void callCommand<T>(command, params, operator.current, controller.signal).then(result => {
      if (controller.signal.aborted) return
      if (result.ok) {
        setData(result.data)
        setError(undefined)
      } else {
        setError(result.error)
      }
      setLoading(false)
    })
    return () => { controller.abort() }
    // `key` stands in for the params object; command/rev/tick are the refetch triggers.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [command, key, lab.rev, tick])

  const reload = useCallback(() => { setTick(n => n + 1) }, [])
  return { data, error, loading, reload }
}

export interface Page<T> {
  items: T[]
  total: number
}

/** Custom field definitions that apply to a sample type. */
export function sampleFieldDefs(schema: Schema | undefined, type: string | undefined): FieldDef[] {
  const types = schema?.customFields.sampleTypes ?? {}
  return types[type ?? 'general']?.fields ?? []
}
