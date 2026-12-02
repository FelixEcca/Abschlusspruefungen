'use client'

import {
  faCalculator,
  faMedal,
  faQuestionCircle,
  faSlash,
  faWandMagicSparkles,
} from '@fortawesome/free-solid-svg-icons'
import clsx from 'clsx'
import { useMemo, useRef, useState } from 'react'
import { FaIcon } from '@/components/ui/FaIcon'
import {
  exerciseCardClass,
  exerciseRepeatClass,
  exerciseTitleClass,
} from '@/components/exercise-view/presentation'
import { proseWrapper } from '@/helper/prose-wrapper'
import { Rng } from '@/helper/rng'
import type { StudioDraft, StudioVariant } from '@/studio/draft'
import { buildStudioExercise } from '@/studio/exercise'
import styles from './studio.module.css'

export function StudioPreview({
  draft,
  source,
  useCalculator,
  isExam,
}: {
  draft: StudioDraft
  source: string
  useCalculator: boolean
  isExam: boolean
}) {
  const exercise = useMemo(
    () => buildStudioExercise(draft, { source, useCalculator }),
    [draft, source, useCalculator],
  )
  const [data, setData] = useState<StudioVariant>(draft.variants[0])
  const [active, setActive] = useState(0)
  const [showSolution, setShowSolution] = useState(false)
  const body = useRef<HTMLDivElement>(null)
  const original = exercise.originalData
  const isOriginal = data === original
  const parts = 'tasks' in exercise ? exercise.tasks : [exercise]
  const intro = 'tasks' in exercise ? exercise.intro({ data }) : null
  const variant = draft.variants.indexOf(data) + 1
  const label = (index: number) => String.fromCharCode(97 + index)

  function display(next: StudioVariant) {
    setData(next)
    setActive(0)
    setShowSolution(false)
    if (body.current) body.current.scrollTop = 0
  }

  function repeat() {
    const rng = new Rng(crypto.randomUUID())
    let next = exercise.generator(rng)
    for (let attempt = 0; next === data && attempt < 12; attempt++) {
      next = exercise.generator(rng)
    }
    display(
      next === data ? draft.variants[variant % draft.variants.length] : next,
    )
  }

  return (
    <div className={styles.device} aria-label="Gisela-Aufgabenansicht">
      <header className="bg-gray-100 pb-3">
        <div className={exerciseTitleClass}>
          <div className="text-xs font-medium text-slate-600">
            {exercise.source}
          </div>
          <div className="break-words text-sm font-semibold leading-snug">
            {exercise.title}
          </div>
        </div>
        <div className="mt-2 flex flex-wrap items-center gap-y-2 text-sm">
          {isExam && (
            <button
              type="button"
              className={clsx(exerciseRepeatClass, 'disabled:opacity-40')}
              aria-pressed={isOriginal}
              disabled={!original}
              onClick={() => original && display(original)}
            >
              <FaIcon icon={faMedal} /> Original
            </button>
          )}
          <button
            type="button"
            className={exerciseRepeatClass}
            onClick={repeat}
          >
            <FaIcon icon={faWandMagicSparkles} /> Nochmal
          </button>
        </div>
        <div role="status" className="mx-3 mt-2 text-xs text-slate-600">
          {isOriginal
            ? 'Originaldaten'
            : `Variante ${variant} von ${draft.variants.length}`}
        </div>
      </header>

      <div ref={body} className={styles.previewBody}>
        {intro && (
          <div className="mx-3 mb-5 rounded-xl bg-white px-4 py-2 shadow-md">
            {proseWrapper(intro)}
          </div>
        )}
        {parts.map((part, index) => (
          <div
            key={index}
            className={clsx(
              exerciseCardClass,
              'mx-3',
              index === active ? 'border-blue-500' : 'border-transparent',
            )}
          >
            <div className="flex w-full items-center justify-between px-3 pt-1 text-sm">
              <h3 className="font-medium">
                Aufgabe{parts.length > 1 ? ` ${label(index)})` : ''}
              </h3>
              <span
                className="relative flex h-6 w-8 items-center justify-center rounded-md bg-gray-100"
                title={
                  useCalculator
                    ? 'Taschenrechner erlaubt'
                    : 'Ohne Taschenrechner'
                }
                role="img"
                aria-label={
                  useCalculator
                    ? 'Taschenrechner erlaubt'
                    : 'Ohne Taschenrechner'
                }
              >
                <FaIcon icon={faCalculator} />
                {!useCalculator && (
                  <FaIcon icon={faSlash} className="absolute -scale-x-100" />
                )}
              </span>
            </div>
            <div className="min-w-0 w-full px-4 py-3">
              {proseWrapper(part.task({ data }))}
            </div>
          </div>
        ))}
      </div>

      <footer className="min-w-0 bg-white px-3 py-3">
        {showSolution && (
          <section
            id="studio-solution"
            className="mb-3 max-h-56 overflow-y-auto px-1"
            aria-label="Lösung"
          >
            {parts.length > 1 && (
              <div
                className="mb-3 flex flex-wrap gap-1"
                role="group"
                aria-label="Lösung zur Teilaufgabe"
              >
                {parts.map((_, index) => (
                  <button
                    key={index}
                    type="button"
                    aria-label={`Teilaufgabe ${label(index)}`}
                    aria-pressed={active === index}
                    className={clsx(
                      'h-8 w-9 rounded-md text-sm font-semibold',
                      active === index
                        ? 'bg-blue-100 text-blue-900'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200',
                    )}
                    onClick={() => setActive(index)}
                  >
                    {label(index)})
                  </button>
                ))}
              </div>
            )}
            {proseWrapper(parts[active].solution({ data }))}
          </section>
        )}
        <button
          type="button"
          className="flex min-h-10 w-full items-center justify-center gap-2 rounded-xl bg-slate-100 px-2 py-2 text-sm font-medium text-slate-700 hover:bg-slate-200 aria-expanded:bg-blue-100 aria-expanded:text-blue-900"
          aria-expanded={showSolution}
          aria-controls={showSolution ? 'studio-solution' : undefined}
          onClick={() => setShowSolution(open => !open)}
        >
          <FaIcon icon={faQuestionCircle} /> Lösung
        </button>
      </footer>
    </div>
  )
}
