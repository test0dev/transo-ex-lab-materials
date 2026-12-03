/** Client Cordis plugin entry: registers the right-sidebar "Lab" tab and its body. */
import { createElement, type ComponentType, type ReactNode } from 'react'
import { PACKAGE_ID } from '../shared/protocol.ts'
import { L } from './i18n.ts'
import { LabPage } from './LabPage.tsx'
import { LabPanel, type LabPanelProps } from './LabPanel.tsx'
import { icon, ICON } from './primitives.ts'

const TAB_KIND = 'transo-lab-materials'

/** Id shared by the left-sidebar entry and the main-column page it opens. */
const PANEL_ID = 'transo-lab-materials'

/** Directly below Plugins (order 0); other first-party entries start at 20. */
const PANEL_ORDER = 10

interface ClientSidebarTabsLike {
  register(def: {
    readonly id: string
    readonly kind: string
    readonly priority?: 'extension' | 'builtin' | 'fallback'
    readonly title: () => string
    readonly keepMounted?: boolean
    readonly guide?: ReadonlyArray<{
      readonly id: string
      readonly order?: number
      readonly title: () => string
      readonly description?: () => string
      readonly icon?: ComponentType
    }>
  }): () => void
}

interface ClientSlotsLike {
  inject(slotName: string, factory: () => () => void): () => void
  register(
    options: {
      readonly name: string
      readonly key?: string
      readonly id?: string
      readonly order?: number
      readonly label?: () => string
      readonly inject?: (sessionId: string) => Record<string, unknown>
    },
    component: ComponentType<any>,
  ): () => void
}

interface ClientContextLike {
  readonly slots: ClientSlotsLike
  readonly sidebarRightTabs: ClientSidebarTabsLike
  effect(fn: () => void | (() => void), label?: string): () => void
}

export const name = 'transo-lab-materials-client'
export const inject = ['slots', 'sidebarRightTabs']

function PanelIcon({ size }: { readonly size?: number }): ReactNode {
  return icon(ICON.archive, typeof size === 'number' ? size : 18)
}

function GuideIcon(): ReactNode {
  return createElement('span', null, icon(ICON.data, 18))
}

/**
 * Mount the Lab tab in the right sidebar of Transo Reasona Web and Desktop clients.
 * @param ctx - browser Cordis context with `slots` and `sidebarRightTabs`.
 */
export function apply(ctx: ClientContextLike): void {
  ctx.effect(() => ctx.sidebarRightTabs.register({
    id: PACKAGE_ID,
    kind: TAB_KIND,
    priority: 'extension',
    title: () => L('实验室', 'Lab'),
    keepMounted: true,
    guide: [{
      id: 'open',
      order: 70,
      title: () => L('实验室物料', 'Lab materials'),
      description: () => L('样品、物料与设备的本地管理', 'Local management of samples, materials and equipment'),
      icon: GuideIcon,
    }],
  }), 'transo-lab-materials: sidebar tab')

  ctx.effect(() => ctx.slots.inject('sidebar.right.pane.tab', () => ctx.slots.register(
    {
      name: 'sidebar.right.pane.tab',
      key: PACKAGE_ID,
      inject: (sessionId: string) => ({ sessionId }),
    },
    LabPanel,
  )), 'transo-lab-materials: sidebar body')

  // Left sidebar: an entry in the panel list, below Plugins, opening the same lab at page width.
  ctx.effect(() => ctx.slots.inject('main', () => ctx.slots.register(
    { name: 'main', key: PANEL_ID },
    LabPage,
  )), 'transo-lab-materials: main page')

  ctx.effect(() => ctx.slots.inject('sidebar.panellist', () => ctx.slots.register(
    { name: 'sidebar.panellist', id: PANEL_ID, order: PANEL_ORDER, label: () => L('实验室', 'Lab') },
    PanelIcon,
  )), 'transo-lab-materials: sidebar entry')
}
