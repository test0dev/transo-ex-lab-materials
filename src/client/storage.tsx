/** Four-level storage tree (fridge > cabinet > shelf > position) and the location picker built from it. */
import { useState, type ReactNode } from 'react'
import type { StorageTreeView } from '../core/storage-tree.ts'
import { L, storageKindLabel } from './i18n.ts'
import type { LabApi } from './model.ts'
import { Button, Tag, icon, ICON } from './primitives.ts'
import { ActionMenu, ConfirmModal, FormModal, Row, S, cx, formParams, type FormField, type Option } from './ui.tsx'
import css from './storage.module.css'

export interface Slot {
  id: string
  path: string
  free: number
}

/** Positions with remaining capacity, in tree order. */
export function freeSlots(tree: readonly StorageTreeView[]): Slot[] {
  const out: Slot[] = []
  const walk = (nodes: readonly StorageTreeView[]): void => {
    for (const n of nodes) {
      if (n.kind === 'position') {
        const free = (n.capacity ?? 1) - n.occupied
        if (free > 0) out.push({ id: n.id, path: n.path, free })
      } else walk(n.children)
    }
  }
  walk(tree)
  return out
}

export function slotOptions(tree: readonly StorageTreeView[], allowNone = true): Option[] {
  const slots = freeSlots(tree).map(s => ({ value: s.id, label: s.free > 1 ? `${s.path} (${String(s.free)})` : s.path }))
  return allowNone ? [{ value: '', label: '—' }, ...slots] : slots
}

const CHILD_KIND: Record<string, string> = { fridge: 'cabinet', cabinet: 'shelf', shelf: 'position' }

type Dialog =
  | { kind: 'add'; parent: StorageTreeView | undefined }
  | { kind: 'positions'; parent: StorageTreeView }
  | { kind: 'rename'; node: StorageTreeView }
  | { kind: 'remove'; node: StorageTreeView }

/** The node at the end of an id trail, plus the trail trimmed to the nodes that still exist. */
function resolveTrail(tree: readonly StorageTreeView[], trail: readonly string[]): StorageTreeView[] {
  const out: StorageTreeView[] = []
  let level: readonly StorageTreeView[] = tree
  for (const id of trail) {
    const node = level.find(n => n.id === id)
    if (node === undefined) break
    out.push(node)
    level = node.children
  }
  return out
}

const occupancyOf = (n: StorageTreeView): string => `${String(n.occupied)}/${String(n.capacityTotal)}`

/** Child-level hint shown in the empty state: what to add and why. */
const emptyHint = (parent: StorageTreeView | undefined): string => {
  if (parent === undefined) return L('还没有冰箱。先添加一台冰箱，再逐级添加柜、层架和位置。', 'No fridge yet. Add a fridge first, then cabinets, shelves and positions.')
  if (parent.kind === 'fridge') return L('这台冰箱里还没有柜。添加柜后，再往里加层架。', 'No cabinet in this fridge yet. Add one, then shelves inside it.')
  if (parent.kind === 'cabinet') return L('这个柜里还没有层架。添加层架后，再往里加位置。', 'No shelf in this cabinet yet. Add one, then positions on it.')
  return L('这个层架上还没有位置。位置是样品实际存放的最小单位，可以批量添加。', 'No position on this shelf yet. A position is where a sample actually sits; add several at once.')
}

