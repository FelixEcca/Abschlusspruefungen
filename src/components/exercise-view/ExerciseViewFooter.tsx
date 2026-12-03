import { ExerciseViewStore } from './state/exercise-view-store'
import { FaIcon } from '../ui/FaIcon'
import { faPen } from '@fortawesome/free-solid-svg-icons'

import { SolutionOverlay } from './SolutionOverlay'
import { useRef, useEffect, useState, type PointerEvent } from 'react'
import { ChatOverlay } from './ChatOverlay'
import { ScribbleOverlay } from './ScribbleOverlay'
import { useTutorial } from '@/components/onboarding/TutorialProvider'
import { GiselaAvatar } from '@/components/gisela/GiselaAvatar'
import {
  ExerciseFooterFrame,
  ExerciseSolutionToggle,
  ExerciseToolBar,
  exerciseToolClass,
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
  const { notifyTutorial } = useTutorial()
  const resizeRef = useRef<{
    startY: number
    startHeightVh: number
    currentHeightVh: number
  } | null>(null)
  const wasResizableOverlayOpenRef = useRef(false)
  const chatOverlay = ExerciseViewStore.useState(s => s.chatOverlay)
  const needReset2 = ExerciseViewStore.useState(s => s.needReset2)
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

  return (
    <ExerciseFooterFrame>
      {isResizableOverlayOpen && (
        <div className="absolute left-0 right-0 -top-5 z-20 flex h-8 items-center justify-center min-[1250px]:hidden">
          <button
            type="button"
            className="flex h-8 w-24 touch-none cursor-row-resize items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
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

      <ExerciseToolBar>
        <button
          type="button"
          className={exerciseToolClass(isChatOpen)}
          aria-pressed={isChatOpen}
          data-tutorial="tool-chat"
          onClick={() => toggleOverlay('chat')}
        >
          <GiselaAvatar decorative className="h-7 w-7" />
          <span className="truncate">Chat</span>
        </button>
        <button
          type="button"
          className={exerciseToolClass(isScribbleOpen)}
          aria-pressed={isScribbleOpen}
          data-tutorial="tool-scribble"
          onClick={() => toggleOverlay('scribble')}
        >
          <FaIcon icon={faPen} className="shrink-0" />
          <span className="truncate">Scribble</span>
        </button>
        <ExerciseSolutionToggle
          open={isSolutionOpen}
          onClick={() => toggleOverlay('solution')}
        />
      </ExerciseToolBar>

      {/* Inline-Overlays im Footer */}
      <SolutionOverlay mobileHeightVh={mobileOverlayHeightVh} />
      <ChatOverlay mobileHeightVh={mobileOverlayHeightVh} />
      {chatOverlay === 'scribble' && (
        <ScribbleOverlay mobileHeightVh={mobileOverlayHeightVh} />
      )}
    </ExerciseFooterFrame>
  )
}
