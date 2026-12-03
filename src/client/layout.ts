/** Where the panel is mounted: the right-sidebar pane, or the main-column page with a heading and a detail column. */
import { createContext } from 'react'

export interface LabLayout {
  readonly page: boolean
  /** Heading slot that receives the active view's primary action (page only). */
  readonly actionHost: HTMLElement | null
  /** Right-hand column that receives the open record (page only). */
  readonly detailHost: HTMLElement | null
  readonly setDetailOpen: (open: boolean) => void
}

export const LayoutContext = createContext<LabLayout>({
  page: false,
  actionHost: null,
  detailHost: null,
  setDetailOpen: () => undefined,
})

/** False for views kept mounted behind another tab, so they contribute nothing to the shared page chrome. */
export const ActiveContext = createContext(true)
