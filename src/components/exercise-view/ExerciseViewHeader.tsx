// src/components/exercise-view/ExerciseViewHeader.tsx
import { exercisesData } from '@/content/exercises'
import { ExerciseViewStore } from './state/exercise-view-store'
import { useHistory } from 'react-router'
import { reseed } from './state/actions'
import { useProgress } from '../../../store/progress-store'
import { ExerciseTestMenu } from './ExerciseTestMenu'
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

  // Nur ein echter Test sperrt Original/Nochmal; „Antwort prüfen“ nicht.
  const testActive = ExerciseViewStore.useState(s => s.test?.mode === 'test')
  const progress = useProgress(activeExerciseId)
  const flagged = !!progress?.flagged
  const reviewLater = !!progress?.reviewLater
  const solved = !!progress?.solved

  if (!content) return null

  // Die Kartenfarbe macht den aktuellen Lernstatus auch bei geschlossenem Menü sichtbar.
  const headerBoxCls = reviewLater
    ? 'mt-2 mx-3 border border-red-500 bg-red-50 shadow-md px-4 py-1.5 rounded-lg'
    : flagged
      ? 'mt-2 mx-3 border border-amber-400 bg-amber-50 shadow-md px-4 py-1.5 rounded-lg'
      : solved
        ? 'mt-2 mx-3 border border-green-500 bg-green-50 shadow-md px-4 py-1.5 rounded-lg'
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
        {(!skill || !toHome) &&
          [content.source, content.title].filter(Boolean).join(': ')}
      </ExerciseHeading>
      {/* Im Test keine Originalwerte und kein Neuwürfeln der Variante. */}
      {!testActive && (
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
              // Andere Zahlen: eine laufende Prüfung passt nicht mehr dazu.
              s.test = null
            })
          }}
          onRepeat={() => {
            reseed()
            notifyTutorial('repeat')
            ExerciseViewStore.update(s => {
              s.chatOverlay = null
              s.test = null
            })
          }}
        >
          <ExerciseTestMenu exerciseId={activeExerciseId} />
        </ExerciseVariantControls>
      )}
    </>
  )
}
