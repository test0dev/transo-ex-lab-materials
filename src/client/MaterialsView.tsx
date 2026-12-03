/** Materials: stock list, alerts, approvals, scan, material detail with batch operations. */
import { useEffect, useState, type ReactNode } from 'react'
import type { Alerts, Approval, Batch, Material, MaterialRow, StockTx } from '../core/materials.ts'
import { projectField } from './formKit.ts'
import { L, formatDate, formatDateTime, formatQty, txLabel } from './i18n.ts'
import { formatError, useQuery, type LabApi, type Page } from './model.ts'
import { Button, Tag, icon, ICON } from './primitives.ts'
import {
  DetailShell, Empty, FilterTabs, FormModal, Kv, LabelModal, Loading, Notice, PrimaryAction, Row, SearchField, Section, StatusTag, S,
  customFormFields, formParams, type FormField,
} from './ui.tsx'

type Mode = '' | 'low' | 'critical'

function unitOptions(m: Material): { value: string; label: string }[] {
  return [m.baseUnit, ...m.units.map(u => u.name)].map(u => ({ value: u, label: u }))
}

function parseUnitsText(text: string): { name: string; factor: number }[] {
  return text.split(',').map(s => s.trim()).filter(Boolean).map(part => {
    const [name = '', factor = ''] = part.split('=')
    return { name: name.trim(), factor: Number(factor) }
  })
}

function unitsText(m: Material): string {
  return m.units.map(u => `${u.name}=${String(u.factor)}`).join(', ')
}

function expiryTag(batch: Batch, days: number): ReactNode {
  if (batch.expiry === undefined || batch.status !== 'active') return null
  const day = batch.expiry.slice(0, 10)
  const today = new Date().toISOString().slice(0, 10)
  if (day < today) return <Tag tone="danger">{L('已过期', 'Expired')}</Tag>
  const horizon = new Date(Date.now() + days * 86_400_000).toISOString().slice(0, 10)
  if (day <= horizon) return <Tag tone="warning">{L('临期', 'Expiring')}</Tag>
  return null
}

type BatchDialog = { kind: 'issue' | 'return' | 'stocktake' | 'scrap' | 'label'; batch: Batch } | { kind: 'receive' } | { kind: 'edit' }

