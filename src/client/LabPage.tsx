/** Main-column page opened from the left sidebar's panel list: the Tasks page's layout around the lab panel. */
import { useCallback, useMemo, useState, type ReactNode } from 'react'
import { L } from './i18n.ts'
import { LabPanel } from './LabPanel.tsx'
import { LayoutContext, type LabLayout } from './layout.ts'
import css from './page.module.css'

export function LabPage(): ReactNode {
  const [actionHost, setActionHost] = useState<HTMLElement | null>(null)
  const [detailHost, setDetailHost] = useState<HTMLElement | null>(null)
  const [detailOpen, setDetailOpen] = useState(false)
  const setOpen = useCallback((open: boolean): void => { setDetailOpen(open) }, [])
  const layout = useMemo<LabLayout>(() => ({ page: true, actionHost, detailHost, setDetailOpen: setOpen }), [actionHost, detailHost, setOpen])

  return (
    <section className={detailOpen ? `${css.page} ${css.hasDetail}` : css.page} aria-label={L('实验室物料', 'Lab materials')}>
      <div className={css.listPane}>
        <div className={css.scroll}>
          <div className={css.content}>
            <div className={css.heading}>
              <h1>{L('实验室物料', 'Lab materials')}</h1>
              <div className={css.headingActions} ref={setActionHost} />
            </div>
            <LayoutContext.Provider value={layout}>
              <LabPanel />
            </LayoutContext.Provider>
          </div>
        </div>
      </div>
      <div className={css.detailHost} ref={setDetailHost} hidden={!detailOpen} />
    </section>
  )
}