export function StorageTree({ tree, lab, onPick }: {
  tree: readonly StorageTreeView[]
  lab: LabApi
  onPick: (id: string, path: string) => void
}): ReactNode {
  const [dialog, setDialog] = useState<Dialog | undefined>(undefined)
  const [trail, setTrail] = useState<string[]>([])
  const close = (): void => { setDialog(undefined) }

  const nameField: FormField = { key: 'name', label: L('名称', 'Name'), required: true }
  const run = async (command: string, params: Record<string, unknown>, success: string): Promise<string | undefined> => {
    const result = await lab.exec(command, params)
    if (!result.ok) return `${result.error.message}`
    lab.toast(success)
    return undefined
  }

  const chain = resolveTrail(tree, trail)
  const current = chain[chain.length - 1]
  const children = current === undefined ? tree : current.children
  const childKind = current === undefined ? 'fridge' : (CHILD_KIND[current.kind] ?? 'position')
  const childLabel = storageKindLabel(childKind)
  const goTo = (depth: number): void => { setTrail(chain.slice(0, depth).map(n => n.id)) }

  const rowMenu = (node: StorageTreeView): ReactNode => (
    <ActionMenu
      label={`${node.name} ${L('更多操作', 'More actions')}`}
      items={[
        { id: 'edit', label: node.kind === 'position' ? L('编辑名称与容量', 'Edit name and capacity') : L('重命名', 'Rename') },
        { id: 'remove', label: node.children.length > 0 ? L('删除（需先清空下级）', 'Delete (empty it first)') : node.occupied > 0 ? L('删除（位置上有样品）', 'Delete (holds samples)') : L('删除', 'Delete'), danger: true, disabled: node.children.length > 0 || node.occupied > 0 },
      ]}
      onSelect={id => { setDialog({ kind: id === 'edit' ? 'rename' : 'remove', node }) }}
    />
  )

  return (
    <div className={css.tree}>
      <nav className={css.crumbs} aria-label={L('存放位置层级', 'Storage path')}>
        <button type="button" className={cx(css.crumb, current === undefined && css.crumbCurrent)} aria-current={current === undefined ? 'location' : undefined} onClick={() => { goTo(0) }}>{L('全部冰箱', 'All fridges')}</button>
        {chain.map((n, i) => (
          <span key={n.id} className={css.crumbItem}>
            <span className={css.crumbSep} aria-hidden="true">/</span>
            <button type="button" className={cx(css.crumb, i === chain.length - 1 && css.crumbCurrent)} aria-current={i === chain.length - 1 ? 'location' : undefined} onClick={() => { goTo(i + 1) }}>{n.name}</button>
          </span>
        ))}
      </nav>

      <div className={css.levelHead}>
        <div className={css.levelText}>
          <h2 className={css.levelTitle}>{current === undefined ? L('冰箱', 'Fridges') : current.name}</h2>
          <span className={css.levelMeta}>
            {current === undefined
              ? L(`共 ${String(tree.length)} 台 · 进入冰箱后可管理柜、层架与位置`, `${String(tree.length)} in total · open one to manage cabinets, shelves and positions`)
              : `${storageKindLabel(current.kind)} · ${L('已占用', 'Occupied')} ${occupancyOf(current)}`}
          </span>
        </div>
        <div className={css.levelActions}>
          {current !== undefined && <Button size="sm" variant="outline" onClick={() => { onPick(current.id, current.path) }}>{L('查看样品', 'View samples')}</Button>}
          {current?.kind === 'shelf' && <Button size="sm" variant="outline" onClick={() => { setDialog({ kind: 'positions', parent: current }) }}>{L('批量添加位置', 'Add positions in bulk')}</Button>}
          <Button size="sm" variant={children.length === 0 ? 'primary' : 'outline'} icon={icon(ICON.plus, 16)} onClick={() => { setDialog({ kind: 'add', parent: current }) }}>{L('添加', 'Add')}{childLabel}</Button>
          {current !== undefined && rowMenu(current)}
        </div>
      </div>

      {children.length === 0 && <div className={css.guide}>{emptyHint(current)}</div>}
      <div className={S.list}>
        {children.map(n => {
          const leaf = n.kind === 'position'
          const below = CHILD_KIND[n.kind]
          return (
            <Row
              key={n.id}
              glyph={icon(leaf ? ICON.archive : ICON.folder, 16)}
              title={n.name}
              meta={leaf
                ? [n.note, n.capacityTotal > 1 ? L(`容量 ${String(n.capacityTotal)}`, `Capacity ${String(n.capacityTotal)}`) : undefined].filter(Boolean).join(' · ')
                : [below === undefined ? undefined : L(`${String(n.children.length)} 个${storageKindLabel(below)}`, `${String(n.children.length)} ${storageKindLabel(below).toLowerCase()}(s)`), n.note].filter(Boolean).join(' · ')}
              onClick={() => { if (leaf) onPick(n.id, n.path); else setTrail([...chain.map(c => c.id), n.id]) }}
              label={leaf ? `${L('查看样品', 'View samples')} ${n.name}` : `${L('进入', 'Open')} ${n.name}`}
              end={(
                <>
                  <Tag tone={n.occupied >= n.capacityTotal && n.capacityTotal > 0 ? 'warning' : 'neutral'}>{`${L('已占用', 'Occupied')} ${occupancyOf(n)}`}</Tag>
                  {rowMenu(n)}
                </>
              )}
            />
          )
        })}
      </div>

      {dialog?.kind === 'add' && (() => {
        const kind = dialog.parent === undefined ? 'fridge' : (CHILD_KIND[dialog.parent.kind] ?? 'position')
        const fields: FormField[] = [nameField, ...(kind === 'position' ? [{ key: 'capacity', label: L('容量（个）', 'Capacity (items)'), kind: 'number' as const, initial: '1' }] : []), { key: 'note', label: L('备注', 'Note') }]
        return (
          <FormModal
            title={`${L('添加', 'Add')} ${storageKindLabel(kind)}`}
            description={dialog.parent?.path}
            fields={fields}
            submitLabel={L('添加', 'Add')}
            onClose={close}
            onSubmit={values => run('storage.add', { ...formParams(values, fields), ...(dialog.parent === undefined ? {} : { parent: dialog.parent.id }) }, L('已添加', 'Added'))}
          />
        )
      })()}
      {dialog?.kind === 'positions' && (() => {
        const fields: FormField[] = [
          { key: 'prefix', label: L('名称前缀', 'Name prefix'), required: true, initial: 'A' },
          { key: 'count', label: L('数量', 'Count'), kind: 'number', required: true, initial: '10' },
          { key: 'capacity', label: L('每位容量', 'Capacity each'), kind: 'number', initial: '1' },
        ]
        return (
          <FormModal
            title={L('批量添加位置', 'Add positions in bulk')}
            description={dialog.parent.path}
            fields={fields}
            submitLabel={L('添加', 'Add')}
            onClose={close}
            onSubmit={values => {
              const count = Math.min(Math.max(Math.trunc(Number(values.count)), 1), 200)
              const names = Array.from({ length: count }, (_, i) => `${String(values.prefix)}${String(i + 1)}`)
              return run('storage.add-positions', { parent: dialog.parent.id, names, capacity: values.capacity === '' ? undefined : Number(values.capacity) }, L('已添加', 'Added'))
            }}
          />
        )
      })()}
      {dialog?.kind === 'rename' && (() => {
        const fields: FormField[] = [
          { ...nameField, initial: dialog.node.name },
          ...(dialog.node.kind === 'position' ? [{ key: 'capacity', label: L('容量（个）', 'Capacity (items)'), kind: 'number' as const, initial: String(dialog.node.capacity ?? 1) }] : []),
          { key: 'note', label: L('备注', 'Note'), initial: dialog.node.note ?? '' },
        ]
        return (
          <FormModal
            title={L('编辑', 'Edit')}
            description={dialog.node.path}
            fields={fields}
            submitLabel={L('保存', 'Save')}
            onClose={close}
            onSubmit={values => run('storage.update', { id: dialog.node.id, ...formParams(values, fields) }, L('已保存', 'Saved'))}
          />
        )
      })()}
      {dialog?.kind === 'remove' && (
        <ConfirmModal
          title={L('删除节点', 'Delete node')}
          text={dialog.node.path}
          submitLabel={L('删除', 'Delete')}
          onClose={close}
          onConfirm={() => run('storage.remove', { id: dialog.node.id }, L('已删除', 'Deleted'))}
        />
      )}
    </div>
  )
}
