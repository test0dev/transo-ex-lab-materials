/** Sample-type glyphs: a vendored subset of Lucide (https://lucide.dev).
 *
 * ISC License
 * Copyright (c) Lucide Contributors
 * Permission to use, copy, modify, and/or distribute this software for any purpose
 * with or without fee is hereby granted, provided that the above copyright notice
 * and this permission notice appear in all copies.
 *
 * Paths are Lucide's, unchanged. The wrapper scales them with currentColor so they
 * follow the Transo Reasona theme.
 */
import type { ReactElement, ReactNode } from 'react'
import { SAMPLE_TYPE_ICONS, defaultTypeIcon, isSampleTypeIcon, type SampleTypeIcon } from '../core/enums.ts'
import { L, typeIconLabel } from './i18n.ts'
import { icon, ICON } from './primitives.ts'
import css from './type-icons.module.css'

const BODY: Record<SampleTypeIcon, string> = {
  vial: '<path d="M14.5 2v17.5c0 1.4-1.1 2.5-2.5 2.5s-2.5-1.1-2.5-2.5V2" /> <path d="M8.5 2h7" /> <path d="M14.5 16h-5" />',
  droplet: '<path d="M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5S5 13 5 15a7 7 0 0 0 7 7" />',
  droplets: '<path d="M7 16.3c2.2 0 4-1.83 4-4.05 0-1.16-.57-2.26-1.71-3.19S7.29 6.75 7 5.3c-.29 1.45-1.14 2.84-2.29 3.76S3 11.1 3 12.25c0 2.22 1.8 4.05 4 4.05" /> <path d="M12.56 6.6A11 11 0 0 0 14 3.02c.5 2.5 2 4.9 4 6.5s3 3.5 3 5.5a6.98 6.98 0 0 1-11.91 4.97" />',
  microscope: '<path d="M6 18h8" /> <path d="M3 22h18" /> <path d="M14 22a7 7 0 1 0 0-14h-1" /> <path d="M9 14h2" /> <path d="M9 12a2 2 0 0 1-2-2V6h6v4a2 2 0 0 1-2 2Z" /> <path d="M12 6V3a1 1 0 0 0-1-1H9a1 1 0 0 0-1 1v3" />',
  cell: '<path d="m11 2 .925 1.848" /> <path d="M13 15h.01" /> <path d="m16 21-1-2.472" /> <path d="m19 2-1 1.804" /> <path d="m2 19 2.746-1.373" /> <path d="m22 16-2.474-2.13" /> <path d="m22 5-1.804 1" /> <path d="m3 10 2 2" /> <path d="M9 16h.01" /> <path d="M9 20v2" /> <path d="M9.33 7.035c-.51 1.478-1.786 2.93-3.09 3.794A5 5 0 0 0 9 20a12.1 12.1 0 0 0 11.902-9.916A6 6 0 0 0 9.33 7.035" /> <circle cx="15" cy="9" r="2" />',
  dna: '<path d="m10 16 1.5 1.5" /> <path d="m14 8-1.5-1.5" /> <path d="M15 2c-1.798 1.998-2.518 3.995-2.807 5.993" /> <path d="m16.5 10.5 1 1" /> <path d="m17 6-2.891-2.891" /> <path d="M2 15c6.667-6 13.333 0 20-6" /> <path d="m20 9 .891.891" /> <path d="M3.109 14.109 4 15" /> <path d="m6.5 12.5 1 1" /> <path d="m7 18 2.891 2.891" /> <path d="M9 22c1.798-1.998 2.518-3.995 2.807-5.993" />',
  pipette: '<path d="m12 9-8.414 8.414A2 2 0 0 0 3 18.828v1.344a2 2 0 0 1-.586 1.414A2 2 0 0 1 3.828 21h1.344a2 2 0 0 0 1.414-.586L15 12" /> <path d="m18 9 .4.4a1 1 0 1 1-3 3l-3.8-3.8a1 1 0 1 1 3-3l.4.4 3.4-3.4a1 1 0 1 1 3 3z" /> <path d="m2 22 .414-.414" />',
  molecule: '<circle cx="12" cy="12" r="1" /> <path d="M20.2 20.2c2.04-2.03.02-7.36-4.5-11.9-4.54-4.52-9.87-6.54-11.9-4.5-2.04 2.03-.02 7.36 4.5 11.9 4.54 4.52 9.87 6.54 11.9 4.5" /> <path d="M15.7 15.7c4.52-4.54 6.54-9.87 4.5-11.9-2.03-2.04-7.36-.02-11.9 4.5-4.52 4.54-6.54 9.87-4.5 11.9 2.03 2.04 7.36.02 11.9-4.5" />',
  flask: '<path d="M14 2v6a2 2 0 0 0 .245.96l5.51 10.08A2 2 0 0 1 18 22H6a2 2 0 0 1-1.755-2.96l5.51-10.08A2 2 0 0 0 10 8V2" /> <path d="M6.453 15h11.094" /> <path d="M8.5 2h7" />',
  beaker: '<path d="M4.5 3h15" /> <path d="M6 3v16a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V3" /> <path d="M6 14h12" />',
  rack: '<path d="M9 2v17.5A2.5 2.5 0 0 1 6.5 22 2.5 2.5 0 0 1 4 19.5V2" /> <path d="M20 2v17.5a2.5 2.5 0 0 1-2.5 2.5 2.5 2.5 0 0 1-2.5-2.5V2" /> <path d="M3 2h7" /> <path d="M14 2h7" /> <path d="M9 16H4" /> <path d="M20 16h-5" />',
  syringe: '<path d="m18 2 4 4" /> <path d="m17 7 3-3" /> <path d="M19 9 8.7 19.3c-1 1-2.5 1-3.4 0l-.6-.6c-1-1-1-2.5 0-3.4L15 5" /> <path d="m9 11 4 4" /> <path d="m5 19-3 3" /> <path d="m14 4 6 6" />',
  virus: '<path d="M12 14.991h.01" /> <path d="M12 22v-3" /> <path d="M12 2v3" /> <path d="M13 22h-2" /> <path d="M13 2h-2" /> <path d="M13.99 10H14" /> <path d="m16.5 19.794-1-1.733" /> <path d="m16.5 4.205-1 1.732" /> <path d="m19.794 16.5-1.732-1" /> <path d="m19.794 7.5-1.732 1" /> <path d="M2 12h3" /> <path d="M2 13v-2" /> <path d="M22 12h-3" /> <path d="M22 13v-2" /> <path d="m4.206 16.5 1.732-1" /> <path d="m4.206 7.5 1.732 1" /> <path d="m7.5 19.794 1-1.733" /> <path d="m7.5 4.205 1 1.732" /> <path d="M9 12h.01" /> <circle cx="12" cy="12" r="7" />',
  brain: '<path d="M12 18V5" /> <path d="M15 13a4.17 4.17 0 0 1-3-4 4.17 4.17 0 0 1-3 4" /> <path d="M17.707 6.294A3 3 0 1 0 12 5a3 3 0 1 0-5.707 1.294" /> <path d="M17.996 5.125a4 4 0 0 1 2.526 5.77" /> <path d="M18 18a4 4 0 0 0 2-7.465" /> <path d="M19.967 17.482a4 4 0 1 1-7.967.517 4 4 0 1 1-7.967-.517" /> <path d="M6 18a4 4 0 0 1-2-7.465" /> <path d="M6.004 5.125a4 4 0 0 0-2.526 5.77" />',
  biohazard: '<circle cx="12" cy="11.9" r="2" /> <path d="M6.7 3.4c-.9 2.5 0 5.2 2.2 6.7C6.5 9 3.7 9.6 2 11.6" /> <path d="m8.9 10.1 1.4.8" /> <path d="M17.3 3.4c.9 2.5 0 5.2-2.2 6.7 2.4-1.2 5.2-.6 6.9 1.5" /> <path d="m15.1 10.1-1.4.8" /> <path d="M16.7 20.8c-2.6-.4-4.6-2.6-4.7-5.3-.2 2.6-2.1 4.8-4.7 5.2" /> <path d="M12 13.9v1.6" /> <path d="M13.5 5.4q-1.5-.3-3 0" /> <path d="M17 16.4c.7-.7 1.2-1.6 1.5-2.5" /> <path d="M5.5 13.9c.3.9.8 1.8 1.5 2.5" />',
  pill: '<path d="m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7" /> <path d="m8.5 8.5 7 7" />',
  ring: '<path d="M20.341 6.484A10 10 0 0 1 10.266 21.85" /> <path d="M3.659 17.516A10 10 0 0 1 13.74 2.152" /> <circle cx="12" cy="12" r="3" /> <circle cx="19" cy="5" r="2" /> <circle cx="5" cy="19" r="2" />',
  thermometer: '<path d="M14 4v10.54a4 4 0 1 1-4 0V4a2 2 0 0 1 4 0" />',
}

