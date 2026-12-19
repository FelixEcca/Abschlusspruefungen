'use client'

// Testleiste im Footer: ersetzt während eines Tests Chat, Scribble und Lösung.

import { FaIcon } from '@/components/ui/FaIcon'
import { GiselaAvatar } from '@/components/gisela/GiselaAvatar'
import { normalizeMathForMarkdown } from '@/helper/markdown-math'
import {
  MAX_TEST_IMAGES,
  TEST_ANSWER_FORMATS,
  checkButtonLabel,
  commonAnswerFormat,
} from '@/helper/test-review'
import {
  faArrowRight,
  faCamera,
  faCircleCheck,
  faCircleExclamation,
  faClipboardCheck,
  faLightbulb,
  faPaperPlane,
  faPen,
  faRotateRight,
  faRoute,
  faWandMagicSparkles,
  faQuestionCircle,
  faXmark,
} from '@fortawesome/free-solid-svg-icons'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { exercisesData } from '@/content/exercises'
import { useTutorial } from '@/components/onboarding/TutorialProvider'
import ReactMarkdown from 'react-markdown'
import rehypeKatex from 'rehype-katex'
import remarkMath from 'remark-math'
import { ExerciseFooterFrame } from './ExerciseChrome'
import { TestCamera, canUseLiveCamera } from './TestCamera'
import { SCRIBBLE_SIDE_QUERY, TestScribble } from './TestScribble'
import {
  ExerciseViewStore,
  type TestSession,
} from './state/exercise-view-store'
import {
  addTestPhotos,
  clearAutoOpen,
  endTest,
  getTestAvailability,
  getTestParts,
  nextTestRound,
  practiceAgain,
  requestHelp,
  retryPractice,
  startTest,
  removeTestPhoto,
  retakeLimitReached,
  submitTest,
} from './state/test-actions'

function Markdown({ children }: { children: string }) {
  return (
    <div className="prose prose-sm max-w-none text-inherit prose-p:my-1">
      <ReactMarkdown remarkPlugins={[remarkMath]} rehypePlugins={[rehypeKatex]}>
        {normalizeMathForMarkdown(children)}
      </ReactMarkdown>
    </div>
  )
}

