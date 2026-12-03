// src/components/exercise-view/SolutionOverlay.tsx
import { ExerciseViewStore } from './state/exercise-view-store'
import { exercisesData } from '@/content/exercises'
import { createGesture } from '@ionic/react'
import { useRef, useEffect } from 'react'
import { AiWorksheetGenerator } from '@/helper/ai-worksheet-generator'
import { GiselaAvatar } from '@/components/gisela/GiselaAvatar'
import { ExerciseSolutionPanel } from './ExerciseChrome'
import { exercisePageTask } from './exercise-pages'

export function SolutionOverlay({
  mobileHeightVh,
}: {
  mobileHeightVh: number
}) {
  const chatOverlay = ExerciseViewStore.useState(s => s.chatOverlay)
  const id = ExerciseViewStore.useState(s => s.id)
  const navIndicatorPosition = ExerciseViewStore.useState(
    s => s.navIndicatorPosition,
  )
  const pages = ExerciseViewStore.useState(s => s.pages)

  const solutionDiv = useRef<HTMLDivElement>(null)

  // Swipe-Down-Geste, um Overlay zu schließen
  useEffect(() => {
    if (solutionDiv.current) {
      const target = solutionDiv.current
      const gesture = createGesture({
        el: target,
        direction: 'y',
        threshold: 50,
        canStart: () =>
          target.scrollTop < 5 &&
          ExerciseViewStore.getRawState().chatOverlay === 'solution',
        onEnd: e => {
          if (e.deltaY > 80 && Math.abs(e.deltaX) < 30) {
            ExerciseViewStore.update(s => {
              s.chatOverlay = null
            })
          }
        },
        gestureName: 'close-on-down-pull',
      })
      gesture.enable()
      return () => gesture.destroy()
    }
  }, [solutionDiv])

  if (chatOverlay !== 'solution') return null

  const rawState = ExerciseViewStore.getRawState()
  const currentPage = pages[navIndicatorPosition]

  const currentExerciseId = currentPage.context
    ? rawState._exerciseIDs[parseInt(currentPage.context) - 1]
    : id

  const data = currentPage.context
    ? rawState.dataPerExercise[currentPage.context]
    : rawState.data

  const exercise = exercisesData[currentExerciseId]

  const task = exercisePageTask(exercise, currentPage)
  if (!task) return null

  return (
    <ExerciseSolutionPanel
      solution={task.solution({ data })}
      height={`${mobileHeightVh}dvh`}
      scrollRef={solutionDiv}
    >
      <button
        type="button"
        className="mt-5 flex min-h-12 w-full items-center justify-center gap-2 rounded-lg border border-teal-200 bg-teal-50 px-3 py-2 text-sm font-semibold text-teal-900 transition hover:bg-teal-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
        onClick={() => {
          ExerciseViewStore.update(s => {
            s.queuedChatSubmission = {
              id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
              kind: 'solution-explanation',
            }
            s.chatOverlay = 'chat'
          })
        }}
      >
        <GiselaAvatar decorative className="h-8 w-8 shrink-0" />
        <span>Wie kommt man darauf?</span>
      </button>
      <div className="mb-4 mt-4 text-right">
        <details className="mt-6">
          <summary
            className="inline-flex h-7 w-7 cursor-pointer list-none items-center justify-center rounded-full border border-gray-200 text-[10px] text-gray-300 opacity-20 transition-opacity hover:opacity-70"
            title="Interne Werkzeuge"
            aria-label="Interne Werkzeuge öffnen"
          >
            ⚙
          </summary>
          <div className="mt-2">
            <AiWorksheetGenerator
              exerciseId={currentExerciseId}
              data={data}
              pageIndex={currentPage.index}
            />
          </div>
        </details>
      </div>
    </ExerciseSolutionPanel>
  )
}
