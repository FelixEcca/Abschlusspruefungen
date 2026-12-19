'use client'

// „Test“-Button im Aufgabenkopf (ersetzt „Markieren“). Öffnet eine kurze
// Erklärung mit Status und startet den Test-Modus.

import { exercisesData } from '@/content/exercises'
import { FaIcon } from '@/components/ui/FaIcon'
import { useTutorial } from '@/components/onboarding/TutorialProvider'
import {
  faLock,
  faCircleCheck,
  faClipboardCheck,
  faRotateRight,
} from '@fortawesome/free-solid-svg-icons'
import { useEffect, useRef, useState } from 'react'
import { useProgress } from '../../../store/progress-store'
import { ExerciseViewStore } from './state/exercise-view-store'
import { getTestAvailability, startTest } from './state/test-actions'
import { TestExpectations } from './TestExpectations'

function formatDate(timestamp: number) {
  return new Date(timestamp).toLocaleDateString('de-DE', {
    day: 'numeric',
    month: 'short',
  })
}

export function ExerciseTestMenu({ exerciseId }: { exerciseId: number }) {
  const { notifyTutorial } = useTutorial()
  const progress = useProgress(exerciseId)
  const pages = ExerciseViewStore.useState(s => s.pages)
  const testActive = ExerciseViewStore.useState(s => !!s.test)
  const availability = getTestAvailability(exercisesData[exerciseId], pages)
  const [open, setOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const closeOnOutsidePointer = (event: PointerEvent) => {
      // Das Rundgang-Overlay stoppt seine Pointer-Events selbst, damit „Weiter“
      // das Menü nicht schließt (wie zuvor beim Markieren-Menü).
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setOpen(false)
      }
    }
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('pointerdown', closeOnOutsidePointer)
    document.addEventListener('keydown', closeOnEscape)
    return () => {
      document.removeEventListener('pointerdown', closeOnOutsidePointer)
      document.removeEventListener('keydown', closeOnEscape)
    }
  }, [open])

  const lastTest = progress?.test
  const status: 'passed' | 'failed' | null = progress?.solved
    ? 'passed'
    : progress?.flagged || lastTest?.lastResult === 'failed'
      ? 'failed'
      : null

  const buttonClass =
    status === 'passed'
      ? 'bg-green-100 text-green-900 hover:bg-green-200'
      : status === 'failed'
        ? 'bg-amber-100 text-amber-900 hover:bg-amber-200'
        : 'bg-gray-200 hover:bg-gray-300'

  return (
    <div
      ref={menuRef}
      className="relative flex min-w-0 flex-1"
      onClick={event => event.stopPropagation()}
    >
      <button
        type="button"
        data-tutorial="exercise-mark"
        className={`group flex w-full min-w-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl px-2 py-1 transition-transform duration-150 active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 motion-reduce:transform-none ${buttonClass}`}
        aria-haspopup="dialog"
        aria-expanded={open}
        disabled={testActive}
        onClick={() => {
          setOpen(value => !value)
          notifyTutorial('mark-open')
        }}
      >
        <FaIcon
          icon={status === 'passed' ? faCircleCheck : faClipboardCheck}
          className="shrink-0"
        />
        <span className="truncate">Test</span>
      </button>

      {open && (
        <div
          role="dialog"
          data-tutorial="mark-menu"
          aria-label="Test zu dieser Aufgabe"
          className="absolute right-0 top-full z-50 mt-2 w-80 max-w-[calc(100vw-1.5rem)] rounded-2xl border border-slate-200 bg-white p-4 text-left shadow-xl"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="font-semibold text-slate-900">Kann ich das?</div>
            {status === 'passed' && (
              <span className="rounded-full bg-green-100 px-2 py-0.5 text-xs font-medium text-green-800">
                Bestanden
                {lastTest?.lastResult === 'passed'
                  ? ` · ${formatDate(lastTest.lastAt)}`
                  : ''}
              </span>
            )}
            {status === 'failed' && (
              <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-900">
                Noch nicht bestanden
              </span>
            )}
          </div>

          {availability.available ? (
            <>
              <p className="mt-2 text-sm leading-snug text-slate-600">
                Du bekommst{' '}
                {availability.iterations === 1
                  ? 'eine neue Variante'
                  : `${availability.iterations} neue Varianten nacheinander`}
                . Gisela prüft deine Abgabe.
              </p>
              <div className="mt-3 rounded-xl bg-slate-50 p-3 ring-1 ring-slate-200">
                <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
                  So gibst du ab
                </div>
                <TestExpectations parts={availability.parts} />
              </div>
              <ul className="mt-3 space-y-1 text-xs text-slate-600">
                <li className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-green-500" />
                  Alle Varianten richtig: Aufgabe wird grün
                </li>
                <li className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
                  Ein Fehler: Aufgabe wird gelb, du übst weiter
                </li>
              </ul>
              <p className="mt-2 flex items-center gap-2 text-xs text-slate-500">
                <FaIcon icon={faLock} />
                Lösung und Chat sind während des Tests gesperrt.
              </p>
              <button
                type="button"
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 font-semibold text-white shadow-sm transition hover:bg-blue-700 active:scale-[0.98] motion-reduce:transform-none"
                onClick={() => {
                  setOpen(false)
                  startTest()
                }}
              >
                <FaIcon icon={status ? faRotateRight : faClipboardCheck} />
                {status ? 'Erneut testen' : 'Test starten'}
              </button>
            </>
          ) : (
            <p className="mt-2 text-sm leading-snug text-slate-600">
              {availability.reason === 'lesson'
                ? 'In Lernpfaden mit mehreren Aufgaben gibt es noch keinen Test. Öffne die Aufgabe einzeln, um sie zu testen.'
                : 'Für diese Aufgabe gibt es keinen Foto-Test, weil sie sich so nicht verlässlich prüfen lässt.'}
            </p>
          )}
        </div>
      )}
    </div>
  )
}
