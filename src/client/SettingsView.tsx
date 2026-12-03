/** Settings: four categories (General, Reference data, Custom fields, Data tools), in Transo Reasona's Settings-panel vocabulary. */
import { useState, type ReactNode } from 'react'
import { SAMPLE_TYPE_ICONS, defaultTypeIcon, isSampleTypeIcon } from '../core/enums.ts'
import type { CustomFieldsConfig, FieldDef, FieldType } from '../core/fields.ts'
import type { InfoResponse } from '../shared/protocol.ts'
import { L } from './i18n.ts'
import { formatError, useQuery, type LabApi } from './model.ts'
import { Button, Input, PathLabel, Tag, icon, ICON } from './primitives.ts'
import { sampleTypeIcon } from './type-icons.tsx'
import { FormModal, Notice, Row, cx, type FormField } from './ui.tsx'
import css from './settings.module.css'

interface DoctorReport {
  ok: boolean
  issues: { check: string; id: string; message: string; fixed?: boolean }[]
}

type Scope = 'material' | 'batch' | 'document' | 'equipment'
const SCOPES: readonly Scope[] = ['material', 'batch', 'document', 'equipment']
const scopeLabel = (s: Scope): string => ({ material: L('物料', 'Material'), batch: L('批次', 'Batch'), document: L('单据', 'Document'), equipment: L('设备', 'Equipment') })[s]

type Category = 'general' | 'reference' | 'fields' | 'data'
const categories = (): { id: Category; label: string }[] => [
  { id: 'general', label: L('通用', 'General') },
  { id: 'reference', label: L('基础数据', 'Reference data') },
  { id: 'fields', label: L('自定义字段', 'Custom fields') },
  { id: 'data', label: L('数据维护', 'Data tools') },
]

/** A titled group of settings with an optional description and header actions. */
function Group({ title, description, actions, children }: { title: string; description?: string; actions?: ReactNode; children: ReactNode }): ReactNode {
  return (
    <section className={css.group}>
      <div className={css.groupHead}>
        <div className={css.groupText}>
          <h2 className={css.groupTitle}>{title}</h2>
          {description !== undefined && <span className={css.groupDescription}>{description}</span>}
        </div>
        {actions !== undefined && <div className={css.groupActions}>{actions}</div>}
      </div>
      <div className={css.groupBody}>{children}</div>
    </section>
  )
}

/** One setting: title + description on the left, the control on the right, optional full-width content below. */
function Setting({ title, description, control, below }: { title: string; description?: ReactNode; control?: ReactNode; below?: ReactNode }): ReactNode {
  return (
    <div className={css.setting}>
      <div className={css.settingText}>
        <span className={css.settingTitle}>{title}</span>
        {description !== undefined && description !== '' && <span className={css.settingDescription}>{description}</span>}
      </div>
      {control !== undefined && <div className={css.settingControl}>{control}</div>}
      {below !== undefined && <div className={css.settingBelow}>{below}</div>}
    </div>
  )
}

interface Column<T> {
  key: string
  header: string
  render: (row: T) => ReactNode
  /** Fixed width for narrow columns (index, flags, actions). */
  narrow?: boolean
  end?: boolean
}

/** A plain table of rows: muted header, one rule per row, an optional "empty" line. */
function DataTable<T>({ columns, rows, rowKey, empty, label }: { columns: Column<T>[]; rows: T[]; rowKey: (row: T) => string; empty: string; label: string }): ReactNode {
  return (
    <div className={css.tableWrap}>
      <table className={css.table} aria-label={label}>
        <thead>
          <tr>
            {columns.map(c => <th key={c.key} scope="col" className={cx(c.narrow && css.cellNarrow, c.end && css.cellEnd)}>{c.header}</th>)}
          </tr>
        </thead>
        <tbody>
          {rows.map(row => (
            <tr key={rowKey(row)}>
              {columns.map(c => <td key={c.key} className={cx(c.narrow && css.cellNarrow, c.end && css.cellEnd)}>{c.render(row)}</td>)}
            </tr>
          ))}
          {rows.length === 0 && <tr><td colSpan={columns.length} className={css.tableEmpty}>{empty}</td></tr>}
        </tbody>
      </table>
    </div>
  )
}

