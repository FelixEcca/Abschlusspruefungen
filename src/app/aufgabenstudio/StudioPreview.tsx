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
import type { Exercise } from '@/data/types'
import {
  calculateStudioFields,
  studioQuestionKey,
  type StudioParameters,
  type StudioPlan,
} from '@/studio/parametric'
import { previewStudioExercise } from '@/studio/parametric-exercise'
import styles from './studio.module.css'

export function StudioPreview({
  draft,
  source,
  useCalculator,
  isExam,
}: {
  draft: StudioPlan
  source: string
  useCalculator: boolean
  isExam: boolean
}) {
  const exercise = useMemo(
    () => previewStudioExercise(draft, { source, useCalculator }),
    [draft, source, useCalculator],
  )
  const [data, setData] = useState(() =>
    drawValid(exercise, new Rng('studio-preview')),
  )
  const [variant, setVariant] = useState(1)
  const [active, setActive] = useState(0)
  const [showSolution, setShowSolution] = useState(false)
  const original = exercise.originalData
  const isOriginal = data === original
  const pages = defaultExercisePages(exercise)
  const task = exercisePageTask(exercise, pages[active])
  if (!data)
    return (
      <p role="alert">
        Für diesen Entwurf konnte keine gültige Variante gezogen werden.
      </p>
    )

  function display(next: StudioParameters) {
    setData(next)
    setShowSolution(false)
  }

  function repeat() {
    const rng = new Rng(crypto.randomUUID())
    if (!data) return
    const currentKey = studioQuestionKey(
      draft,
      calculateStudioFields(draft, data),
    )
    const next = drawValid(
      exercise,
      rng,
      candidate =>
        studioQuestionKey(draft, calculateStudioFields(draft, candidate)) !==
        currentKey,
    )
    if (!next) return
    display(next)
    setVariant(index => index + 1)
  }

  return (
    <>
      <div role="status" className="mb-2 text-center text-xs text-slate-600">
        {isOriginal ? 'Originaldaten' : `Variante ${variant}`}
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

function drawValid(
  exercise: Exercise<StudioParameters>,
  rng: Rng,
  accept?: (data: StudioParameters) => boolean,
) {
  for (let attempt = 0; attempt < 128; attempt++) {
    const data = exercise.generator(rng)
    if (
      (!exercise.constraint || exercise.constraint({ data, rng })) &&
      (!accept || accept(data))
    )
      return data
  }
  return exercise.originalData && !accept ? exercise.originalData : null
}