function MaterialDetail({ id, lab, expiringDays, onClose }: { id: string; lab: LabApi; expiringDays: number; onClose: () => void }): ReactNode {
  const query = useQuery<{ material: Material; batches: Batch[]; transactions: StockTx[] }>(lab, 'materials.get', { id })
  const [dialog, setDialog] = useState<BatchDialog | undefined>(undefined)
  const close = (): void => { setDialog(undefined) }
  const material = query.data?.material
  const schema = lab.schema

  const submit = async (command: string, params: Record<string, unknown>, success: string): Promise<string | undefined> => {
    const result = await lab.exec<unknown>(command, params)
    if (!result.ok) return formatError(result.error)
    const data = result.data as { status?: string } | undefined
    lab.toast(data?.status === 'pending_approval' ? L('已提交审批', 'Submitted for approval') : success)
    return undefined
  }

  const batchFormFields = (m: Material, batch: Batch, kind: 'issue' | 'return' | 'stocktake' | 'scrap'): FormField[] => {
    const unit: FormField = { key: 'unit', label: L('单位', 'Unit'), kind: 'select', options: unitOptions(m), initial: m.baseUnit }
    const note: FormField = { key: 'note', label: L('备注', 'Note'), wide: true }
    switch (kind) {
      case 'issue': return [
        { key: 'qty', label: L('数量', 'Quantity'), kind: 'number', required: true }, unit, projectField(schema), note,
        ...customFormFields(schema?.customFields.document ?? [], 'd.'),
        { key: 'allowExpired', label: L('允许领用过期批次', 'Allow an expired batch'), kind: 'bool' },
      ]
      case 'return': return [{ key: 'qty', label: L('数量', 'Quantity'), kind: 'number', required: true }, unit, projectField(schema), note]
      case 'stocktake': return [{ key: 'counted', label: `${L('盘点数量', 'Counted quantity')} (${L('当前', 'now')} ${formatQty(batch.qty)} ${m.baseUnit})`, kind: 'number', required: true }, unit, note]
      case 'scrap': return [{ key: 'qty', label: L('数量（留空为全部）', 'Quantity (blank = all)'), kind: 'number' }, unit, { key: 'reason', label: L('报废原因', 'Reason'), required: true, wide: true }]
    }
  }

  const body = (): ReactNode => {
    if (query.error !== undefined && material === undefined) return <Notice text={formatError(query.error)} action={L('重试', 'Retry')} onAction={query.reload} />
    if (material === undefined || query.data === undefined) return <Loading />
    const { batches, transactions } = query.data
    const stock = batches.filter(b => b.status === 'active').reduce((sum, b) => sum + b.qty, 0)
    return (
      <div className={S.modalBody}>
        <div className={S.actions}>
          {material.critical && <Tag tone="warning">{L('关键物料', 'Critical')}</Tag>}
          {material.status === 'inactive' && <Tag tone="neutral">{L('停用', 'Inactive')}</Tag>}
          {material.minStock > 0 && stock < material.minStock && <Tag tone="danger">{L('低库存', 'Low stock')}</Tag>}
        </div>
        <Kv rows={[
          [L('编码', 'Code'), material.code],
          [L('库存', 'Stock'), `${formatQty(stock)} ${material.baseUnit}`],
          [L('分类', 'Category'), material.category],
          [L('换算单位', 'Units'), unitsText(material)],
          [L('安全库存', 'Min stock'), material.minStock > 0 ? `${formatQty(material.minStock)} ${material.baseUnit}` : ''],
          [L('保质期（天）', 'Shelf life (days)'), material.shelfLifeDays === undefined ? '' : String(material.shelfLifeDays)],
          [L('供应商', 'Supplier'), material.supplier],
          [L('备注', 'Note'), material.note],
          ...(schema?.customFields.material ?? []).map((d): [string, ReactNode] => [d.label, material.fields[d.key] === undefined ? '' : String(material.fields[d.key])]),
        ]}
        />
        <div className={S.actions}>
          <Button size="sm" variant="primary" icon={icon(ICON.plus, 16)} onClick={() => { setDialog({ kind: 'receive' }) }}>{L('入库', 'Receive')}</Button>
          <Button size="sm" variant="outline" onClick={() => { setDialog({ kind: 'edit' }) }}>{L('编辑', 'Edit')}</Button>
        </div>
        <Section title={L('批次', 'Batches')}>
          {batches.length === 0 && <Empty text={L('还没有批次，先入库', 'No batches yet; receive stock first')} />}
          <div className={S.list}>
            {batches.map(b => (
              <div key={b.id} className={S.row}>
                <span className={S.rowMain}>
                  <span className={S.rowTitle}>{b.lotNo} · {formatQty(b.qty)} {material.baseUnit}</span>
                  <span className={S.rowMeta}>{[b.id, b.expiry === undefined ? undefined : `${L('效期', 'Expiry')} ${formatDate(b.expiry)}`, b.locationText].filter(Boolean).join(' · ')}</span>
                  <span className={S.actions}>
                    {b.status === 'active' && (
                      <>
                        <Button size="sm" variant="outline" onClick={() => { setDialog({ kind: 'issue', batch: b }) }}>{txLabel('issue')}</Button>
                        <Button size="sm" variant="outline" onClick={() => { setDialog({ kind: 'return', batch: b }) }}>{txLabel('return')}</Button>
                        <Button size="sm" variant="outline" onClick={() => { setDialog({ kind: 'stocktake', batch: b }) }}>{txLabel('stocktake')}</Button>
                        <Button size="sm" variant="outline" onClick={() => { setDialog({ kind: 'scrap', batch: b }) }}>{txLabel('scrap')}</Button>
                      </>
                    )}
                    <Button size="sm" variant="ghost" onClick={() => { setDialog({ kind: 'label', batch: b }) }}>{L('标签', 'Label')}</Button>
                  </span>
                </span>
                <span className={S.rowEnd}>
                  {expiryTag(b, expiringDays)}
                  <StatusTag status={b.status === 'active' ? 'active' : b.status} label={b.status === 'active' ? L('在用', 'Active') : b.status === 'depleted' ? L('已用完', 'Depleted') : L('已报废', 'Scrapped')} />
                </span>
              </div>
            ))}
          </div>
        </Section>
        <Section title={L('出入库记录', 'Transactions')}>
          {transactions.length === 0 && <Empty text={L('暂无记录', 'No records yet')} />}
          <div className={S.list}>
            {transactions.map(t => (
              <Row
                key={t.id}
                title={`${txLabel(t.type)} ${t.qty > 0 ? '+' : ''}${formatQty(t.qty)} ${material.baseUnit}`}
                meta={`${formatDateTime(t.createdAt)} · ${t.createdBy}${t.projectId === undefined ? '' : ` · ${t.projectId}`}${t.note === undefined ? '' : ` · ${t.note}`}`}
                end={<span className={S.metaInline}>{L('结存', 'Balance')} {formatQty(t.balanceAfter)}</span>}
              />
            ))}
          </div>
        </Section>
      </div>
    )
  }

  return (
    <>
      <DetailShell title={material === undefined ? id : `${material.name}`} description={material === undefined ? undefined : `${material.code} · ${material.id}`} onClose={onClose}>{body()}</DetailShell>
      {material !== undefined && dialog?.kind === 'receive' && (() => {
        const fields: FormField[] = [
          { key: 'lotNo', label: L('批号', 'Lot no.'), required: true },
          { key: 'qty', label: L('数量', 'Quantity'), kind: 'number', required: true },
          { key: 'unit', label: L('单位', 'Unit'), kind: 'select', options: unitOptions(material), initial: material.baseUnit },
          { key: 'supplier', label: L('供应商', 'Supplier'), initial: material.supplier ?? '' },
          { key: 'mfgDate', label: L('生产日期', 'Manufactured'), kind: 'date' },
          { key: 'expiry', label: L('有效期至', 'Expiry'), kind: 'date', hint: material.shelfLifeDays === undefined ? undefined : L('留空则按保质期推算', 'Blank = computed from shelf life') },
          { key: 'location', label: L('存放位置', 'Location') },
          projectField(schema),
          { key: 'ref', label: L('单据号', 'Reference') },
          { key: 'note', label: L('备注', 'Note'), wide: true },
          ...customFormFields(schema?.customFields.batch ?? [], 'f.'),
          ...customFormFields(schema?.customFields.document ?? [], 'd.'),
        ]
        return (
          <FormModal
            title={`${L('入库', 'Receive')} · ${material.name}`}
            fields={fields}
            submitLabel={L('入库', 'Receive')}
            onClose={close}
            onSubmit={values => submit('batches.receive', { material: material.id, ...formParams(values, fields) }, L('已入库', 'Received'))}
          />
        )
      })()}
      {material !== undefined && dialog?.kind === 'edit' && (() => {
        const fields: FormField[] = [
          { key: 'name', label: L('名称', 'Name'), initial: material.name, required: true },
          { key: 'category', label: L('分类', 'Category'), initial: material.category ?? '' },
          { key: 'units', label: L('换算单位（名称=基础单位数，逗号分隔）', 'Units (name=base units, comma separated)'), initial: unitsText(material), wide: true },
          { key: 'minStock', label: `${L('安全库存', 'Min stock')} (${material.baseUnit})`, kind: 'number', initial: String(material.minStock) },
          { key: 'shelfLifeDays', label: L('保质期（天）', 'Shelf life (days)'), kind: 'number', initial: material.shelfLifeDays === undefined ? '' : String(material.shelfLifeDays) },
          { key: 'supplier', label: L('供应商', 'Supplier'), initial: material.supplier ?? '' },
          { key: 'critical', label: L('关键物料（领用需审批）', 'Critical (issue needs approval)'), kind: 'bool', initial: material.critical },
          { key: 'status', label: L('状态', 'Status'), kind: 'select', options: [{ value: 'active', label: L('启用', 'Active') }, { value: 'inactive', label: L('停用', 'Inactive') }], initial: material.status },
          { key: 'note', label: L('备注', 'Note'), initial: material.note ?? '', wide: true },
          ...customFormFields(schema?.customFields.material ?? [], 'f.', material.fields),
        ]
        return (
          <FormModal
            title={L('编辑物料', 'Edit material')}
            fields={fields}
            submitLabel={L('保存', 'Save')}
            onClose={close}
            onSubmit={values => {
              const p = formParams(values, fields)
              if (typeof p.units === 'string') p.units = parseUnitsText(p.units)
              return submit('materials.update', { id: material.id, ...p }, L('已保存', 'Saved'))
            }}
          />
        )
      })()}
      {material !== undefined && dialog !== undefined && (dialog.kind === 'issue' || dialog.kind === 'return' || dialog.kind === 'stocktake' || dialog.kind === 'scrap') && (() => {
        const kind = dialog.kind
        const batch = dialog.batch
        const fields = batchFormFields(material, batch, kind)
        const command = kind === 'issue' ? 'stock.issue' : kind === 'return' ? 'stock.return' : kind === 'stocktake' ? 'stock.stocktake' : 'stock.scrap'
        return (
          <FormModal
            title={`${txLabel(kind)} · ${batch.lotNo}`}
            description={`${L('在库', 'On hand')} ${formatQty(batch.qty)} ${material.baseUnit}`}
            fields={fields}
            submitLabel={txLabel(kind)}
            onClose={close}
            onSubmit={values => submit(command, { batch: batch.id, ...formParams(values, fields) }, txLabel(kind))}
          />
        )
      })()}
      {material !== undefined && dialog?.kind === 'label' && (
        <LabelModal specs={[{ code: dialog.batch.barcode, title: material.name, subtitle: `${L('批号', 'Lot')} ${dialog.batch.lotNo}` }]} onClose={close} />
      )}
    </>
  )
}