function useMediaQuery(query: string) {
  const [matches, setMatches] = useState(false)
  useEffect(() => {
    const media = window.matchMedia(query)
    const update = () => setMatches(media.matches)
    update()
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [query])
  return matches
}

// Höhe der Abgabeleiste (Anteil der Bildschirmhöhe), per Griff veränderbar
// und je Gerät gemerkt. Standard bewusst niedrig, damit die Aufgabe sichtbar bleibt.
const PANEL_HEIGHT_KEY = 'gisela-check-panel-vh'
const PANEL_DEFAULT_VH = 32
const PANEL_MIN_VH = 16
const PANEL_MAX_VH = 80

function clampVh(value: number) {
  return Math.min(PANEL_MAX_VH, Math.max(PANEL_MIN_VH, value))
}

function usePanelHeight() {
  const [heightVh, setHeightVh] = useState(PANEL_DEFAULT_VH)
  const dragRef = useRef<{ startY: number; startVh: number } | null>(null)

  useEffect(() => {
    try {
      const stored = Number(window.localStorage.getItem(PANEL_HEIGHT_KEY))
      if (Number.isFinite(stored) && stored > 0) setHeightVh(clampVh(stored))
    } catch {
      // Speicher nicht verfügbar: Standardhöhe
    }
  }, [])

  const commit = (value: number) => {
    const next = clampVh(value)
    setHeightVh(next)
    try {
      window.localStorage.setItem(PANEL_HEIGHT_KEY, String(Math.round(next)))
    } catch {
      // ignorieren
    }
  }

  const handleProps = {
    onPointerDown: (event: React.PointerEvent<HTMLButtonElement>) => {
      event.currentTarget.setPointerCapture(event.pointerId)
      dragRef.current = { startY: event.clientY, startVh: heightVh }
    },
    onPointerMove: (event: React.PointerEvent<HTMLButtonElement>) => {
      const drag = dragRef.current
      if (!drag) return
      const deltaVh = ((drag.startY - event.clientY) / window.innerHeight) * 100
      setHeightVh(clampVh(drag.startVh + deltaVh))
    },
    onPointerUp: (event: React.PointerEvent<HTMLButtonElement>) => {
      if (!dragRef.current) return
      dragRef.current = null
      if (event.currentTarget.hasPointerCapture(event.pointerId))
        event.currentTarget.releasePointerCapture(event.pointerId)
      commit(heightVh)
    },
    onKeyDown: (event: React.KeyboardEvent<HTMLButtonElement>) => {
      if (event.key === 'ArrowUp') {
        event.preventDefault()
        commit(heightVh + 8)
      } else if (event.key === 'ArrowDown') {
        event.preventDefault()
        commit(heightVh - 8)
      }
    },
  }

  return { heightVh, handleProps }
}

function RoundDots({ test }: { test: TestSession }) {
  return (
    <div className="flex items-center gap-1" aria-hidden>
      {Array.from({ length: test.required }, (_, index) => {
        const round = index + 1
        const done =
          round < test.round ||
          (round === test.round &&
            (test.phase === 'round-passed' || test.phase === 'passed'))
        const current = round === test.round && !done
        return (
          <span
            key={round}
            className={`h-2 rounded-full transition-all ${
              done
                ? 'w-2 bg-green-500'
                : current
                  ? test.phase === 'failed'
                    ? 'w-4 bg-amber-400'
                    : 'w-4 bg-blue-600'
                  : 'w-2 bg-slate-300'
            }`}
          />
        )
      })}
    </div>
  )
}

const primaryClass =
  'flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-500 motion-reduce:transform-none'
const secondaryClass =
  'flex items-center justify-center gap-2 rounded-xl bg-white px-3 py-2 text-sm font-medium text-slate-700 shadow-sm ring-1 ring-slate-200 transition hover:text-slate-950 active:scale-[0.98] disabled:opacity-50 motion-reduce:transform-none'

export function ExerciseTestPanel({ test }: { test: TestSession }) {
  const { notifyTutorial } = useTutorial()
  const [cameraOpen, setCameraOpen] = useState(false)
  const { heightVh, handleProps } = usePanelHeight()
  const [scribbleOpen, setScribbleOpen] = useState(false)
  const closeScribble = useCallback(() => setScribbleOpen(false), [])
  const multiPart = ExerciseViewStore.useState(s => s.pages.length > 1)
  const scribbleSide = useMediaQuery(SCRIBBLE_SIDE_QUERY)
  const exerciseId = ExerciseViewStore.useState(s => s.id)
  const pages = ExerciseViewStore.useState(s => s.pages)
  const parts = useMemo(
    () =>
      exercisesData[exerciseId]
        ? getTestParts(exercisesData[exerciseId], pages)
        : [],
    [exerciseId, pages],
  )
  const useCamera = parts.some(part => part.input === 'camera')
  const useScribble = parts.some(part => part.input === 'scribble')
  // Sprechende Werkzeug-Knöpfe statt Erklärtext: „Rechnung fotografieren“ …
  const toolLabel = (input: 'camera' | 'scribble') => {
    const formats = parts
      .filter(part => part.input === input)
      .map(part => part.format)
    const common = commonAnswerFormat(formats)
    return common
      ? TEST_ANSWER_FORMATS[common].toolLabel
      : input === 'camera'
        ? 'Foto aufnehmen'
        : 'Scribbeln'
  }
  const cameraRef = useRef<HTMLInputElement>(null)
  const [adding, setAdding] = useState(false)

  const canAddPhotos =
    test.photos.length < MAX_TEST_IMAGES &&
    (test.phase === 'solving' ||
      test.phase === 'retake' ||
      test.phase === 'error')
  const limitReached =
    test.phase === 'retake' && retakeLimitReached(test.retakes)

  // Live-Kamera im Browser (HTTPS); sonst die Kamera-App des Systems.
  const openCamera = () => {
    if (canUseLiveCamera()) setCameraOpen(true)
    else cameraRef.current?.click()
  }
  const closeCamera = useCallback(() => setCameraOpen(false), [])
  const cameraUnavailable = useCallback(() => {
    setCameraOpen(false)
    cameraRef.current?.click()
  }, [])

  // Direkt ins Werkzeug, wenn die Prüfung über den Footer-Knopf startet.
  const autoOpen = test.autoOpen
  useEffect(() => {
    if (!autoOpen) return
    clearAutoOpen()
    if (autoOpen === 'scribble') setScribbleOpen(true)
    else openCamera()
    // openCamera ist stabil genug; nur auf den einmaligen Wunsch reagieren.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoOpen])

  const onFiles = async (files: FileList | null) => {
    if (!files?.length) return
    setAdding(true)
    try {
      await addTestPhotos(files)
    } finally {
      setAdding(false)
      if (cameraRef.current) cameraRef.current.value = ''
    }
  }

  const practice = test.mode === 'practice'
  const testAvailable = useMemo(
    () =>
      getTestAvailability(exercisesData[exerciseId], pages).available === true,
    [exerciseId, pages],
  )

  const header = (
    <div className="flex items-center justify-between gap-3 px-1">
      <div className="flex items-center gap-2 text-sm font-semibold text-slate-800">
        {practice ? (
          <span>{checkButtonLabel(parts.map(part => part.format))}</span>
        ) : (
          <>
            <span>
              Test · Variante {test.round} von {test.required}
            </span>
            <RoundDots test={test} />
          </>
        )}
      </div>
      {test.phase !== 'passed' && test.phase !== 'failed' && (
        <button
          type="button"
          onClick={() => {
            endTest()
            notifyTutorial('check-close')
          }}
          data-tutorial="check-close"
          className="flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-slate-500 transition hover:bg-slate-200 hover:text-slate-800"
        >
          <FaIcon icon={faXmark} />
          {practice ? 'Schließen' : 'Abbrechen'}
        </button>
      )}
    </div>
  )

  let body: JSX.Element

  if (test.phase === 'checking') {
    body = (
      <div className="flex items-center gap-3 rounded-xl bg-white p-3 shadow-sm">
        <GiselaAvatar decorative className="h-10 w-10 animate-pulse" />
        <div className="text-sm text-slate-700">
          <div className="font-semibold">Gisela prüft deine Lösung …</div>
          <div className="text-xs text-slate-500">
            Das dauert meist 10 bis 30 Sekunden.
          </div>
        </div>
      </div>
    )
  } else if (test.phase === 'round-passed') {
    body = (
      <div className="space-y-3">
        <div className="rounded-xl bg-green-50 p-3 text-green-900 ring-1 ring-green-200">
          <div className="flex items-center gap-2 font-semibold">
            <FaIcon icon={faCircleCheck} />
            Variante {test.round} geschafft!
          </div>
          {test.feedback && <Markdown>{test.feedback}</Markdown>}
        </div>
        <button
          type="button"
          className={`${primaryClass} w-full`}
          onClick={nextTestRound}
        >
          Weiter zu Variante {test.round + 1}
          <FaIcon icon={faArrowRight} />
        </button>
      </div>
    )
  } else if (practice && test.phase === 'passed') {
    body = (
      <div className="space-y-3">
        <div className="rounded-xl bg-green-50 p-3 text-green-950 ring-1 ring-green-200">
          <div className="flex items-center gap-2 font-semibold">
            <FaIcon icon={faCircleCheck} />
            Alles richtig!
          </div>
          {test.feedback && <Markdown>{test.feedback}</Markdown>}
        </div>
        <button
          type="button"
          className={`${primaryClass} w-full`}
          onClick={practiceAgain}
        >
          <FaIcon icon={faWandMagicSparkles} />
          Nochmal mit neuen Zahlen
        </button>
        {testAvailable && (
          <button
            type="button"
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-white px-4 py-2 text-sm font-semibold text-green-800 ring-2 ring-green-600 transition hover:bg-green-50 active:scale-[0.98] motion-reduce:transform-none"
            onClick={() => {
              endTest()
              startTest()
            }}
          >
            <FaIcon icon={faClipboardCheck} />
            Sicher? Dann Test starten
          </button>
        )}
        <button
          type="button"
          className="mx-auto block text-xs font-medium text-slate-500 hover:text-slate-800"
          onClick={() => endTest()}
        >
          Schließen
        </button>
      </div>
    )
  } else if (practice && test.phase === 'failed') {
    body = (
      <div className="space-y-3">
        <div className="rounded-xl bg-amber-50 p-3 text-amber-950 ring-1 ring-amber-200">
          <div className="flex items-center gap-2 font-semibold">
            <FaIcon icon={faCircleExclamation} />
            Noch nicht ganz
          </div>
          {test.feedback && <Markdown>{test.feedback}</Markdown>}
        </div>
        <button
          type="button"
          className={`${primaryClass} w-full`}
          onClick={() => requestHelp('tipp')}
        >
          <FaIcon icon={faLightbulb} />
          Tipp holen
        </button>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            className="flex items-center justify-center gap-2 rounded-xl bg-indigo-50 px-3 py-2 text-sm font-semibold text-indigo-800 ring-1 ring-indigo-200 transition hover:bg-indigo-100 active:scale-[0.98] motion-reduce:transform-none"
            onClick={() => requestHelp('schritt')}
          >
            <FaIcon icon={faRoute} />
            Schritt für Schritt
          </button>
          <button
            type="button"
            className={secondaryClass}
            onClick={retryPractice}
          >
            <FaIcon icon={faRotateRight} />
            Neu abgeben
          </button>
        </div>
        <button
          type="button"
          className="mx-auto block text-xs font-medium text-slate-500 hover:text-slate-800"
          onClick={() => endTest()}
        >
          Schließen
        </button>
      </div>
    )
  } else if (test.phase === 'passed') {
    body = (
      <div className="space-y-3">
        <div className="rounded-xl bg-green-50 p-3 text-green-900 ring-1 ring-green-200">
          <div className="flex items-center gap-2 font-semibold">
            <FaIcon icon={faCircleCheck} />
            Test bestanden!
          </div>
          <p className="mt-1 text-sm">Die Aufgabe ist jetzt grün markiert.</p>
          {test.feedback && <Markdown>{test.feedback}</Markdown>}
        </div>
        <button
          type="button"
          className={`${primaryClass} w-full`}
          onClick={() => endTest()}
        >
          Fertig
        </button>
      </div>
    )
  } else if (test.phase === 'failed') {
    body = (
      <div className="space-y-3">
        <div className="rounded-xl bg-amber-50 p-3 text-amber-950 ring-1 ring-amber-200">
          <div className="flex items-center gap-2 font-semibold">
            <FaIcon icon={faCircleExclamation} />
            Noch nicht bestanden
          </div>
          {test.feedback && <Markdown>{test.feedback}</Markdown>}
          <p className="mt-1 text-xs text-amber-800">
            Die Aufgabe ist gelb markiert. Übe noch etwas und teste dann erneut.
          </p>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            className={secondaryClass}
            onClick={() => endTest({ showSolution: true })}
          >
            <FaIcon icon={faQuestionCircle} />
            Lösung ansehen
          </button>
          <button
            type="button"
            className={primaryClass}
            onClick={() => endTest()}
          >
            Schließen
          </button>
        </div>
      </div>
    )
  } else {
    // solving | retake | error
    const notice =
      test.phase === 'error' ? (
        <div className="whitespace-pre-wrap break-words rounded-xl bg-red-50 p-3 text-sm text-red-900 ring-1 ring-red-200">
          {test.error}
        </div>
      ) : test.phase === 'retake' ? (
        <div className="rounded-xl bg-sky-50 p-3 text-sm text-sky-950 ring-1 ring-sky-200">
          <div className="mb-1 font-semibold">
            {test.missingParts.length
              ? `Es fehlt noch: Teilaufgabe ${test.missingParts.join(', ')}`
              : 'Gisela braucht noch etwas von dir'}
          </div>
          <Markdown>
            {test.question ||
              test.feedback ||
              'Mach bitte ein schärferes Foto, auf dem dein ganzer Rechenweg gut lesbar ist.'}
          </Markdown>
          {limitReached && (
            <p className="mt-2 text-xs">
              Deine Lösung ließ sich mehrmals nicht sicher prüfen. Brich den
              Test ab und versuche es später noch einmal, oder frag deine
              Lehrkraft.
            </p>
          )}
        </div>
      ) : null

    body = (
      <div className="space-y-3">
        {notice}

        {test.photos.length > 0 && (
          <div className="flex gap-2 overflow-x-auto pb-1">
            {test.photos.map((photo, index) => (
              <div key={photo.id} className="relative shrink-0">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={photo.src}
                  alt={`Foto ${index + 1} deiner Lösung`}
                  className="h-20 w-16 rounded-lg object-cover ring-1 ring-slate-200"
                />
                <button
                  type="button"
                  onClick={() => removeTestPhoto(photo.id)}
                  className="absolute -right-1.5 -top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-slate-800 text-xs text-white shadow"
                  aria-label={`Foto ${index + 1} entfernen`}
                >
                  <FaIcon icon={faXmark} />
                </button>
              </div>
            ))}
          </div>
        )}

        <input
          ref={cameraRef}
          type="file"
          accept="image/*"
          capture="environment"
          className="hidden"
          onChange={event => onFiles(event.target.files)}
        />
        <div
          className={`grid gap-2 ${useCamera && useScribble ? 'grid-cols-2' : 'grid-cols-1'}`}
        >
          {useCamera && (
            <button
              type="button"
              className={secondaryClass}
              disabled={!canAddPhotos || adding || limitReached}
              onClick={openCamera}
            >
              <FaIcon icon={faCamera} />
              {test.photos.length && !useScribble
                ? 'Weiteres Foto'
                : toolLabel('camera')}
            </button>
          )}
          {useScribble && (
            <button
              type="button"
              className={secondaryClass}
              disabled={!canAddPhotos || adding || limitReached}
              onClick={() => setScribbleOpen(true)}
            >
              <FaIcon icon={faPen} />
              {toolLabel('scribble')}
            </button>
          )}
          <button
            type="button"
            className={`${primaryClass} ${useCamera && useScribble ? 'col-span-2' : ''}`}
            disabled={!test.photos.length || adding || limitReached}
            onClick={() => submitTest()}
          >
            <FaIcon icon={faPaperPlane} />
            {test.phase === 'solving' ? 'Abgeben' : 'Erneut abgeben'}
          </button>
        </div>
      </div>
    )
  }

  // Hinweis nur, wenn er wirklich gebraucht wird: bei mehreren Teilaufgaben.
  const scribbleHint = multiPart
    ? 'Kennzeichne die Teilaufgabe, z. B. „a) 0,25“.'
    : undefined
  // Schmal: Scribble im Footer statt der Testinhalte (Aufgabe bleibt oben
  // sichtbar). Breit: Scribble als Seitenpanel, Testleiste bleibt sichtbar.
  const inlineScribble = scribbleOpen && !scribbleSide

  return (
    <ExerciseFooterFrame>
      <div className="absolute -top-5 left-0 right-0 z-20 flex h-8 items-center justify-center">
        <button
          type="button"
          className="flex h-8 w-24 cursor-row-resize touch-none items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
          aria-label="Höhe der Abgabeleiste ändern"
          title="Ziehen, um die Höhe zu ändern"
          {...handleProps}
          onPointerCancel={handleProps.onPointerUp}
        >
          <span className="h-1.5 w-12 rounded-full bg-slate-400" />
        </button>
      </div>
      <div
        className="space-y-2 px-3 pb-3 pt-2"
        role="region"
        data-tutorial="check-panel"
        aria-label={
          practice ? checkButtonLabel(parts.map(part => part.format)) : 'Test'
        }
        aria-live="polite"
      >
        {header}
        {inlineScribble ? (
          <TestScribble
            onClose={closeScribble}
            hint={scribbleHint}
            side={false}
            // Zum Schreiben etwas mehr Platz als die Leiste selbst braucht.
            heightVh={Math.max(heightVh, 26)}
          />
        ) : (
          <div
            className="space-y-2 overflow-y-auto"
            style={{ maxHeight: `${heightVh}dvh` }}
          >
            {body}
          </div>
        )}
      </div>
      {scribbleOpen && scribbleSide && (
        <TestScribble onClose={closeScribble} hint={scribbleHint} side />
      )}
      {cameraOpen && (
        <TestCamera onClose={closeCamera} onUnavailable={cameraUnavailable} />
      )}
    </ExerciseFooterFrame>
  )
}