const removeButton = (label: string, onClick: () => void): ReactNode => (
  <Button size="sm" variant="ghost" aria-label={label} icon={icon(ICON.trash, 16)} onClick={onClick} />
)

/** A one-column reference list (people, projects) as a table with an inline add row. */
function ListTable({ title, description, column, items, placeholder, onSave }: { title: string; description: string; column: string; items: string[]; placeholder: string; onSave: (next: string[]) => Promise<void> }): ReactNode {
  const [draft, setDraft] = useState('')
  const add = async (): Promise<void> => {
    const value = draft.trim()
    if (value === '' || items.includes(value)) return
    await onSave([...items, value])
    setDraft('')
  }
  const rows = items.map((name, index) => ({ name, index }))
  return (
    <Group
      title={title}
      description={description}
      actions={(
        <div className={css.addRow}>
          <Input className={css.addInput} value={draft} placeholder={placeholder} aria-label={title} onChange={event => { setDraft(event.currentTarget.value) }} onKeyDown={event => { if (event.key === 'Enter' && !event.nativeEvent.isComposing) void add() }} />
          <Button size="sm" variant="outline" icon={icon(ICON.plus, 16)} disabled={draft.trim() === ''} onClick={() => { void add() }}>{L('添加', 'Add')}</Button>
        </div>
      )}
    >
      <DataTable
        label={title}
        rows={rows}
        rowKey={r => r.name}
        empty={L('尚未配置', 'Not configured')}
        columns={[
          { key: 'index', header: '#', narrow: true, render: r => String(r.index + 1) },
          { key: 'name', header: column, render: r => r.name },
          { key: 'actions', header: '', narrow: true, end: true, render: r => removeButton(`${L('移除', 'Remove')} ${r.name}`, () => { void onSave(items.filter(i => i !== r.name)) }) },
        ]}
      />
    </Group>
  )
}

const fieldTypeLabel = (t: FieldType): string => ({ text: L('文本', 'Text'), number: L('数字', 'Number'), date: L('日期', 'Date'), select: L('选项', 'Choice'), bool: L('是/否', 'Yes/No') })[t]

interface FieldRow {
  id: string
  scope: string
  def: FieldDef
  remove: () => void
}

