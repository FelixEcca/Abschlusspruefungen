// src/components/exercise-view/ExerciseViewHeader.tsx
import { exercisesData } from '@/content/exercises'
import { ExerciseViewStore } from './state/exercise-view-store'
import { useHistory } from 'react-router'
import { reseed } from './state/actions'
import { useProgress } from '../../../store/progress-store'
import { ExerciseMarkMenu } from './ExerciseMarkMenu'
import { useTutorial } from '@/components/onboarding/TutorialProvider'
import { exerciseTitleClass } from './presentation'
import { ExerciseHeading, ExerciseVariantControls } from './ExerciseChrome'
import { ShareQrButton } from './ShareQrCode'

export function ExerciseViewHeader() {
  const { notifyTutorial } = useTutorial()
  const id = ExerciseViewStore.useState(s => s.id)
  const skill = ExerciseViewStore.useState(s => s.skill)
  const toHome = ExerciseViewStore.useState(s => s.toHome)
  const navIndicatorPosition = ExerciseViewStore.useState(
    s => s.navIndicatorPosition,
  )
  const pages = ExerciseViewStore.useState(s => s.pages)
  const exerciseIds = ExerciseViewStore.useState(s => s._exerciseIDs)
  const context = pages[navIndicatorPosition]?.context
  const contextPosition = context ? Number.parseInt(context, 10) - 1 : -1
  const contextExerciseId =
    contextPosition >= 0 ? exerciseIds[contextPosition] : undefined
  const activeExerciseId = contextExerciseId ?? id
  const content = exercisesData[activeExerciseId] ?? exercisesData[id]

  const history = useHistory()

  const handleBack = () => {
    if (window.history.length > 1) {
      history.goBack()
      return
    }

    window.location.href = 'https://abschlusspruefungen.vercel.app/app/start'
  }

  const progress = useProgress(activeExerciseId)
  const flagged = !!progress?.flagged
  const reviewLater = !!progress?.reviewLater
  const solved = !!progress?.solved

  if (!content) return null

  // Die Kartenfarbe macht den aktuellen Lernstatus auch bei geschlossenem Menü sichtbar.
  const headerBoxCls = reviewLater
    ? 'mt-3 mb-1 mx-3 border border-red-500 bg-red-50 shadow-md px-4 py-2 rounded-lg'
    : flagged
      ? 'mt-3 mb-1 mx-3 border border-amber-400 bg-amber-50 shadow-md px-4 py-2 rounded-lg'
      : solved
        ? 'mt-3 mb-1 mx-3 border border-green-500 bg-green-50 shadow-md px-4 py-2 rounded-lg'
        : exerciseTitleClass

  return (
    <>
      <ExerciseHeading
        boxClass={headerBoxCls}
        onBack={handleBack}
        actions={
          <ShareQrButton
            exerciseId={activeExerciseId}
            title={[content.source, content.title].filter(Boolean).join(': ')}
          />
        }
      >
        {skill && (
          <>
            <b>{skill}</b>{' '}
          </>
        )}
        {(!skill || !toHome) && (
          <>
            {content.source}: {content.title}
          </>
        )}
      </ExerciseHeading>
      <ExerciseVariantControls
        onOriginal={() => {
          ExerciseViewStore.update(s => {
            if (content.originalData) {
              if (context) {
                s.dataPerExercise[context] = content.originalData
              } else {
                s.data = content.originalData
              }
            }
            s.chatOverlay = null
          })
        }}
        onRepeat={() => {
          reseed()
          notifyTutorial('repeat')
          ExerciseViewStore.update(s => {
            s.chatOverlay = null
          })
        }}
      >
        <div className="ml-3 inline-block align-top">
          <ExerciseMarkMenu exerciseId={activeExerciseId} />
        </div>
      </ExerciseVariantControls>
    </>
  )
}
