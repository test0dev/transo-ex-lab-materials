/** Field builders that adapt to the configured reference data (projects, people). */
import { L } from './i18n.ts'
import type { Schema } from './model.ts'
import type { FormField } from './ui.tsx'

const NONE = { value: '', label: '—' }

/** Project picker when projects are configured, free text otherwise. */
export function projectField(schema: Schema | undefined, extra: Partial<FormField> = {}): FormField {
  const projects = schema?.projects ?? []
  const base: FormField = { key: 'project', label: L('项目', 'Project') }
  if (projects.length === 0) return { ...base, ...extra }
  return { ...base, kind: 'select', options: [NONE, ...projects.map(p => ({ value: p, label: p }))], ...extra }
}

/** Person picker when people are configured, free text otherwise. */
export function personField(schema: Schema | undefined, key: string, label: string, extra: Partial<FormField> = {}): FormField {
  const people = schema?.people ?? []
  const base: FormField = { key, label }
  if (people.length === 0) return { ...base, ...extra }
  return { ...base, kind: 'select', options: [NONE, ...people.map(p => ({ value: p, label: p }))], ...extra }
}

export function tagsOf(v: unknown): string {
  return Array.isArray(v) ? v.join(', ') : ''
}
