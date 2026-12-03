/** Layout compositions of Transo Reasona primitives shared by every view. No visual style is defined here. */
import { useContext, useEffect, useState, type KeyboardEvent, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import type { FieldDef } from '../core/fields.ts'
import { barcodeSvg, qrSvg, printLabels, type LabelSpec } from './labels.ts'
import { L, actionLabel, anyStatusLabel, formatDateTime } from './i18n.ts'
import { Button, Checkbox, Input, Menu, Modal, StateDot, Tag, icon, ICON, type TagTone } from './primitives.ts'
import { ActiveContext, LayoutContext } from './layout.ts'
import { IconPalette } from './type-icons.tsx'
import css from './ui.module.css'

export const cx = (...names: (string | false | undefined)[]): string => names.filter(Boolean).join(' ')

export const S = css

export function Loading(): ReactNode {
  return <div className={css.center} role="status" aria-label={L('加载中', 'Loading')}><StateDot state="ongoing" size={16} /></div>
}

export function Empty({ text }: { text: string }): ReactNode {
  return <div className={css.center}>{text}</div>
}

export function Notice({ text, action, onAction }: { text: string; action?: string; onAction?: () => void }): ReactNode {
  return (
    <div className={css.notice} role="alert">
      <span className={css.noticeText}>{text}</span>
      {action !== undefined && onAction !== undefined && <Button size="sm" variant="outline" onClick={onAction}>{action}</Button>}
    </div>
  )
}

export function Section({ title, actions, children }: { title: string; actions?: ReactNode; children: ReactNode }): ReactNode {
  return (
    <section className={css.section}>
      <div className={css.sectionHead}>
        <span className={css.sectionTitle}>{title}</span>
        {actions !== undefined && <span className={css.actions}>{actions}</span>}
      </div>
      {children}
    </section>
  )
}

export function Row({ title, meta, end, onClick, lead, glyph, label }: {
  title: ReactNode
  meta?: ReactNode
  end?: ReactNode
  lead?: ReactNode
  /** Leading icon of a list row, as on the Tasks page. */
  glyph?: ReactNode
  onClick?: () => void
  label?: string
}): ReactNode {
  const body = (
    <>
      {lead !== undefined && <span className={css.checkCell} onClick={event => { event.stopPropagation() }}>{lead}</span>}
      {glyph !== undefined && <span className={css.rowGlyph} aria-hidden="true">{glyph}</span>}
      <span className={css.rowMain} title={[title, meta].filter((x): x is string => typeof x === 'string' && x !== '').join('  ·  ') || undefined}>
        <span className={cx(css.rowTitle, (meta === undefined || meta === '') && css.rowTitleOnly)}>{title}</span>
        {meta !== undefined && meta !== '' && <span className={css.rowMeta}>{meta}</span>}
      </span>
      {end !== undefined && (
        <span
          className={css.rowEnd}
          onClick={event => { if (event.target instanceof Element && event.target.closest('button') !== null) event.stopPropagation() }}
        >
          {end}
        </span>
      )}
    </>
  )
  if (onClick === undefined) return <div className={css.row}>{body}</div>
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>): void => {
    if (event.target !== event.currentTarget) return
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      onClick()
    }
  }
  return (
    <div className={cx(css.row, css.rowButton)} role="button" tabIndex={0} aria-label={label} onClick={onClick} onKeyDown={onKeyDown}>
      {body}
    </div>
  )
}

