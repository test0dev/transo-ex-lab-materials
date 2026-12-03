import { SAMPLE_TYPE_ICONS, type SampleTypeIcon } from './enums.ts'
import { invalid } from './errors.ts'
import type { LabStore } from './store.ts'

export type FieldType = 'text' | 'number' | 'date' | 'select' | 'bool'

export interface FieldDef {
  key: string
  label: string
  type: FieldType
  required?: boolean
  options?: string[]
  unit?: string
}

export interface SampleTypeDef {
  label: string
  icon?: SampleTypeIcon
  fields: FieldDef[]
}

export interface CustomFieldsConfig {
  sampleTypes: Record<string, SampleTypeDef>
  material: FieldDef[]
  batch: FieldDef[]
  document: FieldDef[]
  equipment: FieldDef[]
}

export type CustomScope = 'material' | 'batch' | 'document' | 'equipment'

const text = (key: string, label: string): FieldDef => ({ key, label, type: 'text' })
const date = (key: string, label: string): FieldDef => ({ key, label, type: 'date' })
const num = (key: string, label: string, unit?: string): FieldDef => ({ key, label, type: 'number', ...(unit === undefined ? {} : { unit }) })
const pick = (key: string, label: string, options: string[]): FieldDef => ({ key, label, type: 'select', options })

/** Ready-made sample types and fields; every field is optional so registering stays quick. */
export const PRESET_CUSTOM_FIELDS: CustomFieldsConfig = {
  sampleTypes: {
    general: { label: '通用', icon: 'archive', fields: [] },
    serum: { label: '血清', icon: 'inspect', fields: [num('volume', '体积', 'mL'), pick('hemolysis', '溶血情况', ['无', '轻度', '中度', '重度']), date('collectedAt', '采集日期')] },
    plasma: { label: '血浆', icon: 'gauge', fields: [num('volume', '体积', 'mL'), pick('anticoagulant', '抗凝剂', ['EDTA', '肝素', '枸橼酸钠']), date('collectedAt', '采集日期')] },
    tissue: { label: '组织', icon: 'tree', fields: [text('species', '物种'), text('organ', '器官'), pick('preservation', '保存方式', ['液氮', '-80℃', '福尔马林', 'RNAlater']), date('collectedAt', '采集日期')] },
    cell: { label: '细胞', icon: 'globe', fields: [text('cellLine', '细胞系'), num('passage', '代次'), num('cellCount', '细胞数', '万'), text('medium', '培养基')] },
    dna: { label: 'DNA', icon: 'branch', fields: [num('concentration', '浓度', 'ng/µL'), num('volume', '体积', 'µL'), num('purity', '纯度 A260/280')] },
    rna: { label: 'RNA', icon: 'list', fields: [num('concentration', '浓度', 'ng/µL'), num('volume', '体积', 'µL'), num('rin', 'RIN')] },
    protein: { label: '蛋白', icon: 'data', fields: [num('concentration', '浓度', 'mg/mL'), num('volume', '体积', 'µL'), text('buffer', '缓冲液')] },
  },
  material: [text('casNo', 'CAS 号'), pick('hazardClass', '危险类别', ['无', '易燃', '腐蚀', '有毒', '氧化', '易制毒']), pick('storageCondition', '储存条件', ['常温', '2-8℃', '-20℃', '-80℃', '避光'])],
  batch: [num('purity', '纯度', '%'), text('coaNo', '质检单号')],
  document: [text('usage', '用途')],
  equipment: [text('assetNo', '资产编号'), date('calibrationDue', '校准到期'), num('calibrationCycle', '校准周期', '月')],
}

export const DEFAULT_CUSTOM_FIELDS: CustomFieldsConfig = PRESET_CUSTOM_FIELDS

/** Keyword (matched against the type key, lower-cased) to icon, for types saved before icons existed. */
const ICON_BY_KEYWORD: [string, SampleTypeIcon][] = [
  ['general', 'archive'], ['serum', 'inspect'], ['plasma', 'gauge'], ['tissue', 'tree'], ['cell', 'globe'],
  ['plasmid', 'shield'], ['dna', 'branch'], ['rna', 'list'], ['protein', 'data'], ['antibody', 'goal'],
]

/** The icon a sample type shows when none is configured: by well-known name, otherwise a stable pick from its key. */
export function defaultTypeIcon(key: string): SampleTypeIcon {
  const k = key.toLowerCase()
  const hit = ICON_BY_KEYWORD.find(([word]) => k.includes(word))
  if (hit !== undefined) return hit[1]
  let h = 0
  for (const ch of k) h = (h * 31 + ch.charCodeAt(0)) >>> 0
  const pool = SAMPLE_TYPE_ICONS.filter(i => i !== 'archive')
  return pool[h % pool.length] as SampleTypeIcon
}

/** Add the preset types and fields missing from `current`; nothing existing is changed or removed. */
export function mergePresets(current: CustomFieldsConfig): CustomFieldsConfig {
  const missing = (have: readonly FieldDef[], want: readonly FieldDef[]): FieldDef[] => [...have, ...want.filter(w => !have.some(h => h.key === w.key))]
  const sampleTypes: Record<string, SampleTypeDef> = { ...current.sampleTypes }
  for (const [key, preset] of Object.entries(PRESET_CUSTOM_FIELDS.sampleTypes)) {
    const have = sampleTypes[key]
    sampleTypes[key] = have === undefined
      ? preset
      : { ...have, ...(have.icon === undefined && preset.icon !== undefined ? { icon: preset.icon } : {}), fields: missing(have.fields, preset.fields) }
  }
  return {
    sampleTypes,
    material: missing(current.material, PRESET_CUSTOM_FIELDS.material),
    batch: missing(current.batch, PRESET_CUSTOM_FIELDS.batch),
    document: missing(current.document, PRESET_CUSTOM_FIELDS.document),
    equipment: missing(current.equipment, PRESET_CUSTOM_FIELDS.equipment),
  }
}