export function SettingsView({ lab, info, operator, onOperator }: {
  lab: LabApi
  info: InfoResponse | undefined
  operator: string
  onOperator: (value: string) => void
}): ReactNode {
  const schema = lab.schema
  const alerts = useQuery<{ expiringDays: number }>(lab, 'alerts', {})
  const [category, setCategory] = useState<Category>('general')
  const [dialog, setDialog] = useState<'alerts' | 'fieldAdd' | 'typeAdd' | undefined>(undefined)
  const [editType, setEditType] = useState<string | undefined>(undefined)
  const [report, setReport] = useState<DoctorReport | undefined>(undefined)
  const close = (): void => { setDialog(undefined) }

  const saveConfig = async (name: string, value: unknown, success = L('已保存', 'Saved')): Promise<string | undefined> => {
    const result = await lab.exec('config.set', { name, value })
    if (!result.ok) return formatError(result.error)
    lab.toast(success)
    return undefined
  }

  const applyPresets = async (): Promise<void> => {
    const result = await lab.exec('fields.apply-presets')
    if (result.ok) lab.toast(L('已补全预设类型与字段（不覆盖已有）', 'Preset types and fields added (nothing overwritten)'))
    else lab.toast(formatError(result.error))
  }

  const iconField = (typeKey: string, stored: string | undefined): FormField => ({ key: 'icon', label: L('图标', 'Icon'), kind: 'icons', wide: true, initial: isSampleTypeIcon(stored) ? stored : defaultTypeIcon(typeKey) })

  const runDoctor = async (fix: boolean): Promise<void> => {
    const result = await lab.exec<DoctorReport>('doctor', { fix })
    if (result.ok) setReport(result.data)
    else lab.toast(formatError(result.error))
  }

  const exportData = async (): Promise<void> => {
    const result = await lab.exec<unknown>('export')
    if (!result.ok) {
      lab.toast(formatError(result.error))
      return
    }
    const blob = new Blob([JSON.stringify(result.data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = `lab-materials-${new Date().toISOString().slice(0, 10)}.json`
    anchor.click()
    setTimeout(() => { URL.revokeObjectURL(url) }, 10_000)
  }

  const cf = schema?.customFields
  const saveFields = (next: CustomFieldsConfig): Promise<string | undefined> => saveConfig('custom-fields', next)
  const expiringDays = alerts.data?.expiringDays ?? 30

  return (
    <div className={css.settings}>
      <div className={css.layout}>
        <nav className={css.nav} aria-label={L('设置分类', 'Settings categories')}>
          {categories().map(c => (
            <button
              key={c.id}
              type="button"
              className={cx(css.navCell, category === c.id && css.navCellActive)}
              aria-current={category === c.id ? 'page' : undefined}
              onClick={() => { setCategory(c.id) }}
            >
              {c.label}
            </button>
          ))}
        </nav>

        <div className={css.content}>
          {category === 'general' && (
            <>
              <Group title={L('操作人', 'Operator')} description={L('写入审计记录，用来区分谁做了什么。', 'Written to the audit trail to tell who did what.')}>
                <Setting
                  title={L('操作人姓名', 'Operator name')}
                  description={L('不做权限控制；只保存在本机浏览器。', 'No permission checks; stored in this browser only.')}
                  control={(
                    <Input
                      className={css.settingInput}
                      value={operator}
                      placeholder={info?.operator ?? ''}
                      aria-label={L('操作人', 'Operator')}
                      onChange={event => { onOperator(event.currentTarget.value) }}
                    />
                  )}
                />
              </Group>

              <Group title={L('数据位置', 'Data location')} description={L('所有数据以 JSON 文件保存在本机，可直接备份或用命令行读写。', 'Everything is stored as local JSON files; back it up or use the CLI to read and write it.')}>
                {info === undefined ? <Notice text={L('无法读取插件信息', 'Plugin info is unavailable')} /> : (
                  <>
                    <Setting
                      title={L('数据目录', 'Data directory')}
                      description={L('在插件配置中设置 dataDir，或设置环境变量 LAB_MATERIALS_DATA_DIR 可更换位置。', 'Change it with the dataDir plugin option or the LAB_MATERIALS_DATA_DIR environment variable.')}
                      below={<PathLabel path={info.dataDir} />}
                    />
                    <Setting
                      title={L('存放位置索引', 'Storage index')}
                      description={L('冰箱 / 柜 / 层架 / 位置 四级树，在「样品 → 存放位置」中维护。', 'The fridge / cabinet / shelf / position tree is maintained under Samples → Storage.')}
                      below={<span>config/storage-tree.json</span>}
                    />
                    <Setting
                      title={L('命令行', 'Command line')}
                      description={L('供脚本与 Agent 调用，输出统一的 JSON。', 'For scripts and agents; prints a uniform JSON envelope.')}
                      below={<span>{`node ${info.cli}`}</span>}
                    />
                    <Setting title={L('技能', 'Skills')} description={info.skills.join(', ')} />
                  </>
                )}
              </Group>

              <Group title={L('效期预警', 'Expiry alert')} description={L('批次临近到期时在物料页提醒。', 'Batches close to expiry are flagged on the Materials tab.')}>
                <Setting
                  title={L('提前预警天数', 'Warning lead time')}
                  description={L(`批次到期前 ${String(expiringDays)} 天开始预警`, `Warn ${String(expiringDays)} days before a batch expires`)}
                  control={<Button size="sm" variant="outline" onClick={() => { setDialog('alerts') }}>{L('编辑', 'Edit')}</Button>}
                />
              </Group>
            </>
          )}

          {category === 'reference' && (
            <>
              <ListTable
                title={L('人员', 'People')}
                description={L('用于样品持有人、设备使用人等下拉选择。', 'Options for sample holders, equipment users and similar pickers.')}
                column={L('姓名', 'Name')}
                items={schema?.people ?? []}
                placeholder={L('姓名', 'Name')}
                onSave={async next => { await saveConfig('people', { people: next }) }}
              />
              <ListTable
                title={L('项目', 'Projects')}
                description={L('项目代码用于标记样品、领用与设备使用的归属。', 'Project codes tag the owner of samples, stock issues and equipment use.')}
                column={L('项目代码', 'Project code')}
                items={schema?.projects ?? []}
                placeholder={L('项目代码', 'Project code')}
                onSave={async next => { await saveConfig('projects', { projects: next }) }}
              />
            </>
          )}

          {category === 'fields' && cf !== undefined && (() => {
            const fieldRows: FieldRow[] = [
              ...Object.entries(cf.sampleTypes).flatMap(([key, def]) => def.fields.map(f => ({
                id: `type:${key}:${f.key}`,
                scope: `${L('样品', 'Sample')} · ${def.label}`,
                def: f,
                remove: () => { void saveFields({ ...cf, sampleTypes: { ...cf.sampleTypes, [key]: { ...def, fields: def.fields.filter(x => x.key !== f.key) } } }) },
              }))),
              ...SCOPES.flatMap(scope => cf[scope].map(f => ({
                id: `${scope}:${f.key}`,
                scope: scopeLabel(scope),
                def: f,
                remove: () => { void saveFields({ ...cf, [scope]: cf[scope].filter(x => x.key !== f.key) }) },
              }))),
            ]
            const typeRows = Object.entries(cf.sampleTypes).map(([key, def]) => ({ key, label: def.label, icon: def.icon, count: def.fields.length }))
            return (
              <>
                <Group
                  title={L('样品类型', 'Sample types')}
                  description={L('每种样品类型可以有自己的字段。点一行的编辑可以更换图标。', 'Each sample type can carry its own fields. Edit a row to change its icon.')}
                  actions={<Button size="sm" variant="outline" icon={icon(ICON.plus, 16)} onClick={() => { setDialog('typeAdd') }}>{L('新增样品类型', 'Add sample type')}</Button>}
                >
                  <DataTable
                    label={L('样品类型', 'Sample types')}
                    rows={typeRows}
                    rowKey={r => r.key}
                    empty={L('尚无样品类型', 'No sample types')}
                    columns={[
                      { key: 'icon', header: L('图标', 'Icon'), narrow: true, render: r => <span className={css.typeIcon}>{sampleTypeIcon(r.icon, r.key, 18)}</span> },
                      { key: 'label', header: L('名称', 'Name'), render: r => r.label },
                      { key: 'key', header: L('标识', 'Key'), render: r => <span className={css.mono}>{r.key}</span> },
                      { key: 'count', header: L('字段数', 'Fields'), narrow: true, render: r => String(r.count) },
                      { key: 'actions', header: '', narrow: true, end: true, render: r => <Button size="sm" variant="ghost" aria-label={`${L('编辑', 'Edit')} ${r.label}`} icon={icon(ICON.edit, 16)} onClick={() => { setEditType(r.key) }} /> },
                    ]}
                  />
                </Group>

                <Group
                  title={L('自定义字段', 'Custom fields')}
                  description={L('适用于样品类型、物料、批次、单据和设备；删除字段不会迁移已有数据。', 'Apply to sample types, materials, batches, documents and equipment; deleting a field does not migrate existing data.')}
                  actions={(
                    <>
                      <Button size="sm" variant="outline" onClick={() => { void applyPresets() }}>{L('补全预设字段', 'Add preset fields')}</Button>
                      <Button size="sm" variant="outline" icon={icon(ICON.plus, 16)} onClick={() => { setDialog('fieldAdd') }}>{L('新增字段', 'Add field')}</Button>
                    </>
                  )}
                >
                  <DataTable
                    label={L('自定义字段', 'Custom fields')}
                    rows={fieldRows}
                    rowKey={r => r.id}
                    empty={L('还没有自定义字段', 'No custom fields yet')}
                    columns={[
                      { key: 'scope', header: L('适用对象', 'Applies to'), render: r => r.scope },
                      { key: 'label', header: L('名称', 'Label'), render: r => r.def.label },
                      { key: 'key', header: L('标识', 'Key'), render: r => <span className={css.mono}>{r.def.key}</span> },
                      { key: 'type', header: L('类型', 'Type'), render: r => <Tag tone="neutral">{fieldTypeLabel(r.def.type)}</Tag> },
                      { key: 'detail', header: L('单位 / 选项', 'Unit / choices'), render: r => [r.def.unit, r.def.options?.join(' / ')].filter(Boolean).join(' ') || '—' },
                      { key: 'required', header: L('必填', 'Required'), narrow: true, render: r => (r.def.required === true ? L('是', 'Yes') : '—') },
                      { key: 'actions', header: '', narrow: true, end: true, render: r => removeButton(`${L('删除', 'Delete')} ${r.def.label}`, r.remove) },
                    ]}
                  />
                </Group>
              </>
            )
          })()}

          {category === 'data' && (
            <Group title={L('数据维护', 'Data tools')} description={L('检查文件完整性、修复索引，或导出全部数据。', 'Check file integrity, repair indexes or export everything.')}>
              <Setting
                title={L('检查完整性', 'Check integrity')}
                description={L('只读检查，列出引用丢失、重复编号等问题。', 'Read-only: lists broken references, duplicate numbers and similar problems.')}
                control={<Button size="sm" variant="outline" onClick={() => { void runDoctor(false) }}>{L('检查', 'Check')}</Button>}
              />
              <Setting
                title={L('检查并修复', 'Check and fix')}
                description={L('自动修复能安全修复的问题。', 'Fixes whatever can be repaired safely.')}
                control={<Button size="sm" variant="outline" onClick={() => { void runDoctor(true) }}>{L('检查并修复', 'Check and fix')}</Button>}
              />
              <Setting
                title={L('导出数据', 'Export data')}
                description={L('下载包含全部记录的 JSON 文件。', 'Download one JSON file with every record.')}
                control={<Button size="sm" variant="outline" icon={icon(ICON.download, 16)} onClick={() => { void exportData() }}>{L('导出 JSON', 'Export JSON')}</Button>}
              />
              {report !== undefined && (
                <Setting
                  title={L('检查结果', 'Result')}
                  below={report.issues.length === 0
                    ? <Notice text={L('数据完整，没有发现问题', 'No problems found')} />
                    : <Notice text={`${L('发现问题', 'Problems')} (${String(report.issues.length)}): ${report.issues.slice(0, 10).map(i => `${i.check} ${i.id}: ${i.message}${i.fixed === true ? ` (${L('已修复', 'fixed')})` : ''}`).join('; ')}`} />}
                />
              )}
            </Group>
          )}
        </div>
      </div>

      {dialog === 'alerts' && (
        <FormModal
          title={L('效期预警', 'Expiry alert')}
          fields={[{ key: 'days', label: L('提前天数', 'Days ahead'), kind: 'number', initial: String(alerts.data?.expiringDays ?? 30), required: true }]}
          submitLabel={L('保存', 'Save')}
          onClose={close}
          onSubmit={values => saveConfig('alerts', { expiringDays: Number(values.days) })}
        />
      )}
      {dialog === 'typeAdd' && cf !== undefined && (
        <FormModal
          title={L('新增样品类型', 'Add sample type')}
          fields={[
            { key: 'key', label: L('标识（字母数字下划线）', 'Key (letters, digits, underscore)'), required: true },
            { key: 'label', label: L('名称', 'Label'), required: true },
            iconField('general', 'vial'),
          ]}
          submitLabel={L('添加', 'Add')}
          onClose={close}
          onSubmit={values => saveFields({ ...cf, sampleTypes: { ...cf.sampleTypes, [String(values.key).trim()]: { label: String(values.label).trim(), icon: SAMPLE_TYPE_ICONS.find(k => k === values.icon) ?? 'vial', fields: [] } } })}
        />
      )}
      {editType !== undefined && cf?.sampleTypes[editType] !== undefined && (() => {
        const def = cf.sampleTypes[editType]
        if (def === undefined) return null
        return (
          <FormModal
            title={L('编辑样品类型', 'Edit sample type')}
            description={editType}
            fields={[{ key: 'label', label: L('名称', 'Label'), required: true, initial: def.label }, iconField(editType, def.icon)]}
            submitLabel={L('保存', 'Save')}
            onClose={() => { setEditType(undefined) }}
            onSubmit={values => saveFields({ ...cf, sampleTypes: { ...cf.sampleTypes, [editType]: { ...def, label: String(values.label).trim(), icon: SAMPLE_TYPE_ICONS.find(k => k === values.icon) ?? 'vial' } } })}
          />
        )
      })()}
      {dialog === 'fieldAdd' && cf !== undefined && (() => {
        const scopes = [
          ...Object.entries(cf.sampleTypes).map(([k, d]) => ({ value: `type:${k}`, label: `${L('样品', 'Sample')} · ${d.label}` })),
          ...SCOPES.map(sc => ({ value: sc, label: scopeLabel(sc) })),
        ]
        const fields = (v: Record<string, string | boolean>): FormField[] => [
          { key: 'scope', label: L('适用对象', 'Applies to'), kind: 'select', options: scopes, initial: scopes[0]?.value ?? '' },
          { key: 'key', label: L('标识（字母数字下划线）', 'Key (letters, digits, underscore)'), required: true },
          { key: 'label', label: L('显示名称', 'Label'), required: true },
          { key: 'type', label: L('类型', 'Type'), kind: 'select', options: (['text', 'number', 'date', 'select', 'bool'] as const).map(t => ({ value: t, label: t })), initial: 'text' },
          ...(v.type === 'select' ? [{ key: 'options', label: L('选项（逗号分隔）', 'Options (comma separated)'), required: true, wide: true }] : []),
          ...(v.type === 'number' ? [{ key: 'unit', label: L('单位', 'Unit') }] : []),
          { key: 'required', label: L('必填', 'Required'), kind: 'bool' },
        ]
        return (
          <FormModal
            title={L('新增字段', 'Add field')}
            fields={fields}
            submitLabel={L('添加', 'Add')}
            onClose={close}
            onSubmit={values => {
              const def: FieldDef = {
                key: String(values.key).trim(),
                label: String(values.label).trim(),
                type: values.type as FieldType,
                ...(values.required === true ? { required: true } : {}),
                ...(values.type === 'select' ? { options: String(values.options ?? '').split(',').map(o => o.trim()).filter(Boolean) } : {}),
                ...(values.type === 'number' && String(values.unit ?? '').trim() !== '' ? { unit: String(values.unit).trim() } : {}),
              }
              const scope = String(values.scope)
              if (scope.startsWith('type:')) {
                const typeKey = scope.slice(5)
                const current = cf.sampleTypes[typeKey]
                if (current === undefined) return Promise.resolve(L('样品类型不存在', 'Unknown sample type'))
                return saveFields({ ...cf, sampleTypes: { ...cf.sampleTypes, [typeKey]: { ...current, fields: [...current.fields, def] } } })
              }
              const key = scope as Scope
              return saveFields({ ...cf, [key]: [...cf[key], def] })
            }}
          />
        )
      })()}
    </div>
  )
}