/** Filter chips: the Tasks page's borderless 28px capsules, the selected one on the hover fill. */
export function FilterTabs<T extends string>({ value, options, onChange, label }: {
  value: T
  options: readonly { value: T; label: ReactNode }[]
  onChange: (value: T) => void
  label: string
}): ReactNode {
  return (
    <div className={css.filterTabs} role="group" aria-label={label}>
      {options.map(o => (
        <button
          key={o.value}
          type="button"
          className={cx(css.filterTab, value === o.value && css.filterTabActive)}
          aria-pressed={value === o.value}
          onClick={() => { onChange(o.value) }}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}

/** The Tasks page's search field: a 36px hairline box around the Input primitive, with an inline clear button. */
export function SearchField({ value, onChange, placeholder, label, onEnter, more }: {
  value: string
  onChange: (value: string) => void
  placeholder: string
  label: string
  onEnter?: () => void
  /** Trailing control beside the field (a MoreMenu). */
  more?: ReactNode
}): ReactNode {
  return (
    <div className={css.searchRow}>
    <div className={css.searchField}>
      <Input
        type="search"
        icon={icon(ICON.search, 14)}
        aria-label={label}
        placeholder={placeholder}
        value={value}
        onChange={event => { onChange(event.currentTarget.value) }}
        onKeyDown={event => { if (onEnter !== undefined && event.key === 'Enter' && !event.nativeEvent.isComposing) onEnter() }}
      />
      {value !== '' && (
        <Button size="sm" variant="ghost" className={css.searchClear} aria-label={L('清除', 'Clear')} icon={icon(ICON.close, 14)} onClick={() => { onChange('') }} />
      )}
    </div>
    {more}
    </div>
  )
}

/**
 * The view's one creation action: in the page it sits in the heading beside the title (as on the Tasks page);
 * in the sidebar pane it leads the view on its own right-aligned line.
 */
export function PrimaryAction({ label, onClick }: { label: string; onClick: () => void }): ReactNode {
  const layout = useContext(LayoutContext)
  const active = useContext(ActiveContext)
  const button = (
    <Button variant="primary" size="sm" className={css.headerAction} icon={icon(ICON.plus, 13)} onClick={onClick}>{label}</Button>
  )
  if (!layout.page) return <div className={css.paneAction}>{button}</div>
  if (!active || layout.actionHost === null) return null
  return createPortal(button, layout.actionHost)
}

/**
 * The open record. In the page it fills the right-hand column beside the list (as the Tasks page's detail);
 * in the narrow sidebar pane it is a dialog.
 */
export function DetailShell({ title, description, onClose, children }: {
  title: string
  description?: string | undefined
  onClose: () => void
  children: ReactNode
}): ReactNode {
  const layout = useContext(LayoutContext)
  const active = useContext(ActiveContext)
  const inPage = layout.page && layout.detailHost !== null
  const { setDetailOpen } = layout
  useEffect(() => {
    if (!inPage || !active) return undefined
    setDetailOpen(true)
    return () => { setDetailOpen(false) }
  }, [inPage, active, setDetailOpen])
  if (!inPage) {
    return <Modal open title={title} {...(description === undefined ? {} : { description })} closeLabel={L('关闭', 'Close')} onClose={onClose}>{children}</Modal>
  }
  if (!active || layout.detailHost === null) return null
  return createPortal(
    <section
      className={css.detail}
      aria-label={title}
      onKeyDown={event => {
        if (event.key === 'Escape' && !event.defaultPrevented) {
          event.preventDefault()
          onClose()
        }
      }}
    >
      <div className={css.detailBar}>
        <Button variant="ghost" size="sm" className={css.detailIconButton} aria-label={L('关闭', 'Close')} icon={icon(ICON.close, 14)} onClick={onClose} />
      </div>
      <div className={css.detailScroll}>
        <div className={css.detailHeader}>
          <h2 className={css.detailTitle}>{title}</h2>
          {description !== undefined && <div className={css.detailDescription}>{description}</div>}
        </div>
        {children}
      </div>
    </section>,
    layout.detailHost,
  )
}

export function Kv({ rows }: { rows: [string, ReactNode][] }): ReactNode {
  const visible = rows.filter(([, v]) => v !== undefined && v !== '' && v !== null)
  return (
    <div className={css.kv}>
      {visible.map(([k, v]) => (
        <span key={k} className={css.kvPair}>
          <span className={css.kvKey}>{k}</span>
          <span className={css.kvValue}>{v}</span>
        </span>
      ))}
    </div>
  )
}

export function statusTone(status: string): TagTone {
  switch (status) {
    case 'in_stock': case 'available': case 'completed': case 'approved': case 'active': case 'pass': case 'done': return 'success'
    case 'dispensed': case 'in_use': case 'executing': case 'in_transit': case 'assigned': case 'reviewing': case 'reported': return 'info'
    case 'maintenance': case 'returned': case 'rejected': case 'pending': case 'urgent': return 'warning'
    case 'discarded': case 'retired': case 'cancelled': case 'fail': case 'expired': case 'scrapped': return 'danger'
    default: return 'neutral'
  }
}

export function StatusTag({ status, label }: { status: string; label: string }): ReactNode {
  return <Tag tone={statusTone(status)}>{label}</Tag>
}

export interface Option {
  value: string
  label: string
}

const EMPTY = '__empty'

export function SelectMenu({ value, options, onChange, label, placeholder, disabled }: {
  value: string
  options: readonly Option[]
  onChange: (value: string) => void
  label: string
  placeholder?: string
  disabled?: boolean
}): ReactNode {
  const [open, setOpen] = useState(false)
  const current = options.find(o => o.value === value)
  const shown = current?.label ?? placeholder ?? L('请选择', 'Select')
  return (
    <Menu
      open={open}
      portal
      dense
      selectedId={value === '' ? EMPTY : value}
      onClose={() => { setOpen(false) }}
      onSelect={id => { onChange(id === EMPTY ? '' : id); setOpen(false) }}
      items={options.map(o => ({ id: o.value === '' ? EMPTY : o.value, label: o.label }))}
      anchor={(
        <Button
          variant="outline"
          size="sm"
          disabled={disabled}
          aria-label={label}
          aria-haspopup="listbox"
          aria-expanded={open}
          onClick={() => { setOpen(o => !o) }}
        >
          {shown}
        </Button>
      )}
    />
  )
}

/** The Tasks page's "more" control beside the search field: a 36px outlined ellipsis button with a menu. */
export function MoreMenu({ label, items, onSelect }: {
  label: string
  items: { id: string; label: string; danger?: boolean; disabled?: boolean }[]
  onSelect: (id: string) => void
}): ReactNode {
  const [open, setOpen] = useState(false)
  return (
    <Menu
      open={open}
      portal
      dense
      align="end"
      onClose={() => { setOpen(false) }}
      onSelect={id => { setOpen(false); onSelect(id) }}
      items={items}
      anchor={<Button variant="outline" className={css.catalogMore} aria-label={label} aria-haspopup="menu" aria-expanded={open} icon={icon(ICON.more, 16)} onClick={() => { setOpen(o => !o) }} />}
    />
  )
}

/** Small "more actions" menu used on dense rows. */
export function ActionMenu({ label, items, onSelect }: {
  label: string
  items: { id: string; label: string; danger?: boolean; disabled?: boolean }[]
  onSelect: (id: string) => void
}): ReactNode {
  const [open, setOpen] = useState(false)
  return (
    <Menu
      open={open}
      portal
      dense
      align="end"
      onClose={() => { setOpen(false) }}
      onSelect={id => { setOpen(false); onSelect(id) }}
      items={items}
      anchor={<Button variant="ghost" size="sm" aria-label={label} aria-haspopup="menu" aria-expanded={open} icon={icon(ICON.more, 16)} onClick={() => { setOpen(o => !o) }} />}
    />
  )
}

export function Timeline({ events }: { events: { id: string; ts: string; action: string; operator: string; fromStatus?: string | undefined; toStatus?: string | undefined; toLocation?: string | undefined; note?: string | undefined }[] }): ReactNode {
  if (events.length === 0) return <Empty text={L('暂无记录', 'No records yet')} />
  return (
    <div className={css.list}>
      {events.map(e => (
        <div key={e.id} className={css.timelineItem}>
          <div className={css.timelineHead}>
            <span>{actionLabel(e.action)}</span>
            {e.toStatus !== undefined && <span className={css.timelineTime}>{e.fromStatus === undefined ? anyStatusLabel(e.toStatus) : `${anyStatusLabel(e.fromStatus)} → ${anyStatusLabel(e.toStatus)}`}</span>}
            {e.toLocation !== undefined && <span className={css.timelineTime}>{e.toLocation}</span>}
          </div>
          <div className={css.timelineTime}>{formatDateTime(e.ts)} · {e.operator}</div>
          {e.note !== undefined && e.note !== '' && <div className={css.timelineNote}>{e.note}</div>}
        </div>
      ))}
    </div>
  )
}

/* ------------------------------------------------------------------ forms */

export type FieldKind = 'text' | 'number' | 'date' | 'datetime' | 'select' | 'bool' | 'icons'
export type FormValue = string | boolean

export interface FormField {
  key: string
  label: string
  kind?: FieldKind
  options?: readonly Option[]
  required?: boolean
  initial?: FormValue
  hint?: string
  placeholder?: string
  wide?: boolean
}

export type FormValues = Record<string, FormValue>

export function defaultValue(f: FormField): FormValue {
  return f.initial ?? (f.kind === 'bool' ? false : f.kind === 'select' ? f.options?.[0]?.value ?? '' : '')
}

/** Current value of every field: edited value when present, otherwise its default. */
export function resolveValues(fields: readonly FormField[], values: FormValues): FormValues {
  const out: FormValues = {}
  for (const f of fields) out[f.key] = values[f.key] ?? defaultValue(f)
  return out
}

/** Convert form values to command params: empty strings are dropped, `f.` / `d.` prefixed keys nest under `fields` / `docFields`. */
export function formParams(values: FormValues, fields: readonly FormField[]): Record<string, unknown> {
  const params: Record<string, unknown> = {}
  const nested: Record<string, Record<string, unknown>> = {}
  for (const f of fields) {
    const raw = values[f.key]
    let value: unknown
    if (typeof raw === 'boolean') value = raw
    else {
      const text = (raw ?? '').trim()
      if (text === '') continue
      value = f.kind === 'number' ? Number(text) : f.kind === 'datetime' ? new Date(text).toISOString() : text
    }
    const nest = f.key.startsWith('f.') ? 'fields' : f.key.startsWith('d.') ? 'docFields' : undefined
    if (nest === undefined) params[f.key] = value
    else (nested[nest] ??= {})[f.key.slice(2)] = value
  }
  for (const [k, v] of Object.entries(nested)) params[k] = v
  return params
}

/** Form fields for a list of custom field definitions (keys prefixed so formParams nests them). */
export function customFormFields(defs: readonly FieldDef[], prefix: 'f.' | 'd.', current?: Record<string, unknown>): FormField[] {
  return defs.map(d => {
    const base: FormField = {
      key: `${prefix}${d.key}`,
      label: d.unit === undefined ? d.label : `${d.label} (${d.unit})`,
      required: d.required === true,
    }
    const cur = current?.[d.key]
    if (d.type === 'select') return { ...base, kind: 'select', options: [{ value: '', label: '—' }, ...(d.options ?? []).map(o => ({ value: o, label: o }))], initial: typeof cur === 'string' ? cur : '' }
    if (d.type === 'bool') return { ...base, kind: 'bool', initial: cur === true }
    const kind: FieldKind = d.type === 'number' ? 'number' : d.type === 'date' ? 'date' : 'text'
    return { ...base, kind, initial: cur === undefined || cur === null ? '' : String(cur) }
  })
}

export function FormModal({ title, description, fields: fieldSource, submitLabel, onSubmit, onClose, children }: {
  title: string
  description?: string
  /** Static fields, or a function of the current values for forms whose fields depend on a choice. */
  fields: readonly FormField[] | ((values: FormValues) => readonly FormField[])
  submitLabel: string
  /** Resolve with an error message to keep the dialog open, or undefined on success. */
  onSubmit: (values: FormValues, fields: readonly FormField[]) => Promise<string | undefined>
  onClose: () => void
  children?: ReactNode
}): ReactNode {
  const [edited, setValues] = useState<FormValues>({})
  const fields = typeof fieldSource === 'function' ? fieldSource(edited) : fieldSource
  const values = resolveValues(fields, edited)
  const [error, setError] = useState<string | undefined>(undefined)
  const [busy, setBusy] = useState(false)
  const missing = fields.some(f => f.required === true && f.kind !== 'bool' && String(values[f.key] ?? '').trim() === '')

  const set = (key: string, value: FormValue): void => { setValues(v => ({ ...v, [key]: value })) }
  const submit = async (): Promise<void> => {
    if (busy || missing) return
    setBusy(true)
    setError(undefined)
    const message = await onSubmit(values, fields)
    setBusy(false)
    if (message === undefined) onClose()
    else setError(message)
  }
  const onEnter = (event: KeyboardEvent<HTMLInputElement>): void => {
    if (event.key === 'Enter' && !event.nativeEvent.isComposing) {
      event.preventDefault()
      void submit()
    }
  }

  const control = (f: FormField): ReactNode => {
    const value = values[f.key]
    const kind = f.kind ?? 'text'
    if (kind === 'bool') return <Checkbox checked={value === true} label={f.label} onChange={next => { set(f.key, next) }} />
    if (kind === 'icons') return <IconPalette value={String(value ?? '')} onChange={next => { set(f.key, next) }} />
    if (kind === 'select') return <SelectMenu value={String(value ?? '')} options={f.options ?? []} label={f.label} onChange={next => { set(f.key, next) }} />
    const type = kind === 'number' ? 'number' : kind === 'date' ? 'date' : kind === 'datetime' ? 'datetime-local' : 'text'
    return (
      <Input
        type={type}
        step={kind === 'number' ? 'any' : undefined}
        value={String(value ?? '')}
        placeholder={f.placeholder}
        aria-label={f.label}
        onChange={event => { set(f.key, event.currentTarget.value) }}
        onKeyDown={onEnter}
      />
    )
  }

  return (
    <Modal
      open
      title={title}
      description={description}
      closeLabel={L('关闭', 'Close')}
      onClose={onClose}
      footer={(
        <div className={css.actions}>
          <Button variant="ghost" onClick={onClose}>{L('取消', 'Cancel')}</Button>
          <Button variant="primary" disabled={busy || missing} onClick={() => { void submit() }}>{submitLabel}</Button>
        </div>
      )}
    >
      <div className={css.form}>
        {children}
        <div className={css.formGrid}>
          {fields.map(f => (
            <div key={f.key} className={cx(css.field, (f.wide === true || f.kind === 'bool') && css.fieldWide)}>
              {f.kind !== 'bool' && (
                <span className={css.fieldLabel}>{f.label}{f.required === true && <span className={css.required}> *</span>}</span>
              )}
              {control(f)}
              {f.hint !== undefined && <span className={css.hint}>{f.hint}</span>}
            </div>
          ))}
        </div>
        {error !== undefined && <Notice text={error} />}
      </div>
    </Modal>
  )
}

/** Confirmation dialog: a FormModal without fields. */
export function ConfirmModal({ title, text, submitLabel, onConfirm, onClose }: {
  title: string
  text: string
  submitLabel: string
  onConfirm: () => Promise<string | undefined>
  onClose: () => void
}): ReactNode {
  return <FormModal title={title} description={text} fields={[]} submitLabel={submitLabel} onSubmit={onConfirm} onClose={onClose} />
}

/* ----------------------------------------------------------------- labels */

export function LabelModal({ specs, onClose }: { specs: readonly LabelSpec[]; onClose: () => void }): ReactNode {
  return (
    <Modal
      open
      title={L('标签', 'Labels')}
      closeLabel={L('关闭', 'Close')}
      onClose={onClose}
      footer={(
        <div className={css.actions}>
          <Button variant="ghost" onClick={onClose}>{L('关闭', 'Close')}</Button>
          <Button variant="primary" onClick={() => { printLabels(specs) }}>{L('打印', 'Print')}</Button>
        </div>
      )}
    >
      <div className={css.modalBody}>
        {specs.map(spec => (
          <div key={spec.code} className={css.section}>
            <div>{spec.title}{spec.subtitle !== undefined && <span className={css.metaInline}> · {spec.subtitle}</span>}</div>
            <div className={css.labelPreview}>
              <div className={css.qrBox} dangerouslySetInnerHTML={{ __html: qrSvg(spec.code) }} />
              <div className={css.barBox} dangerouslySetInnerHTML={{ __html: barcodeSvg(spec.code) }} />
            </div>
            <span className={css.hint}>{spec.code}</span>
          </div>
        ))}
      </div>
    </Modal>
  )
}
