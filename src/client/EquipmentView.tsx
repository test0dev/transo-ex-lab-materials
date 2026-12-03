/** Equipment: ledger with live status, usage, reservations (conflict-free) and maintenance. */
import { useEffect, useState, type ReactNode } from 'react'
import type { Equipment, EquipmentRow, Maintenance, Reservation, Usage } from '../core/equipment.ts'
import { EQUIPMENT_STATUSES } from '../core/enums.ts'
import { personField, projectField } from './formKit.ts'
import { L, equipmentStatusLabel, formatDateTime } from './i18n.ts'
import { formatError, useQuery, type LabApi, type Page } from './model.ts'
import { Button, icon, ICON } from './primitives.ts'
import {
  ConfirmModal, DetailShell, Empty, FilterTabs, FormModal, Kv, LabelModal, Loading, Notice, PrimaryAction, Row, SearchField, Section, StatusTag, S,
  customFormFields, formParams, type FormField,
} from './ui.tsx'

type Dialog = 'use' | 'end-use' | 'reserve' | 'maintain' | 'end-maintain' | 'retire' | 'edit' | 'label' | { cancel: Reservation }

function EquipmentDetail({ id, lab, onClose }: { id: string; lab: LabApi; onClose: () => void }): ReactNode {
  const query = useQuery<{ equipment: Equipment; usage: Usage[]; maintenance: Maintenance[]; reservations: Reservation[] }>(lab, 'equipment.get', { id })
  const [dialog, setDialog] = useState<Dialog | undefined>(undefined)
  const close = (): void => { setDialog(undefined) }
  const eq = query.data?.equipment
  const schema = lab.schema

  const submit = async (command: string, params: Record<string, unknown>, success: string): Promise<string | undefined> => {
    const result = await lab.exec(command, params)
    if (!result.ok) return formatError(result.error)
    lab.toast(success)
    return undefined
  }

  const body = (): ReactNode => {
    if (query.error !== undefined && eq === undefined) return <Notice text={formatError(query.error)} action={L('重试', 'Retry')} onAction={query.reload} />
    if (eq === undefined || query.data === undefined) return <Loading />
    const { usage, maintenance, reservations } = query.data
    const open = usage.find(u => u.id === eq.currentUsageId)
    return (
      <div className={S.modalBody}>
        <div className={S.actions}><StatusTag status={eq.status} label={equipmentStatusLabel(eq.status)} /></div>
        <Kv rows={[
          [L('编号', 'ID'), eq.id],
          [L('条码', 'Barcode'), eq.barcode],
          [L('型号', 'Model'), eq.model],
          [L('序列号', 'Serial'), eq.serial],
          [L('分类', 'Category'), eq.category],
          [L('位置', 'Location'), eq.locationText],
          [L('负责人', 'Owner'), eq.owner],
          [L('当前使用', 'Current use'), open === undefined ? '' : `${open.user}${open.projectId === undefined ? '' : ` · ${open.projectId}`} · ${formatDateTime(open.startedAt)}`],
          [L('停用原因', 'Retire reason'), eq.retireReason],
          [L('备注', 'Note'), eq.note],
          ...(schema?.customFields.equipment ?? []).map((d): [string, ReactNode] => [d.label, eq.fields[d.key] === undefined ? '' : String(eq.fields[d.key])]),
        ]}
        />
        <div className={S.actions}>
          {eq.status === 'available' && <Button size="sm" variant="primary" onClick={() => { setDialog('use') }}>{L('开始使用', 'Start use')}</Button>}
          {eq.status === 'in_use' && <Button size="sm" variant="primary" onClick={() => { setDialog('end-use') }}>{L('结束使用', 'End use')}</Button>}
          {eq.status === 'maintenance' && <Button size="sm" variant="primary" onClick={() => { setDialog('end-maintain') }}>{L('结束维护', 'End maintenance')}</Button>}
          {eq.status !== 'retired' && <Button size="sm" variant="outline" onClick={() => { setDialog('reserve') }}>{L('预约', 'Reserve')}</Button>}
          {(eq.status === 'available' || eq.status === 'in_use') && <Button size="sm" variant="outline" onClick={() => { setDialog('maintain') }}>{L('维护/校准', 'Maintain')}</Button>}
          {eq.status !== 'retired' && <Button size="sm" variant="outline" onClick={() => { setDialog('edit') }}>{L('编辑', 'Edit')}</Button>}
          {eq.status !== 'retired' && <Button size="sm" variant="outline" onClick={() => { setDialog('retire') }}>{L('停用', 'Retire')}</Button>}
          <Button size="sm" variant="ghost" onClick={() => { setDialog('label') }}>{L('标签', 'Label')}</Button>
        </div>
        <Section title={L('预约', 'Reservations')}>
          {reservations.length === 0 && <Empty text={L('没有预约', 'No reservations')} />}
          <div className={S.list}>
            {reservations.map(r => (
              <Row
                key={r.id}
                title={`${formatDateTime(r.start)} → ${formatDateTime(r.end)}`}
                meta={`${r.user}${r.projectId === undefined ? '' : ` · ${r.projectId}`}`}
                end={<Button size="sm" variant="ghost" onClick={() => { setDialog({ cancel: r }) }}>{L('取消预约', 'Cancel')}</Button>}
              />
            ))}
          </div>
        </Section>
        <Section title={L('使用记录', 'Usage')}>
          {usage.length === 0 && <Empty text={L('暂无记录', 'No records yet')} />}
          <div className={S.list}>
            {usage.map(u => (
              <Row
                key={u.id}
                title={`${u.user}${u.projectId === undefined ? '' : ` · ${u.projectId}`}`}
                meta={`${formatDateTime(u.startedAt)} → ${u.endedAt === undefined ? L('使用中', 'in use') : formatDateTime(u.endedAt)}${u.purpose === undefined ? '' : ` · ${u.purpose}`}`}
              />
            ))}
          </div>
        </Section>
        <Section title={L('维护记录', 'Maintenance')}>
          {maintenance.length === 0 && <Empty text={L('暂无记录', 'No records yet')} />}
          <div className={S.list}>
            {maintenance.map(m => (
              <Row
                key={m.id}
                title={m.kind}
                meta={`${formatDateTime(m.startedAt)} → ${m.endedAt === undefined ? L('进行中', 'ongoing') : formatDateTime(m.endedAt)}${m.result === undefined ? '' : ` · ${m.result}`}`}
              />
            ))}
          </div>
        </Section>
      </div>
    )
  }

  const note: FormField = { key: 'note', label: L('备注', 'Note'), wide: true }
  const simple = (title: string, fields: FormField[], command: string, submitLabel: string, extra: Record<string, unknown> = {}): ReactNode => (
    <FormModal
      title={title}
      description={eq?.name}
      fields={fields}
      submitLabel={submitLabel}
      onClose={close}
      onSubmit={values => submit(command, { id, ...extra, ...formParams(values, fields) }, submitLabel)}
    />
  )

  return (
    <>
      <DetailShell title={eq?.name ?? id} description={eq === undefined ? undefined : eq.id} onClose={onClose}>{body()}</DetailShell>
      {eq !== undefined && dialog === 'label' && <LabelModal specs={[{ code: eq.barcode, title: eq.name, subtitle: eq.id }]} onClose={close} />}
      {eq !== undefined && dialog === 'use' && simple(L('开始使用', 'Start use'), [
        personField(schema, 'user', L('使用人', 'User'), { required: true }), projectField(schema), { key: 'purpose', label: L('用途', 'Purpose') },
        { key: 'sampleIds', label: L('关联样品（编号，逗号分隔）', 'Samples (ids, comma separated)'), wide: true }, note,
      ], 'equipment.use-start', L('开始使用', 'Start use'))}
      {eq !== undefined && dialog === 'end-use' && simple(L('结束使用', 'End use'), [note], 'equipment.use-end', L('结束使用', 'End use'))}
      {eq !== undefined && dialog === 'reserve' && (() => {
        const fields: FormField[] = [
          personField(schema, 'user', L('预约人', 'Reserved by'), { required: true }),
          projectField(schema),
          { key: 'start', label: L('开始', 'Start'), kind: 'datetime', required: true },
          { key: 'end', label: L('结束', 'End'), kind: 'datetime', required: true },
          note,
        ]
        return (
          <FormModal
            title={L('预约设备', 'Reserve equipment')}
            description={eq.name}
            fields={fields}
            submitLabel={L('预约', 'Reserve')}
            onClose={close}
            onSubmit={values => submit('reservations.create', { equipment: id, ...formParams(values, fields) }, L('已预约', 'Reserved'))}
          />
        )
      })()}
      {eq !== undefined && dialog === 'maintain' && simple(L('维护/校准', 'Maintenance'), [
        { key: 'kind', label: L('类型', 'Kind'), required: true, placeholder: L('保养 / 校准 / 维修', 'service / calibration / repair') }, note,
      ], 'equipment.maintain-start', L('开始维护', 'Start'))}
      {eq !== undefined && dialog === 'end-maintain' && simple(L('结束维护', 'End maintenance'), [
        { key: 'result', label: L('结果', 'Result') }, { key: 'cost', label: L('费用', 'Cost'), kind: 'number' }, note,
      ], 'equipment.maintain-end', L('结束维护', 'End maintenance'))}
      {eq !== undefined && dialog === 'retire' && simple(L('停用设备', 'Retire equipment'), [
        { key: 'reason', label: L('停用原因', 'Reason'), required: true, wide: true },
      ], 'equipment.retire', L('停用', 'Retire'))}
      {eq !== undefined && dialog === 'edit' && (() => {
        const fields: FormField[] = [
          { key: 'name', label: L('名称', 'Name'), initial: eq.name, required: true },
          { key: 'model', label: L('型号', 'Model'), initial: eq.model ?? '' },
          { key: 'serial', label: L('序列号', 'Serial'), initial: eq.serial ?? '' },
          { key: 'category', label: L('分类', 'Category'), initial: eq.category ?? '' },
          { key: 'location', label: L('位置', 'Location'), initial: eq.locationText ?? '' },
          personField(schema, 'owner', L('负责人', 'Owner'), { initial: eq.owner ?? '' }),
          { ...note, initial: eq.note ?? '' },
          ...customFormFields(schema?.customFields.equipment ?? [], 'f.', eq.fields),
        ]
        return (
          <FormModal
            title={L('编辑设备', 'Edit equipment')}
            fields={fields}
            submitLabel={L('保存', 'Save')}
            onClose={close}
            onSubmit={values => submit('equipment.update', { id, ...formParams(values, fields) }, L('已保存', 'Saved'))}
          />
        )
      })()}
      {typeof dialog === 'object' && (
        <ConfirmModal
          title={L('取消预约', 'Cancel reservation')}
          text={`${formatDateTime(dialog.cancel.start)} → ${formatDateTime(dialog.cancel.end)} · ${dialog.cancel.user}`}
          submitLabel={L('取消预约', 'Cancel reservation')}
          onClose={close}
          onConfirm={() => submit('reservations.cancel', { id: dialog.cancel.id }, L('已取消', 'Cancelled'))}
        />
      )}
    </>
  )
}

