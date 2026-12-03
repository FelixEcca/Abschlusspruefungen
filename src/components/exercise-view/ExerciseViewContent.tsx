import { exercisesData } from '@/content/exercises'
import { ExerciseViewStore } from './state/exercise-view-store'
import { useEffect, useRef } from 'react'
import { ExercisePages } from './ExercisePages'

export function ExerciseViewContent() {
  const toHome = ExerciseViewStore.useState(s => s.toHome)
  const chatOverlay = ExerciseViewStore.useState(s => s.chatOverlay)
  const id = ExerciseViewStore.useState(s => s.id)
  const exerciseIDs = ExerciseViewStore.useState(s => s._exerciseIDs)
  const data = ExerciseViewStore.useState(s => s.data)
  const dataPerExercise = ExerciseViewStore.useState(s => s.dataPerExercise)
  const pages = ExerciseViewStore.useState(s => s.pages)
  const navIndicatorExternalUpdate = ExerciseViewStore.useState(
    s => s.navIndicatorExternalUpdate,
  )
  const navIndicatorPosition = ExerciseViewStore.useState(
    s => s.navIndicatorPosition,
  )
  const needReset = ExerciseViewStore.useState(s => s.needReset)

  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (
      navIndicatorExternalUpdate >= 0 &&
      navIndicatorPosition != navIndicatorExternalUpdate &&
      ref.current
    ) {
      document
        .getElementById(`exercise-${navIndicatorExternalUpdate}`)
        ?.scrollIntoView({
          behavior: 'smooth',
          block: 'center',
          inline: 'center',
        })
      ExerciseViewStore.update(s => {
        s.navIndicatorExternalUpdate = -1
        s.navIndicatorPosition = navIndicatorExternalUpdate
      })
    }
  }, [navIndicatorExternalUpdate, navIndicatorPosition])

  useEffect(() => {
    if (needReset && ref.current) {
      ref.current.scrollTop = 0
      setTimeout(() => {
        if (ref.current) ref.current.scrollTop = 0
      }, 20)
      setTimeout(() => {
        if (ref.current) ref.current.scrollTop = 0
      }, 100)
      ExerciseViewStore.update(s => {
        s.needReset = false
      })
    }
  }, [needReset])

  const entries = pages.map((page, index) => {
    const exerciseId = page.context
      ? exerciseIDs[parseInt(page.context) - 1]
      : id
    return {
      key: `${exerciseId}-${page.index}-${index}`,
      page,
      exercise: exercisesData[exerciseId],
      data: page.context ? dataPerExercise[page.context] : data,
    }
  })

  return (
    <div
      ref={ref}
      className="h-full w-full overflow-y-auto bg-[#f5f7fb]"
      onClick={() => {
        if (chatOverlay)
          ExerciseViewStore.update(s => {
            s.chatOverlay = null
          })
      }}
    >
      <ExercisePages
        entries={entries}
        active={navIndicatorPosition}
        toHome={toHome}
        useCalculator={entries[0]?.exercise.useCalculator ?? false}
        onSelect={index => {
          ExerciseViewStore.update(s => {
            s.navIndicatorPosition = index
            s.navIndicatorExternalUpdate = index
          })
        }}
        onScroll={event => {
          const [distance, offset] = calculateSnapPoints()
          const index = Math.abs(
            Math.round((event.currentTarget.scrollLeft - offset) / distance),
          )
          ExerciseViewStore.update(s => {
            if (index != s.navIndicatorPosition && s.chatOverlay)
              s.chatOverlay = null
            s.navIndicatorPosition = index
            if (s.navIndicatorExternalUpdate == index)
              s.navIndicatorExternalUpdate = -1
          })
        }}
      />
    </div>
  )
}

function calculateSnapPoints() {
  let vw = Math.max(
    document.documentElement.clientWidth || 0,
    window.innerWidth || 0,
  )
  if (vw > 640) vw = 375
  const distance = vw - 24 + 8
  const offset = (vw - 24) / 2 + 16 + vw * 0.2 - vw / 2
  return [distance, offset]
}
