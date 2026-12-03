/** Right-sidebar panel: tab navigation, shared LabApi, SSE-driven refresh and the toast host. */
import { useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import type { InfoResponse } from '../shared/protocol.ts'
import { callCommand, consumeEvents, fetchInfo, type CallResult } from './api.ts'
import { EquipmentView } from './EquipmentView.tsx'
import { L } from './i18n.ts'
import { ActiveContext, LayoutContext } from './layout.ts'
import { MaterialsView } from './MaterialsView.tsx'
import { formatError, type LabApi, type Schema } from './model.ts'
import css from './panel.module.css'
import { Toast } from './primitives.ts'
import { SamplesView } from './SamplesView.tsx'
import { SettingsView } from './SettingsView.tsx'
import { Loading, Notice } from './ui.tsx'

type TabId = 'samples' | 'materials' | 'equipment' | 'settings'

const OPERATOR_KEY = 'transo-lab-materials.operator'

const READ_ONLY = /^(search|scan|alerts|info|export|schema|doctor)$|\.(list|get|history|tree|views|usage|maintenance|tx)$/

function loadOperator(): string {
  try {
    return window.localStorage.getItem(OPERATOR_KEY) ?? ''
  } catch {
    return ''
  }
}

export interface LabPanelProps {
  readonly sessionId?: string | undefined
}

export function LabPanel(_props: LabPanelProps): ReactNode {
  /** In the main-column page the page owns scrolling, padding and the surface; in the sidebar pane the panel does. */
  const { page } = useContext(LayoutContext)
  const [tab, setTab] = useState<TabId>('samples')
  const [visited, setVisited] = useState<ReadonlySet<TabId>>(new Set<TabId>(['samples']))
  const [info, setInfo] = useState<InfoResponse | undefined>(undefined)
  const [infoFailed, setInfoFailed] = useState(false)
  const [operator, setOperatorState] = useState(loadOperator)
  const [schema, setSchema] = useState<Schema | undefined>(undefined)
  const [schemaError, setSchemaError] = useState<string | undefined>(undefined)
  const [rev, setRev] = useState(0)
  const [toast, setToast] = useState<{ id: number; text: string } | undefined>(undefined)
  const operatorRef = useRef(operator)
  operatorRef.current = operator

  const bump = useCallback((): void => { setRev(n => n + 1) }, [])
  const notify = useCallback((text: string): void => { setToast(prev => ({ id: (prev?.id ?? 0) + 1, text })) }, [])

  useEffect(() => {
    const controller = new AbortController()
    void fetchInfo(controller.signal).then(result => {
      if (controller.signal.aborted) return
      if (result === undefined) setInfoFailed(true)
      else setInfo(result)
    })
    return () => { controller.abort() }
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    void callCommand<Schema>('schema', {}, operatorRef.current, controller.signal).then(result => {
      if (controller.signal.aborted) return
      if (result.ok) {
        setSchema(result.data)
        setSchemaError(undefined)
      } else setSchemaError(formatError(result.error))
    })
    return () => { controller.abort() }
  }, [rev])

  useEffect(() => {
    const controller = new AbortController()
    let timer: ReturnType<typeof setTimeout> | undefined
    let pending: ReturnType<typeof setTimeout> | undefined
    const connect = (delay: number): void => {
      void consumeEvents(controller.signal, event => {
        if (event.type !== 'changed') return
        if (pending !== undefined) clearTimeout(pending)
        pending = setTimeout(bump, 150)
      }).then(() => {
        if (!controller.signal.aborted) timer = setTimeout(() => { connect(Math.min(delay * 2, 15_000)) }, delay)
      }, () => {
        if (!controller.signal.aborted) timer = setTimeout(() => { connect(Math.min(delay * 2, 15_000)) }, delay)
      })
    }
    connect(1000)
    return () => {
      controller.abort()
      if (timer !== undefined) clearTimeout(timer)
      if (pending !== undefined) clearTimeout(pending)
    }
  }, [bump])

  const setOperator = useCallback((value: string): void => {
    setOperatorState(value)
    try {
      window.localStorage.setItem(OPERATOR_KEY, value)
    } catch { /* storage unavailable */ }
  }, [])

  const effectiveOperator = operator.trim() !== '' ? operator.trim() : info?.operator ?? ''

  const lab = useMemo<LabApi>(() => {
    const exec = async <T,>(command: string, params: Record<string, unknown> = {}): Promise<CallResult<T>> => {
      const result = await callCommand<T>(command, params, operatorRef.current)
      if (result.ok && !READ_ONLY.test(command)) bump()
      return result
    }
    return {
      rev,
      operator: effectiveOperator,
      schema,
      exec,
      act: async <T,>(command: string, params: Record<string, unknown> = {}, success?: string): Promise<T | undefined> => {
        const result = await exec<T>(command, params)
        if (!result.ok) {
          notify(formatError(result.error))
          return undefined
        }
        if (success !== undefined) notify(success)
        return result.data
      },
      toast: notify,
    }
  }, [rev, effectiveOperator, schema, bump, notify])

  const select = (next: TabId): void => {
    setTab(next)
    setVisited(prev => (prev.has(next) ? prev : new Set(prev).add(next)))
  }

  const tabs: { id: TabId; label: string }[] = [
    { id: 'samples', label: L('样品', 'Samples') },
    { id: 'materials', label: L('物料', 'Materials') },
    { id: 'equipment', label: L('设备', 'Equipment') },
    { id: 'settings', label: L('设置', 'Settings') },
  ]

  const views: Record<TabId, () => ReactNode> = {
    samples: () => <SamplesView lab={lab} />,
    materials: () => <MaterialsView lab={lab} />,
    equipment: () => <EquipmentView lab={lab} />,
    settings: () => <SettingsView lab={lab} info={info} operator={operator} onOperator={setOperator} />,
  }

  const ready = schema !== undefined

  return (
    <div className={page ? `${css.root} ${css.page}` : css.root}>
      <div className={css.nav} role="tablist" aria-label={L('实验室物料管理', 'Lab materials')}>
        {tabs.map(t => (
          <button key={t.id} type="button" className={tab === t.id ? `${css.tab} ${css.tabActive}` : css.tab} role="tab" aria-selected={tab === t.id} onClick={() => { select(t.id) }}>{t.label}</button>
        ))}
      </div>
      {infoFailed && <Notice text={L('无法连接插件服务（host 未加载？）', 'Cannot reach the plugin host (is it loaded?)')} />}
      {schemaError !== undefined && !ready && <Notice text={schemaError} action={L('重试', 'Retry')} onAction={bump} />}
      {!ready && schemaError === undefined && !infoFailed && <Loading />}
      {ready && (
        <div className={css.body} role="tabpanel">
          {tabs.filter(t => visited.has(t.id)).map(t => (
            <div key={t.id} className={tab === t.id ? css.body : css.hidden}>
              <ActiveContext.Provider value={tab === t.id}>{views[t.id]()}</ActiveContext.Provider>
            </div>
          ))}
        </div>
      )}
      {toast !== undefined && <Toast key={toast.id} text={toast.text} onDone={() => { setToast(undefined) }} />}
    </div>
  )
}
