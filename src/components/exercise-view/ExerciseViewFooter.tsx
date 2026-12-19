import { ExerciseViewStore } from './state/exercise-view-store'
import { FaIcon } from '../ui/FaIcon'
import { faCheck } from '@fortawesome/free-solid-svg-icons'

import { SolutionOverlay } from './SolutionOverlay'
import { useRef, useEffect, useState, type PointerEvent } from 'react'
import { ChatOverlay } from './ChatOverlay'
import { useTutorial } from '@/components/onboarding/TutorialProvider'
import { GiselaAvatar } from '@/components/gisela/GiselaAvatar'
import { ExerciseTestPanel } from './ExerciseTestPanel'
import { exercisesData } from '@/content/exercises'
import { getTestAvailability, startPractice } from './state/test-actions'
import { checkButtonLabel } from '@/helper/test-review'
import {
  ExerciseFooterFrame,
  ExerciseSolutionToggle,
  footerSideClass,
} from './ExerciseChrome'

const DEFAULT_OVERLAY_HEIGHT_VH = 40
const MIN_OVERLAY_HEIGHT_VH = 0
const MAX_OVERLAY_HEIGHT_VH = 84
const COLLAPSE_THRESHOLD_VH = 2

function defaultOverlayHeight(
  overlay: 'chat' | 'scribble' | 'solution' | null,
) {
  if (overlay !== 'chat' || typeof window === 'undefined')
    return DEFAULT_OVERLAY_HEIGHT_VH
  return Math.min(
    MAX_OVERLAY_HEIGHT_VH,
    Math.max(DEFAULT_OVERLAY_HEIGHT_VH, (320 / window.innerHeight) * 100),
  )
}

