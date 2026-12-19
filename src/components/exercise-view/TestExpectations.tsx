'use client'

// Zeigt den SuS, in welcher Form sie je Teilaufgabe abgeben sollen
// (vom Autor festgelegt: nur Ergebnis, Rechenweg, Zeichnung, Erklärung).

import { FaIcon } from '@/components/ui/FaIcon'
import { TEST_ANSWER_FORMATS } from '@/helper/test-review'
import { faCamera, faPen } from '@fortawesome/free-solid-svg-icons'
import type { TestPartSpec } from './test-format'

type Group = { parts: string[]; spec: TestPartSpec }

/** Fasst aufeinanderfolgende Teilaufgaben mit gleichem Format zusammen. */
export function groupTestParts(parts: TestPartSpec[]): Group[] {
  const groups: Group[] = []
  for (const spec of parts) {
    const last = groups[groups.length - 1]
    if (
      last &&
      last.spec.format === spec.format &&
      last.spec.input === spec.input
    ) {
      last.parts.push(spec.part)
    } else {
      groups.push({ parts: [spec.part], spec })
    }
  }
  return groups
}

function partLabel(parts: string[]) {
  const shown = parts.filter(part => part !== 'single')
  if (!shown.length) return null
  return shown.length > 2
    ? `${shown[0]}) – ${shown[shown.length - 1]})`
    : shown.map(part => `${part})`).join(', ')
}

export function TestExpectations({
  parts,
  compact = false,
}: {
  parts: TestPartSpec[]
  compact?: boolean
}) {
  const groups = groupTestParts(parts)
  // Nur eine Gruppe ohne Teilaufgaben-Kennung: keine Präfixe anzeigen.
  const single = groups.length === 1

  return (
    <ul className={compact ? 'space-y-1' : 'space-y-1.5'}>
      {groups.map(({ parts: ids, spec }) => {
        const meta = TEST_ANSWER_FORMATS[spec.format]
        const label = single ? null : partLabel(ids)
        return (
          <li
            key={ids.join('-')}
            className="flex items-start gap-2 text-sm leading-snug text-slate-700"
          >
            <span
              className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${
                spec.input === 'camera'
                  ? 'bg-sky-100 text-sky-800'
                  : 'bg-violet-100 text-violet-800'
              }`}
              aria-hidden
            >
              <FaIcon icon={spec.input === 'camera' ? faCamera : faPen} />
            </span>
            <span>
              {label && <b className="mr-1">{label}</b>}
              <b>{meta.label}</b>
              {!compact && (
                <span className="text-slate-600"> · {meta.instruction}</span>
              )}
              <span className="block text-xs text-slate-500">
                {spec.input === 'camera'
                  ? 'Auf Papier lösen, dann mit der Kamera fotografieren'
                  : 'Direkt auf dem Bildschirm scribbeln'}
              </span>
            </span>
          </li>
        )
      })}
    </ul>
  )
}
