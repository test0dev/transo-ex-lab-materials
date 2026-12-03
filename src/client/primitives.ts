/**
 * Single import point for every Transo Reasona UI primitive this plugin composes.
 * The host provides the real module at runtime; the installed typings may lag the host, so
 * primitives that newer hosts add are resolved by name with a primitive-only fallback.
 */
import { createElement, type ComponentType, type ReactElement } from 'react'
import * as P from '@deepseek-ai/dsh-client-ui-primitives'

export {
  Button,
  Checkbox,
  DisclosureRow,
  Input,
  MarkdownText,
  Menu,
  Modal,
  PathLabel,
  Pill,
  SegmentedControl,
  StateDot,
  Switch,
  Tag,
  Toast,
  Tooltip,
} from '@deepseek-ai/dsh-client-ui-primitives'
export type { TagTone } from '@deepseek-ai/dsh-client-ui-primitives'

interface InlineEditorProps {
  value: string
  label: string
  onChange: (value: string) => void
  onSave: () => void
  onCancel: () => void
  className?: string
}

const exported = P as unknown as Record<string, unknown>

/** Multi-line editor: the host's InlineEditor when present, otherwise a single-line Input (Enter saves, Escape cancels). */
export const InlineEditor: ComponentType<InlineEditorProps> = typeof exported.InlineEditor === 'function'
  ? exported.InlineEditor as ComponentType<InlineEditorProps>
  : function InputFallback({ value, label, onChange, onSave, onCancel, className }: InlineEditorProps): ReactElement {
    return createElement(P.Input, {
      value,
      className,
      'aria-label': label,
      autoFocus: true,
      onChange: (event: { currentTarget: { value: string } }) => { onChange(event.currentTarget.value) },
      onKeyDown: (event: { key: string; shiftKey: boolean; nativeEvent: { isComposing: boolean } }) => {
        if (event.key === 'Escape') onCancel()
        else if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) onSave()
      },
    })
  }

type IconComponent = ComponentType<{ size?: number | undefined; className?: string | undefined }>

/** Resolve a product icon by its export name; missing names render nothing instead of crashing. */
export function icon(name: string, size = 16): ReactElement | null {
  const Component = exported[name]
  if (typeof Component !== 'function') return null
  return createElement(Component as IconComponent, { size })
}

export const ICON = {
  plus: 'IconPlusOutlineRegular',
  search: 'IconSearchOutlineRegular',
  refresh: 'IconRefreshOutlineRegular',
  trash: 'IconTrashOutlineRegular',
  edit: 'IconEditOutlineRegular',
  close: 'IconCloseOutlineRegular',
  check: 'IconCheckOutlineRegular',
  folder: 'IconFolderCloseRegular',
  folderOpen: 'IconFolderOpenRegular',
  link: 'IconLinkOutlineRegular',
  list: 'IconFlatListOutlineRegular',
  data: 'IconDatabaseOutlineRegular',
  settings: 'IconSettingsOutlineRegular',
  checklist: 'IconChecklistOutlineRegular',
  warning: 'IconWarningOutlineRegular',
  clock: 'IconClockOutlineRegular',
  user: 'IconUserOutlineRegular',
  download: 'IconDownloadOutlineRegular',
  copy: 'IconCopyOutlineRegular',
  tree: 'IconWorkspaceTreeOutlineRegular',
  more: 'IconEllipsisOutlineRegular',
  info: 'IconInfoOutlineRegular',
  archive: 'IconArchiveOutlineRegular',
} as const
