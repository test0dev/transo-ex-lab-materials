/** Two-language copy: every string is written once as a zh/en pair at its call site. */

function detectZh(): boolean {
  if (typeof document === 'undefined') return true
  const lang = document.documentElement.lang || (typeof navigator === 'undefined' ? '' : navigator.language)
  // Chinese is the default copy; only an explicit non-Chinese UI language switches to English.
  return lang === '' || lang.toLowerCase().startsWith('zh')
}

export const isZh = detectZh()

/** Pick the string for the active UI language. */
export function L(zh: string, en: string): string {
  return isZh ? zh : en
}

const pair = (zh: string, en: string): string => L(zh, en)

export const sampleStatusLabel = (s: string): string => ({
  registered: pair('已登记', 'Registered'),
  in_stock: pair('在库', 'In stock'),
  dispensed: pair('已分发', 'Dispensed'),
  in_transit: pair('流转中', 'In transit'),
  returned: pair('已归还', 'Returned'),
  discarded: pair('已废弃', 'Discarded'),
})[s] ?? s

export const equipmentStatusLabel = (s: string): string => ({
  available: pair('可用', 'Available'),
  in_use: pair('使用中', 'In use'),
  maintenance: pair('维护中', 'Maintenance'),
  retired: pair('已停用', 'Retired'),
})[s] ?? s

export const typeIconLabel = (s: string): string => ({
  vial: pair('样品管', 'Vial'), droplet: pair('液滴', 'Drop'), droplets: pair('多液滴', 'Drops'), microscope: pair('显微镜', 'Microscope'),
  cell: pair('细胞', 'Cell'), dna: 'DNA', pipette: pair('移液器', 'Pipette'), molecule: pair('分子', 'Molecule'),
  flask: pair('锥形瓶', 'Flask'), beaker: pair('烧杯', 'Beaker'), rack: pair('试管架', 'Rack'), syringe: pair('注射器', 'Syringe'),
  virus: pair('病毒', 'Virus'), brain: pair('组织', 'Tissue'), biohazard: pair('生物危害', 'Biohazard'), pill: pair('化合物', 'Compound'),
  ring: pair('环状', 'Ring'), thermometer: pair('温度计', 'Thermometer'),
})[s] ?? s

export const txLabel = (s: string): string => ({
  receive: pair('入库', 'Receive'),
  issue: pair('领用', 'Issue'),
  return: pair('退库', 'Return'),
  stocktake: pair('盘点', 'Stocktake'),
  scrap: pair('报废', 'Scrap'),
})[s] ?? s

export const storageKindLabel = (s: string): string => ({
  fridge: pair('冰箱', 'Fridge'),
  cabinet: pair('柜', 'Cabinet'),
  shelf: pair('层架', 'Shelf'),
  position: pair('位置', 'Position'),
})[s] ?? s

export const entityLabel = (s: string): string => ({
  sample: pair('样品', 'Sample'),
  material: pair('物料', 'Material'),
  batch: pair('批次', 'Batch'),
  equipment: pair('设备', 'Equipment'),
})[s] ?? s

export const actionLabel = (s: string): string => ({
  register: pair('登记', 'Register'),
  store: pair('入库存放', 'Store'),
  dispense: pair('分发', 'Dispense'),
  transfer: pair('转移', 'Transfer'),
  return: pair('归还', 'Return'),
  discard: pair('废弃', 'Discard'),
  derive: pair('衍生', 'Derive'),
  update: pair('编辑', 'Edit'),
  create: pair('创建', 'Create'),
  'derive-parent': pair('已衍生子样品', 'Derived children'),
  approve: pair('通过', 'Approve'),
  reject: pair('退回', 'Reject'),
  cancel: pair('取消', 'Cancel'),
  reserve: pair('预约', 'Reserve'),
  'override-cancel': pair('冲突预约被取消', 'Overridden reservation'),
  request: pair('提交审批', 'Approval requested'),
  add: pair('添加', 'Add'),
  remove: pair('删除', 'Remove'),
  'use-start': pair('开始使用', 'Start use'),
  'use-end': pair('结束使用', 'End use'),
  'maintain-start': pair('开始维护', 'Start maintenance'),
  'maintain-end': pair('结束维护', 'End maintenance'),
  retire: pair('停用', 'Retire'),
  receive: pair('入库', 'Receive'),
  issue: pair('领用', 'Issue'),
  stocktake: pair('盘点', 'Stocktake'),
  scrap: pair('报废', 'Scrap'),
})[s] ?? s

/** Status label from any entity's status vocabulary. */
export const anyStatusLabel = (s: string): string => {
  for (const f of [sampleStatusLabel, equipmentStatusLabel]) {
    const label = f(s)
    if (label !== s) return label
  }
  return ({ pending: pair('待审批', 'Pending'), approved: pair('已批准', 'Approved'), rejected: pair('已驳回', 'Rejected'), booked: pair('已预约', 'Booked') })[s] ?? s
}

const CODE_LABELS: Record<string, [string, string]> = {
  invalid: ['参数有误', 'Invalid input'],
  not_found: ['未找到', 'Not found'],
  conflict: ['冲突', 'Conflict'],
  state: ['状态不允许', 'Not allowed in this state'],
  locked: ['数据目录被占用', 'Data directory busy'],
  io: ['读写失败', 'Read/write failed'],
  internal: ['内部错误', 'Internal error'],
}

/** Localized lead line for an error code; the server message follows as detail. */
export function errorLead(code: string): string {
  const entry = CODE_LABELS[code]
  return entry === undefined ? code : pair(entry[0], entry[1])
}

export function formatDateTime(iso: string | undefined): string {
  if (iso === undefined || iso === '') return ''
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return iso
  return d.toLocaleString(isZh ? 'zh-CN' : 'en-US', { hour12: false, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' })
}

export function formatDate(iso: string | undefined): string {
  if (iso === undefined || iso === '') return ''
  return iso.slice(0, 10)
}

export function formatQty(n: number): string {
  return Number(n.toFixed(6)).toLocaleString(isZh ? 'zh-CN' : 'en-US', { maximumFractionDigits: 6 })
}
