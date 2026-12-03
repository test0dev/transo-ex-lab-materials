/** Samples: filterable list, bulk actions, detail with lifecycle actions, storage tree. */
import { useEffect, useState, type ReactNode } from 'react'
import type { Sample } from '../core/samples.ts'
import type { StorageTreeView } from '../core/storage-tree.ts'
import type { LabEvent } from '../core/store.ts'
import { SAMPLE_STATUSES } from '../core/enums.ts'
import { personField, projectField, tagsOf } from './formKit.ts'
import { L, actionLabel, formatDateTime, sampleStatusLabel } from './i18n.ts'
import { formatError, sampleFieldDefs, useQuery, type LabApi, type Page } from './model.ts'
import { Button, Checkbox, Pill, Tag, icon, ICON } from './primitives.ts'
import { sampleTypeIcon } from './type-icons.tsx'
import { freeSlots, slotOptions, StorageTree } from './storage.tsx'
import {
  DetailShell, Empty, FilterTabs, FormModal, Kv, LabelModal, Loading, MoreMenu, Notice, PrimaryAction, Row, SearchField, Section, SelectMenu, StatusTag, Timeline, S,
  customFormFields, formParams, type FormField, type Option,
} from './ui.tsx'

type SampleAction = 'store' | 'dispense' | 'transfer' | 'return' | 'discard'

const ALLOWED: Record<SampleAction, readonly string[]> = {
  store: ['registered', 'in_stock', 'returned', 'in_transit'],
  dispense: ['registered', 'in_stock', 'returned'],
  transfer: ['in_stock', 'dispensed', 'in_transit', 'registered', 'returned'],
  return: ['dispensed', 'in_transit'],
  discard: ['registered', 'in_stock', 'dispensed', 'in_transit', 'returned'],
}
const ACTIONS: readonly SampleAction[] = ['store', 'dispense', 'transfer', 'return', 'discard']

interface BulkResult {
  id: string
  ok: boolean
  error?: string
}

function actionFields(action: SampleAction, lab: LabApi, tree: readonly StorageTreeView[], bulk: boolean): FormField[] {
  const locationLabel = bulk ? L('起始位置（按顺序自动排位）', 'Start position (filled in order)') : L('位置', 'Position')
  const note: FormField = { key: 'note', label: L('备注', 'Note'), wide: true }
  switch (action) {
    case 'store': return [{ key: 'location', label: locationLabel, kind: 'select', options: slotOptions(tree, false), required: true }, note]
    case 'dispense': return [personField(lab.schema, 'to', L('领用人', 'Recipient'), { required: true }), { key: 'purpose', label: L('用途', 'Purpose') }, projectField(lab.schema), note]
    case 'transfer': return [personField(lab.schema, 'to', L('转给（人员）', 'To (person)')), { key: 'location', label: L('或转入位置', 'Or into position'), kind: 'select', options: slotOptions(tree), initial: '' }, note]
    case 'return': return [{ key: 'location', label: L('归还入位置（可选）', 'Return into position (optional)'), kind: 'select', options: slotOptions(tree), initial: '' }, note]
    case 'discard': return [{ key: 'reason', label: L('废弃原因', 'Reason'), required: true, wide: true }]
  }
}

