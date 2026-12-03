'use client'

import { useMemo, useState } from 'react'
import {
  ExerciseFooterFrame,
  ExerciseHeading,
  ExerciseSolutionPanel,
  ExerciseSolutionToggle,
  ExerciseToolBar,
  ExerciseVariantControls,
} from '@/components/exercise-view/ExerciseChrome'
import { ExercisePages } from '@/components/exercise-view/ExercisePages'
import {
  defaultExercisePages,
  exercisePageTask,
} from '@/components/exercise-view/exercise-pages'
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
  const original = exercise.originalData
  const isOriginal = data === original
  const pages = defaultExercisePages(exercise)
  const task = exercisePageTask(exercise, pages[active])
  const variant = draft.variants.indexOf(data) + 1

  function display(next: StudioVariant) {
    setData(next)
    setShowSolution(false)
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
    <>
      <div role="status" className="mb-2 text-center text-xs text-slate-600">
        {isOriginal
          ? 'Originaldaten'
          : `Variante ${variant} von ${draft.variants.length}`}
      </div>
      <div className={styles.device} aria-label="Gisela-Aufgabenansicht">
        <header className="flow-root bg-gray-100 pb-2">
          <ExerciseHeading>
            {exercise.source}: {exercise.title}
          </ExerciseHeading>
          <ExerciseVariantControls
            onRepeat={repeat}
            onOriginal={
              isExam ? () => original && display(original) : undefined
            }
            originalDisabled={!original}
            isOriginal={isOriginal}
          />
        </header>

        <div
          className={styles.previewBody}
          onClick={() => setShowSolution(false)}
        >
          <ExercisePages
            entries={pages.map(page => ({
              key: page.index,
              page,
              exercise,
              data,
            }))}
            active={active}
            useCalculator={exercise.useCalculator}
            onSelect={setActive}
          />
        </div>

        <footer>
          <ExerciseFooterFrame>
            <ExerciseToolBar onlySolution>
              <ExerciseSolutionToggle
                open={showSolution}
                onClick={() => setShowSolution(open => !open)}
              />
            </ExerciseToolBar>
            {showSolution && task && (
              <ExerciseSolutionPanel
                solution={task.solution({ data })}
                height="240px"
              />
            )}
          </ExerciseFooterFrame>
        </footer>
      </div>
    </>
  )
}