export function EquipmentView({ lab }: { lab: LabApi }): ReactNode {
  const [search, setSearch] = useState('')
  const [q, setQ] = useState('')
  const [status, setStatus] = useState('')
  const [detail, setDetail] = useState<string | undefined>(undefined)
  const [creating, setCreating] = useState(false)

  useEffect(() => {
    const timer = setTimeout(() => { setQ(search.trim()) }, 250)
    return () => { clearTimeout(timer) }
  }, [search])

  const list = useQuery<Page<EquipmentRow>>(lab, 'equipment.list', { q: q === '' ? undefined : q, status: status === '' ? undefined : status, limit: 200 })
  const items = list.data?.items ?? []
  const schema = lab.schema

  const scanOrFilter = async (): Promise<void> => {
    if (search.trim() === '') return
    const result = await lab.exec<{ entity: string; id: string }>('scan', { code: search.trim() })
    if (result.ok && result.data.entity === 'equipment') {
      setDetail(result.data.id)
      setSearch('')
    }
  }

  const createFields: FormField[] = [
    { key: 'name', label: L('名称', 'Name'), required: true },
    { key: 'model', label: L('型号', 'Model') },
    { key: 'serial', label: L('序列号', 'Serial') },
    { key: 'category', label: L('分类', 'Category') },
    { key: 'location', label: L('位置', 'Location') },
    personField(schema, 'owner', L('负责人', 'Owner')),
    { key: 'barcode', label: L('条码（留空自动生成）', 'Barcode (blank = automatic)') },
    { key: 'note', label: L('备注', 'Note'), wide: true },
    ...customFormFields(schema?.customFields.equipment ?? [], 'f.'),
  ]

  const listBody = (): ReactNode => {
    if (list.error !== undefined && list.data === undefined) return <Notice text={formatError(list.error)} action={L('重试', 'Retry')} onAction={list.reload} />
    if (list.loading && list.data === undefined) return <Loading />
    if (items.length === 0) return <Empty text={L('没有设备：点击“登记设备”', 'No equipment yet: register one')} />
    return (
      <div className={S.list}>
        {items.map(e => (
          <Row
            key={e.id}
            glyph={icon(ICON.settings, 16)}
            title={e.name}
            meta={[e.id, e.model, e.locationText, e.currentUser === undefined ? undefined : `${L('使用人', 'User')} ${e.currentUser}`, e.nextReservation === undefined ? undefined : `${L('下次预约', 'Next')} ${formatDateTime(e.nextReservation.start)}`].filter(Boolean).join(' · ')}
            end={<StatusTag status={e.status} label={equipmentStatusLabel(e.status)} />}
            onClick={() => { setDetail(e.id) }}
            label={e.name}
          />
        ))}
      </div>
    )
  }

  return (
    <div className={S.view}>
      <PrimaryAction label={L('登记设备', 'Register')} onClick={() => { setCreating(true) }} />
      <div className={S.filters}>
        <FilterTabs
          label={L('设备状态', 'Equipment status')}
          value={status}
          onChange={setStatus}
          options={[{ value: '', label: L('全部', 'All') }, ...EQUIPMENT_STATUSES.map(s => ({ value: s as string, label: equipmentStatusLabel(s) }))]}
        />
      </div>
      <SearchField
        value={search}
        onChange={setSearch}
        placeholder={L('搜索设备，回车扫码', 'Search equipment, Enter to scan')}
        label={L('搜索设备', 'Search equipment')}
        onEnter={() => { void scanOrFilter() }}
      />
      {listBody()}
      {detail !== undefined && <EquipmentDetail id={detail} lab={lab} onClose={() => { setDetail(undefined) }} />}
      {creating && (
        <FormModal
          title={L('登记设备', 'Register equipment')}
          fields={createFields}
          submitLabel={L('登记', 'Register')}
          onClose={() => { setCreating(false) }}
          onSubmit={async values => {
            const result = await lab.exec('equipment.register', formParams(values, createFields))
            if (!result.ok) return formatError(result.error)
            lab.toast(L('已登记', 'Registered'))
            return undefined
          }}
        />
      )}
    </div>
  )
}