function SampleDetail({ id, lab, tree, onClose, onOpen }: {
  id: string
  lab: LabApi
  tree: readonly StorageTreeView[]
  onClose: () => void
  onOpen: (id: string) => void
}): ReactNode {
  const query = useQuery<{ sample: Sample; lineage: { ancestors: Sample[]; descendants: Sample[] }; events: LabEvent[] }>(lab, 'samples.get', { id })
  const [dialog, setDialog] = useState<'edit' | 'derive' | 'label' | SampleAction | undefined>(undefined)
  const sample = query.data?.sample
  const types = lab.schema?.customFields.sampleTypes ?? {}
  const close = (): void => { setDialog(undefined) }

  const submit = async (command: string, params: Record<string, unknown>, success: string): Promise<string | undefined> => {
    const result = await lab.exec(command, params)
    if (!result.ok) return formatError(result.error)
    lab.toast(success)
    return undefined
  }

  const body = (): ReactNode => {
    if (query.error !== undefined && sample === undefined) return <Notice text={formatError(query.error)} action={L('重试', 'Retry')} onAction={query.reload} />
    if (sample === undefined || query.data === undefined) return <Loading />
    const { lineage, events } = query.data
    const defs = sampleFieldDefs(lab.schema, sample.type)
    const customRows: [string, ReactNode][] = defs.map(d => [d.label, sample.fields[d.key] === undefined ? '' : String(sample.fields[d.key])])
    return (
      <div className={S.modalBody}>
        <div className={S.actions}>
          <StatusTag status={sample.status} label={sampleStatusLabel(sample.status)} />
          {sample.tags.map(t => <Tag key={t} tone="outline">{t}</Tag>)}
        </div>
        <Kv rows={[
          [L('编号', 'ID'), sample.id],
          [L('条码', 'Barcode'), sample.barcode],
          [L('类型', 'Type'), types[sample.type]?.label ?? sample.type],
          [L('位置', 'Position'), sample.locationPath],
          [L('持有人', 'Holder'), sample.holder],
          [L('项目', 'Project'), sample.projectId],
          [L('数量', 'Quantity'), sample.quantity === undefined ? '' : `${String(sample.quantity)} ${sample.unit ?? ''}`],
          [L('备注', 'Note'), sample.note],
          [L('废弃原因', 'Discard reason'), sample.discardReason],
          ...customRows,
        ]}
        />
        <div className={S.actions}>
          {ACTIONS.filter(a => ALLOWED[a].includes(sample.status)).map(a => (
            <Button key={a} size="sm" variant="outline" onClick={() => { setDialog(a) }}>{actionLabel(a)}</Button>
          ))}
          {sample.status !== 'discarded' && <Button size="sm" variant="outline" onClick={() => { setDialog('derive') }}>{actionLabel('derive')}</Button>}
          {sample.status !== 'discarded' && <Button size="sm" variant="outline" onClick={() => { setDialog('edit') }}>{L('编辑', 'Edit')}</Button>}
          <Button size="sm" variant="outline" onClick={() => { setDialog('label') }}>{L('标签', 'Label')}</Button>
        </div>
        {(lineage.ancestors.length > 0 || lineage.descendants.length > 0) && (
          <Section title={L('衍生关系', 'Lineage')}>
            <div className={S.list}>
              {lineage.ancestors.map(a => <Row key={a.id} title={a.name} meta={`${a.id} · ${L('上游', 'parent')}`} onClick={() => { onOpen(a.id) }} />)}
              {lineage.descendants.slice(0, 20).map(d => <Row key={d.id} title={d.name} meta={`${d.id} · ${L('衍生', 'derived')}`} onClick={() => { onOpen(d.id) }} />)}
              {lineage.descendants.length > 20 && <Row title={L(`另有 ${String(lineage.descendants.length - 20)} 个衍生样品`, `${String(lineage.descendants.length - 20)} more derived samples`)} />}
            </div>
          </Section>
        )}
        <Section title={L('流转记录', 'Circulation log')}>
          <Timeline events={events} />
        </Section>
      </div>
    )
  }

  return (
    <>
      <DetailShell title={sample?.name ?? id} description={sample === undefined ? undefined : sample.id} onClose={onClose}>{body()}</DetailShell>
      {sample !== undefined && dialog === 'label' && (
        <LabelModal specs={[{ code: sample.barcode, title: sample.name, subtitle: sample.id }]} onClose={close} />
      )}
      {sample !== undefined && dialog !== undefined && ACTIONS.includes(dialog as SampleAction) && (() => {
        const action = dialog as SampleAction
        const fields = actionFields(action, lab, tree, false)
        return (
          <FormModal
            title={`${actionLabel(action)} · ${sample.name}`}
            fields={fields}
            submitLabel={actionLabel(action)}
            onClose={close}
            onSubmit={values => submit(`samples.${action}`, { id: sample.id, ...formParams(values, fields) }, actionLabel(action))}
          />
        )
      })()}
      {sample !== undefined && dialog === 'derive' && (() => {
        const fields: FormField[] = [
          { key: 'count', label: L('数量', 'Count'), kind: 'number', initial: '1', required: true },
          { key: 'name', label: L('名称（留空则自动编号）', 'Name (blank = numbered)'), hint: sample.name },
          { key: 'location', label: L('位置（仅数量为 1 时）', 'Position (only when count is 1)'), kind: 'select', options: slotOptions(tree), initial: '' },
          { key: 'note', label: L('备注', 'Note'), wide: true },
        ]
        return (
          <FormModal
            title={`${actionLabel('derive')} · ${sample.name}`}
            fields={fields}
            submitLabel={actionLabel('derive')}
            onClose={close}
            onSubmit={values => submit('samples.derive', { id: sample.id, ...formParams(values, fields) }, actionLabel('derive'))}
          />
        )
      })()}
      {sample !== undefined && dialog === 'edit' && (() => {
        const fields: FormField[] = [
          { key: 'name', label: L('名称', 'Name'), initial: sample.name, required: true },
          { key: 'quantity', label: L('数量', 'Quantity'), kind: 'number', initial: sample.quantity === undefined ? '' : String(sample.quantity) },
          { key: 'unit', label: L('单位', 'Unit'), initial: sample.unit ?? '' },
          projectField(lab.schema, { initial: sample.projectId ?? '' }),
          { key: 'tags', label: L('标签（逗号分隔）', 'Tags (comma separated)'), initial: tagsOf(sample.tags) },
          { key: 'note', label: L('备注', 'Note'), initial: sample.note ?? '', wide: true },
          ...customFormFields(sampleFieldDefs(lab.schema, sample.type), 'f.', sample.fields),
        ]
        return (
          <FormModal
            title={L('编辑样品', 'Edit sample')}
            fields={fields}
            submitLabel={L('保存', 'Save')}
            onClose={close}
            onSubmit={values => submit('samples.update', { id: sample.id, ...formParams(values, fields) }, L('已保存', 'Saved'))}
          />
        )
      })()}
    </>
  )
}