export function MaterialsView({ lab }: { lab: LabApi }): ReactNode {
  const [search, setSearch] = useState('')
  const [q, setQ] = useState('')
  const [mode, setMode] = useState<Mode>('')
  const [detail, setDetail] = useState<string | undefined>(undefined)
  const [creating, setCreating] = useState(false)
  const [rejecting, setRejecting] = useState<Approval | undefined>(undefined)

  useEffect(() => {
    const timer = setTimeout(() => { setQ(search.trim()) }, 250)
    return () => { clearTimeout(timer) }
  }, [search])

  const list = useQuery<Page<MaterialRow>>(lab, 'materials.list', { q: q === '' ? undefined : q, low: mode === 'low' ? true : undefined, critical: mode === 'critical' ? true : undefined, limit: 200 })
  const alerts = useQuery<Alerts>(lab, 'alerts', {})
  const items = list.data?.items ?? []
  const a = alerts.data

  const submit = async (command: string, params: Record<string, unknown>, success: string): Promise<string | undefined> => {
    const result = await lab.exec(command, params)
    if (!result.ok) return formatError(result.error)
    lab.toast(success)
    return undefined
  }

  const scanOrFilter = async (): Promise<void> => {
    if (search.trim() === '') return
    const result = await lab.exec<{ entity: string; id: string }>('scan', { code: search.trim() })
    if (!result.ok) return
    if (result.data.entity === 'material') setDetail(result.data.id)
    else if (result.data.entity === 'batch') {
      const batch = await lab.exec<{ batch: Batch }>('batches.get', { id: result.data.id })
      if (batch.ok) setDetail(batch.data.batch.materialId)
    } else return
    setSearch('')
  }

  const createFields: FormField[] = [
    { key: 'code', label: L('编码', 'Code'), required: true },
    { key: 'name', label: L('名称', 'Name'), required: true },
    { key: 'baseUnit', label: L('基础单位', 'Base unit'), required: true, placeholder: 'mL / g / pcs' },
    { key: 'category', label: L('分类', 'Category') },
    { key: 'units', label: L('换算单位（名称=基础单位数，逗号分隔）', 'Units (name=base units, comma separated)'), placeholder: L('例：盒=12, 箱=144', 'e.g. box=12, case=144'), wide: true },
    { key: 'minStock', label: L('安全库存（基础单位）', 'Min stock (base unit)'), kind: 'number' },
    { key: 'shelfLifeDays', label: L('保质期（天）', 'Shelf life (days)'), kind: 'number' },
    { key: 'supplier', label: L('供应商', 'Supplier') },
    { key: 'critical', label: L('关键物料（领用需审批）', 'Critical (issue needs approval)'), kind: 'bool' },
    { key: 'note', label: L('备注', 'Note'), wide: true },
    ...customFormFields(lab.schema?.customFields.material ?? [], 'f.'),
  ]

  const listBody = (): ReactNode => {
    if (list.error !== undefined && list.data === undefined) return <Notice text={formatError(list.error)} action={L('重试', 'Retry')} onAction={list.reload} />
    if (list.loading && list.data === undefined) return <Loading />
    if (items.length === 0) return <Empty text={L('没有物料：点击“新建物料”建立主数据', 'No materials yet: create the master data first')} />
    return (
      <div className={S.list}>
        {items.map(m => (
          <Row
            key={m.id}
            glyph={icon(ICON.archive, 16)}
            title={m.name}
            meta={[m.code, m.category, m.nextExpiry === undefined ? undefined : `${L('最近效期', 'Next expiry')} ${formatDate(m.nextExpiry)}`].filter(Boolean).join(' · ')}
            end={(
              <>
                {m.critical && <Tag tone="warning">{L('关键', 'Critical')}</Tag>}
                {m.low && <Tag tone="danger">{L('低库存', 'Low')}</Tag>}
                <span>{formatQty(m.stock)} {m.baseUnit}</span>
              </>
            )}
            onClick={() => { setDetail(m.id) }}
            label={m.name}
          />
        ))}
      </div>
    )
  }

  return (
    <div className={S.view}>
      <PrimaryAction label={L('新建物料', 'New material')} onClick={() => { setCreating(true) }} />
      <div className={S.filters}>
        <FilterTabs
          label={L('物料筛选', 'Material filter')}
          value={mode}
          onChange={setMode}
          options={[
            { value: '', label: L('全部', 'All') },
            { value: 'low', label: `${L('低库存', 'Low stock')}${a !== undefined && a.lowStock.length > 0 ? ` ${String(a.lowStock.length)}` : ''}` },
            { value: 'critical', label: L('关键物料', 'Critical') },
          ]}
        />
      </div>
      <SearchField
        value={search}
        onChange={setSearch}
        placeholder={L('搜索物料/批号，回车扫码', 'Search material/lot, Enter to scan')}
        label={L('搜索物料', 'Search materials')}
        onEnter={() => { void scanOrFilter() }}
      />

      {a !== undefined && (a.expired.length > 0 || a.expiring.length > 0 || a.pendingApprovals.length > 0) && (
        <Section title={L('预警与待办', 'Alerts and to-dos')}>
          <div className={S.list}>
            {a.pendingApprovals.map(ap => (
              <Row
                key={ap.id}
                title={`${L('审批', 'Approval')} ${ap.id}: ${formatQty(ap.inputQty)} ${ap.unit}`}
                meta={`${ap.materialId} · ${ap.batchId} · ${ap.createdBy}${ap.projectId === undefined ? '' : ` · ${ap.projectId}`}`}
                end={(
                  <>
                    <Button size="sm" variant="primary" onClick={() => { void submit('approvals.approve', { id: ap.id }, L('已批准', 'Approved')) }}>{L('批准', 'Approve')}</Button>
                    <Button size="sm" variant="outline" onClick={() => { setRejecting(ap) }}>{L('驳回', 'Reject')}</Button>
                  </>
                )}
              />
            ))}
            {a.expired.map(b => <Row key={b.id} title={`${b.lotNo} · ${b.id}`} meta={`${L('已过期', 'Expired')} ${formatDate(b.expiry)} · ${b.materialId}`} end={<StatusTag status="expired" label={L('已过期', 'Expired')} />} onClick={() => { setDetail(b.materialId) }} />)}
            {a.expiring.map(b => <Row key={b.id} title={`${b.lotNo} · ${b.id}`} meta={`${L('效期', 'Expiry')} ${formatDate(b.expiry)} · ${b.materialId}`} end={<Tag tone="warning">{L('临期', 'Expiring')}</Tag>} onClick={() => { setDetail(b.materialId) }} />)}
          </div>
        </Section>
      )}

      {listBody()}

      {detail !== undefined && <MaterialDetail id={detail} lab={lab} expiringDays={a?.expiringDays ?? 30} onClose={() => { setDetail(undefined) }} />}
      {creating && (
        <FormModal
          title={L('新建物料', 'New material')}
          fields={createFields}
          submitLabel={L('创建', 'Create')}
          onClose={() => { setCreating(false) }}
          onSubmit={values => {
            const p = formParams(values, createFields)
            if (typeof p.units === 'string') p.units = parseUnitsText(p.units)
            return submit('materials.create', p, L('已创建', 'Created'))
          }}
        />
      )}
      {rejecting !== undefined && (
        <FormModal
          title={`${L('驳回', 'Reject')} ${rejecting.id}`}
          fields={[{ key: 'reason', label: L('驳回原因', 'Reason'), required: true, wide: true }]}
          submitLabel={L('驳回', 'Reject')}
          onClose={() => { setRejecting(undefined) }}
          onSubmit={values => submit('approvals.reject', { id: rejecting.id, reason: values.reason }, L('已驳回', 'Rejected'))}
        />
      )}
    </div>
  )
}