const FIELD_TYPES: readonly FieldType[] = ['text', 'number', 'date', 'select', 'bool']
const KEY_RE = /^[A-Za-z][A-Za-z0-9_]*$/

export function validateFieldDefs(defs: unknown, where: string): FieldDef[] {
  if (!Array.isArray(defs)) return invalid(`${where}: fields must be an array`)
  const seen = new Set<string>()
  return defs.map((raw, i) => {
    if (typeof raw !== 'object' || raw === null) return invalid(`${where}[${String(i)}]: field must be an object`)
    const d = raw as Record<string, unknown>
    const key = typeof d.key === 'string' ? d.key : ''
    if (!KEY_RE.test(key)) return invalid(`${where}[${String(i)}]: invalid field key "${key}"`)
    if (seen.has(key)) return invalid(`${where}: duplicate field key "${key}"`)
    seen.add(key)
    const type = d.type as FieldType
    if (!FIELD_TYPES.includes(type)) return invalid(`${where}.${key}: type must be one of ${FIELD_TYPES.join(', ')}`)
    const options = Array.isArray(d.options) ? d.options.map(String) : undefined
    if (type === 'select' && (options === undefined || options.length === 0)) return invalid(`${where}.${key}: select needs options`)
    return {
      key,
      label: typeof d.label === 'string' && d.label !== '' ? d.label : key,
      type,
      ...(d.required === true ? { required: true } : {}),
      ...(options !== undefined ? { options } : {}),
      ...(typeof d.unit === 'string' && d.unit !== '' ? { unit: d.unit } : {}),
    }
  })
}

export function validateCustomFieldsConfig(raw: unknown): CustomFieldsConfig {
  if (typeof raw !== 'object' || raw === null) return invalid('custom-fields config must be an object')
  const c = raw as Record<string, unknown>
  const typesRaw = c.sampleTypes ?? DEFAULT_CUSTOM_FIELDS.sampleTypes
  if (typeof typesRaw !== 'object' || typesRaw === null || Array.isArray(typesRaw)) return invalid('sampleTypes must be an object')
  const sampleTypes: Record<string, SampleTypeDef> = {}
  for (const [key, value] of Object.entries(typesRaw as Record<string, unknown>)) {
    if (!KEY_RE.test(key)) return invalid(`invalid sample type key "${key}"`)
    const v = (value ?? {}) as Record<string, unknown>
    const icon = SAMPLE_TYPE_ICONS.find(i => i === v.icon) ?? defaultTypeIcon(key)
    sampleTypes[key] = {
      label: typeof v.label === 'string' && v.label !== '' ? v.label : key,
      icon,
      fields: validateFieldDefs(v.fields ?? [], `sampleTypes.${key}`),
    }
  }
  if (Object.keys(sampleTypes).length === 0) sampleTypes.general = { label: '通用', icon: 'archive', fields: [] }
  return {
    sampleTypes,
    material: validateFieldDefs(c.material ?? [], 'material'),
    batch: validateFieldDefs(c.batch ?? [], 'batch'),
    document: validateFieldDefs(c.document ?? [], 'document'),
    equipment: validateFieldDefs(c.equipment ?? [], 'equipment'),
  }
}

export async function loadCustomFields(store: LabStore): Promise<CustomFieldsConfig> {
  const raw = await store.getConfig<unknown>('custom-fields', DEFAULT_CUSTOM_FIELDS)
  return validateCustomFieldsConfig(raw)
}

export function coerceFields(defs: readonly FieldDef[], input: Record<string, unknown>, existing: Record<string, unknown> = {}): Record<string, unknown> {
  const out: Record<string, unknown> = { ...existing }
  const known = new Set(defs.map(d => d.key))
  for (const key of Object.keys(input)) {
    if (!known.has(key)) return invalid(`unknown custom field "${key}"`)
  }
  for (const d of defs) {
    if (!(d.key in input)) continue
    const v = input[d.key]
    if (v === null || v === '' || v === undefined) {
      delete out[d.key]
      continue
    }
    switch (d.type) {
      case 'text':
        out[d.key] = String(v)
        break
      case 'number': {
        const n = typeof v === 'number' ? v : Number(v)
        if (!Number.isFinite(n)) return invalid(`field "${d.key}" must be a number`)
        out[d.key] = n
        break
      }
      case 'date': {
        const s = String(v)
        if (Number.isNaN(Date.parse(s))) return invalid(`field "${d.key}" must be a date`)
        out[d.key] = s
        break
      }
      case 'select': {
        const s = String(v)
        if (!(d.options ?? []).includes(s)) return invalid(`field "${d.key}" must be one of: ${(d.options ?? []).join(', ')}`)
        out[d.key] = s
        break
      }
      case 'bool':
        out[d.key] = v === true || v === 'true' || v === '1' || v === 1
        break
    }
  }
  for (const d of defs) {
    if (d.required === true && (out[d.key] === undefined)) return invalid(`field "${d.key}" is required`)
  }
  return out
}