export function ExerciseViewFooter() {
  const { notifyTutorial, stepId: tutorialStep } = useTutorial()
  const resizeRef = useRef<{
    startY: number
    startHeightVh: number
    currentHeightVh: number
  } | null>(null)
  const wasResizableOverlayOpenRef = useRef(false)
  const chatOverlay = ExerciseViewStore.useState(s => s.chatOverlay)
  const needReset2 = ExerciseViewStore.useState(s => s.needReset2)
  const test = ExerciseViewStore.useState(s => s.test)
  const exerciseId = ExerciseViewStore.useState(s => s.id)
  const pages = ExerciseViewStore.useState(s => s.pages)
  // „Antwort prüfen“ nutzt dieselbe Abgabe wie der Test und ist dort
  // verfügbar, wo der Autor einen Test zulässt.
  const availability = getTestAvailability(exercisesData[exerciseId], pages)
  const canCheck = availability.available
  // Der Knopf sagt, was geprüft wird („Rechnung prüfen“, „Ergebnis prüfen“ …).
  const checkLabel = checkButtonLabel(
    availability.available && availability.parts
      ? availability.parts.map(part => part.format)
      : [],
  )
  const [mobileOverlayHeightVh, setMobileOverlayHeightVh] = useState(
    DEFAULT_OVERLAY_HEIGHT_VH,
  )

  useEffect(() => {
    setTimeout(() => {
      ExerciseViewStore.update(s => {
        s.needReset2 = false
      })
    }, 10)
  }, [needReset2])

  const isChatOpen = chatOverlay === 'chat'
  const isScribbleOpen = chatOverlay === 'scribble'
  const isSolutionOpen = chatOverlay === 'solution'
  const isResizableOverlayOpen = isChatOpen || isScribbleOpen || isSolutionOpen

  useEffect(() => {
    if (
      isResizableOverlayOpen &&
      (!wasResizableOverlayOpenRef.current || isChatOpen)
    ) {
      setMobileOverlayHeightVh(defaultOverlayHeight(chatOverlay))
    }
    wasResizableOverlayOpenRef.current = isResizableOverlayOpen
  }, [isResizableOverlayOpen, isChatOpen, chatOverlay])

  const startResize = (event: PointerEvent<HTMLButtonElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId)
    resizeRef.current = {
      startY: event.clientY,
      startHeightVh: mobileOverlayHeightVh,
      currentHeightVh: mobileOverlayHeightVh,
    }
  }

  const moveResize = (event: PointerEvent<HTMLButtonElement>) => {
    const resize = resizeRef.current
    if (!resize) return

    const deltaVh = ((resize.startY - event.clientY) / window.innerHeight) * 100
    const nextHeight = Math.max(
      MIN_OVERLAY_HEIGHT_VH,
      Math.min(MAX_OVERLAY_HEIGHT_VH, resize.startHeightVh + deltaVh),
    )
    resize.currentHeightVh = nextHeight
    setMobileOverlayHeightVh(nextHeight)
  }

  const finishResize = (event: PointerEvent<HTMLButtonElement>) => {
    const resize = resizeRef.current
    if (!resize) return

    resizeRef.current = null
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }

    if (resize.currentHeightVh <= COLLAPSE_THRESHOLD_VH) {
      ExerciseViewStore.update(s => {
        s.chatOverlay = null
      })
      setMobileOverlayHeightVh(DEFAULT_OVERLAY_HEIGHT_VH)
      return
    }

    setMobileOverlayHeightVh(resize.currentHeightVh)
  }

  const toggleOverlay = (overlay: 'chat' | 'scribble' | 'solution') => {
    if (chatOverlay === overlay) {
      ExerciseViewStore.update(s => {
        s.chatOverlay = null
      })
      notifyTutorial(`${overlay}-close`)
      return
    }

    if (!isResizableOverlayOpen || overlay === 'chat') {
      setMobileOverlayHeightVh(defaultOverlayHeight(overlay))
    }

    ExerciseViewStore.update(s => {
      s.chatOverlay = overlay
    })
    notifyTutorial(`${overlay}-open`)
  }

  // Während eines Tests sind Chat, Scribble und Lösung gesperrt.
  if (test) return <ExerciseTestPanel test={test} />

  return (
    <ExerciseFooterFrame>
      {isResizableOverlayOpen && (
        <div className="absolute left-0 right-0 -top-5 z-20 flex h-6 items-center justify-center min-[1250px]:hidden">
          <button
            type="button"
            className="flex h-6 w-24 touch-none cursor-row-resize items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
            onPointerDown={startResize}
            onPointerMove={moveResize}
            onPointerUp={finishResize}
            onPointerCancel={finishResize}
            onKeyDown={event => {
              if (event.key === 'ArrowUp') {
                event.preventDefault()
                setMobileOverlayHeightVh(height =>
                  Math.min(MAX_OVERLAY_HEIGHT_VH, height + 10),
                )
              } else if (event.key === 'ArrowDown') {
                event.preventDefault()
                setMobileOverlayHeightVh(height =>
                  Math.max(MIN_OVERLAY_HEIGHT_VH, height - 10),
                )
              } else if (event.key === 'Home') {
                event.preventDefault()
                setMobileOverlayHeightVh(MIN_OVERLAY_HEIGHT_VH)
              } else if (event.key === 'End') {
                event.preventDefault()
                setMobileOverlayHeightVh(MAX_OVERLAY_HEIGHT_VH)
              }
            }}
            aria-label="Höhe des Chatfensters ändern"
            title="Ziehen, um die Höhe zu ändern oder das Fenster einzufahren"
          >
            <span className="h-1.5 w-12 rounded-full bg-slate-400" />
          </button>
        </div>
      )}

      {/* Eine Zeile spart Höhe: Hilfe | Prüfen | Lösung, Prüfen in der Mitte. */}
      <nav
        className="flex items-stretch gap-1.5 px-3 pb-2 pt-1"
        aria-label="Prüfen, Hilfe und Lösung"
      >
        <button
          type="button"
          className={footerSideClass(isChatOpen)}
          aria-pressed={isChatOpen}
          aria-label="Hilfe"
          data-tutorial="tool-chat"
          onClick={() => toggleOverlay('chat')}
        >
          <GiselaAvatar decorative className="h-6 w-6 shrink-0" />
          <span className="truncate max-[380px]:hidden">Hilfe</span>
        </button>
        {canCheck && (
          <button
            type="button"
            data-tutorial="tool-check"
            className="flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-[0_4px_10px_rgba(37,99,235,0.3)] transition hover:bg-blue-700 active:scale-[0.98] motion-reduce:transform-none"
            onClick={() => {
              // Im Rundgang bleibt das Werkzeug zu, damit die Leiste sichtbar ist.
              startPractice({ openTool: tutorialStep !== 'check-open' })
              notifyTutorial('check-open')
            }}
          >
            <FaIcon icon={faCheck} className="shrink-0" />
            {checkLabel}
          </button>
        )}
        <ExerciseSolutionToggle
          open={isSolutionOpen}
          onClick={() => toggleOverlay('solution')}
          className={footerSideClass(isSolutionOpen)}
          labelClassName="truncate max-[380px]:hidden"
        />
      </nav>

      {/* Inline-Overlays im Footer */}
      <SolutionOverlay mobileHeightVh={mobileOverlayHeightVh} />
      <ChatOverlay mobileHeightVh={mobileOverlayHeightVh} />
    </ExerciseFooterFrame>
  )
}