type Panel = 'list' | 'storage'

export function SamplesView({ lab }: { lab: LabApi }): ReactNode {
  const [panel, setPanel] = useState<Panel>('list')
  const [search, setSearch] = useState('')
  const [q, setQ] = useState('')
  const [status, setStatus] = useState('')
  const [type, setType] = useState('')
  const [place, setPlace] = useState<{ id: string; path: string } | undefined>(undefined)
  const [viewName, setViewName] = useState('')
  const [selected, setSelected] = useState<ReadonlySet<string>>(new Set())
  const [detail, setDetail] = useState<string | undefined>(undefined)
  const [dialog, setDialog] = useState<'create' | 'saveView' | 'labels' | { bulk: SampleAction } | undefined>(undefined)

  useEffect(() => {
    const timer = setTimeout(() => { setQ(search.trim()) }, 250)
    return () => { clearTimeout(timer) }
  }, [search])

  const params = { q: q === '' ? undefined : q, status: status === '' ? undefined : status, type: type === '' ? undefined : type, location: place?.id, limit: 200 }
  const list = useQuery<Page<Sample>>(lab, 'samples.list', params)
  const treeQuery = useQuery<{ tree: StorageTreeView[] }>(lab, 'storage.tree', {})
  const views = useQuery<{ views: { name: string; filter: Record<string, string | undefined> }[] }>(lab, 'samples.views', {})
  const tree = treeQuery.data?.tree ?? []
  const types = Object.entries(lab.schema?.customFields.sampleTypes ?? {})
  const items = list.data?.items ?? []
  const close = (): void => { setDialog(undefined) }

  const toggle = (id: string, on: boolean): void => {
    setSelected(prev => {
      const next = new Set(prev)
      if (on) next.add(id)
      else next.delete(id)
      return next
    })
  }

  const scanOrFilter = async (): Promise<void> => {
    if (search.trim() === '') return
    const result = await lab.exec<{ entity: string; id: string }>('scan', { code: search.trim() })
    if (result.ok && result.data.entity === 'sample') {
      setDetail(result.data.id)
      setSearch('')
    }
  }

  const submit = async (command: string, p: Record<string, unknown>, success: string): Promise<string | undefined> => {
    const result = await lab.exec(command, p)
    if (!result.ok) return formatError(result.error)
    lab.toast(success)
    return undefined
  }

  const applyView = (name: string): void => {
    setViewName(name)
    const view = views.data?.views.find(v => v.name === name)
    const f = view?.filter ?? {}
    setStatus(f.status ?? '')
    setType(f.type ?? '')
    setSearch(f.q ?? '')
    setPlace(undefined)
  }

  const selectedIds = [...selected].filter(id => items.some(s => s.id === id))
  const selectedSamples = items.filter(s => selected.has(s.id))

  const createFields = (v: Record<string, string | boolean>): FormField[] => {
    const chosen = typeof v.type === 'string' && v.type !== '' ? v.type : types[0]?.[0]
    return [
      { key: 'name', label: L('名称', 'Name'), required: true, wide: true },
      ...(types.length > 1 ? [{ key: 'type', label: L('类型', 'Type'), kind: 'select' as const, options: types.map(([k, d]) => ({ value: k, label: d.label })), initial: types[0]?.[0] ?? '' }] : []),
      { key: 'count', label: L('数量（批量登记）', 'Count (bulk register)'), kind: 'number', initial: '1' },
      { key: 'barcode', label: L('条码（留空自动生成）', 'Barcode (blank = automatic)') },
      { key: 'location', label: L('存放位置（数量为 1 时）', 'Position (when count is 1)'), kind: 'select', options: slotOptions(tree), initial: '' },
      projectField(lab.schema),
      { key: 'quantity', label: L('数量/体积', 'Quantity'), kind: 'number' },
      { key: 'unit', label: L('单位', 'Unit') },
      { key: 'tags', label: L('标签（逗号分隔）', 'Tags (comma separated)') },
      { key: 'note', label: L('备注', 'Note'), wide: true },
      ...customFormFields(sampleFieldDefs(lab.schema, chosen), 'f.'),
    ]
  }

  const bulkSubmit = async (action: SampleAction, values: Record<string, string | boolean>, fields: readonly FormField[]): Promise<string | undefined> => {
    const p = formParams(values, fields)
    const params2: Record<string, unknown> = { ids: selectedIds, action, ...p }
    if (action === 'store') {
      const slots = freeSlots(tree)
      const start = Math.max(0, slots.findIndex(s => s.id === values.location))
      const picked: string[] = []
      for (const s of slots.slice(start)) {
        for (let i = 0; i < s.free && picked.length < selectedIds.length; i += 1) picked.push(s.id)
      }
      if (picked.length < selectedIds.length) return L('可用位置不足', 'Not enough free positions')
      delete params2.location
      params2.locations = picked
    }
    const result = await lab.exec<{ results: BulkResult[] }>('samples.bulk', params2)
    if (!result.ok) return formatError(result.error)
    const failed = result.data.results.filter(r => !r.ok)
    if (failed.length > 0) {
      setSelected(new Set(failed.map(f => f.id)))
      return `${L('部分失败', 'Some failed')} (${String(failed.length)}/${String(result.data.results.length)}): ${failed.map(f => `${f.id}: ${f.error ?? ''}`).join('; ')}`
    }
    setSelected(new Set())
    lab.toast(`${actionLabel(action)} × ${String(result.data.results.length)}`)
    return undefined
  }

  const statusOptions: Option[] = [{ value: '', label: L('全部', 'All') }, ...SAMPLE_STATUSES.map(s => ({ value: s, label: sampleStatusLabel(s) }))]

  const listBody = (): ReactNode => {
    if (list.error !== undefined && list.data === undefined) return <Notice text={formatError(list.error)} action={L('重试', 'Retry')} onAction={list.reload} />
    if (list.loading && list.data === undefined) return <Loading />
    if (items.length === 0) return <Empty text={L('没有符合条件的样品', 'No samples match')} />
    return (
      <div className={S.list}>
        {items.map(s => (
          <Row
            key={s.id}
            lead={<Checkbox className={S.checkOnly} checked={selected.has(s.id)} label={`${L('选择', 'Select')} ${s.name}`} onChange={on => { toggle(s.id, on) }} />}
            glyph={sampleTypeIcon(types.find(([k]) => k === s.type)?.[1].icon, s.type)}
            title={s.name}
            meta={[s.barcode, s.locationPath ?? s.holder, types.find(([k]) => k === s.type)?.[1].label].filter(Boolean).join(' · ')}
            end={<StatusTag status={s.status} label={sampleStatusLabel(s.status)} />}
            onClick={() => { setDetail(s.id) }}
            label={s.name}
          />
        ))}
        {(list.data?.total ?? 0) > items.length && <div className={S.hint}>{L(`仅显示前 ${String(items.length)} 条，共 ${String(list.data?.total ?? 0)} 条`, `Showing ${String(items.length)} of ${String(list.data?.total ?? 0)}`)}</div>}
      </div>
    )
  }

  return (
    <div className={S.view}>
      <PrimaryAction label={L('登记', 'Register')} onClick={() => { setDialog('create') }} />
      <div className={S.filters}>
        <FilterTabs<Panel>
          label={L('样品视图', 'Samples view')}
          value={panel}
          onChange={setPanel}
          options={[{ value: 'list', label: L('样品', 'Samples') }, { value: 'storage', label: L('存储', 'Storage') }]}
        />
        {panel === 'list' && (
          <>
            <span className={S.filterDivider} aria-hidden="true" />
            <FilterTabs label={L('状态', 'Status')} value={status} onChange={setStatus} options={statusOptions} />
          </>
        )}
      </div>

      {panel === 'storage' && (
        <StorageTree
          tree={tree}
          lab={lab}
          onPick={(id, path) => { setPlace({ id, path }); setPanel('list') }}
        />
      )}

      {panel === 'list' && (
        <>
          <SearchField
            value={search}
            onChange={setSearch}
            placeholder={L('搜索名称/条码，回车扫码', 'Search name/barcode, Enter to scan')}
            label={L('搜索样品', 'Search samples')}
            onEnter={() => { void scanOrFilter() }}
            more={(
              <MoreMenu
                label={L('更多', 'More')}
                items={[
                  { id: 'refresh', label: L('刷新', 'Refresh') },
                  { id: 'save', label: L('保存当前筛选为视图', 'Save filter as view') },
                  ...(viewName !== '' ? [{ id: 'delete', label: L('删除当前视图', 'Delete current view'), danger: true }] : []),
                ]}
                onSelect={id => {
                  if (id === 'refresh') list.reload()
                  else if (id === 'save') setDialog('saveView')
                  else void submit('samples.view-delete', { name: viewName }, L('已删除视图', 'View deleted')).then(() => { setViewName('') })
                }}
              />
            )}
          />
          {(types.length > 1 || (views.data?.views.length ?? 0) > 0 || place !== undefined) && (
            <div className={S.toolbar}>
              {types.length > 1 && (
                <SelectMenu value={type} label={L('类型', 'Type')} placeholder={L('全部类型', 'All types')} onChange={setType} options={[{ value: '', label: L('全部类型', 'All types') }, ...types.map(([k, d]) => ({ value: k, label: d.label }))]} />
              )}
              {(views.data?.views.length ?? 0) > 0 && (
                <SelectMenu value={viewName} label={L('筛选视图', 'Saved views')} placeholder={L('筛选视图', 'Saved views')} onChange={applyView} options={[{ value: '', label: L('无', 'None') }, ...(views.data?.views ?? []).map(v => ({ value: v.name, label: v.name }))]} />
              )}
              {place !== undefined && (
                <Pill active onClick={() => { setPlace(undefined) }} aria-label={L('清除位置筛选', 'Clear position filter')}>{place.path} ×</Pill>
              )}
            </div>
          )}

          {selectedIds.length > 0 && (
            <div className={S.notice}>
              <span className={S.noticeText}>{L(`已选 ${String(selectedIds.length)} 个`, `${String(selectedIds.length)} selected`)}</span>
              <span className={S.actions}>
                {ACTIONS.map(a => (
                  <Button key={a} size="sm" variant="outline" disabled={!selectedSamples.every(s => ALLOWED[a].includes(s.status))} onClick={() => { setDialog({ bulk: a }) }}>{actionLabel(a)}</Button>
                ))}
                <Button size="sm" variant="outline" onClick={() => { setDialog('labels') }}>{L('标签', 'Labels')}</Button>
                <Button size="sm" variant="ghost" onClick={() => { setSelected(new Set()) }}>{L('清除', 'Clear')}</Button>
              </span>
            </div>
          )}
          {listBody()}
        </>
      )}

      {detail !== undefined && <SampleDetail id={detail} lab={lab} tree={tree} onClose={() => { setDetail(undefined) }} onOpen={setDetail} />}

      {dialog === 'create' && (
        <FormModal
          title={L('登记样品', 'Register samples')}
          fields={createFields}
          submitLabel={L('登记', 'Register')}
          onClose={close}
          onSubmit={(values, fields) => submit('samples.create', formParams(values, fields), L('已登记', 'Registered'))}
        />
      )}
      {dialog === 'saveView' && (
        <FormModal
          title={L('保存筛选视图', 'Save filter view')}
          fields={[{ key: 'name', label: L('视图名称', 'View name'), required: true }]}
          submitLabel={L('保存', 'Save')}
          onClose={close}
          onSubmit={values => submit('samples.view-save', { name: values.name, filter: { status: status || undefined, type: type || undefined, q: q || undefined } }, L('已保存视图', 'View saved')).then(err => { if (err === undefined) setViewName(String(values.name)); return err })}
        />
      )}
      {dialog === 'labels' && <LabelModal specs={selectedSamples.map(s => ({ code: s.barcode, title: s.name, subtitle: s.id }))} onClose={close} />}
      {typeof dialog === 'object' && (() => {
        const action = dialog.bulk
        return (
          <FormModal
            title={`${actionLabel(action)} × ${String(selectedIds.length)}`}
            fields={actionFields(action, lab, tree, true)}
            submitLabel={actionLabel(action)}
            onClose={close}
            onSubmit={(values, fields) => bulkSubmit(action, values, fields)}
          />
        )
      })()}
    </div>
  )
}
