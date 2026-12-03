/** Status enums shared by the core and the browser client; must stay free of Node imports. */
export const SAMPLE_STATUSES = ['registered', 'in_stock', 'dispensed', 'in_transit', 'returned', 'discarded'] as const
export const EQUIPMENT_STATUSES = ['available', 'in_use', 'maintenance', 'retired'] as const

/** Icon keys a sample type may carry; the browser maps each to a Transo Reasona primitive icon. */
export const SAMPLE_TYPE_ICONS = ['archive', 'data', 'inspect', 'gauge', 'globe', 'branch', 'tree', 'goal', 'shield', 'list'] as const
export type SampleTypeIcon = typeof SAMPLE_TYPE_ICONS[number]