/** Draw a type's icon. A saved name from the previous icon set is ignored and the category's own glyph is used. */
export function sampleTypeIcon(iconKey: string | undefined, typeKey = '', size = 16): ReactElement {
  const name = isSampleTypeIcon(iconKey) ? iconKey : defaultTypeIcon(typeKey)
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" dangerouslySetInnerHTML={{ __html: BODY[name] }} />
  )
}

/** The whole icon set as a single-choice picker; the chosen cell is marked. */
export function IconPalette({ value, onChange }: {
  value?: string
  onChange: (key: string) => void
}): ReactNode {
  return (
    <div className={css.palette} role="radiogroup" aria-label={L('样品类型图标', 'Sample type icons')}>
      {SAMPLE_TYPE_ICONS.map(key => {
        const chosen = value === key
        return (
          <button key={key} type="button" role="radio" aria-checked={chosen} className={chosen ? `${css.cell} ${css.cellButton} ${css.cellChosen}` : `${css.cell} ${css.cellButton}`} onClick={() => { onChange(key) }}>
            <span className={css.glyph}>{sampleTypeIcon(key, key, 22)}</span>
            <span className={css.caption}>{typeIconLabel(key)}</span>
            {chosen && <span className={css.mark}>{icon(ICON.check, 12)}</span>}
          </button>
        )
      })}
    </div>
  )
}
