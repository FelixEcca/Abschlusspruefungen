'use client'

// Ablauf des Test-Modus: Start → je Variante Fotos abgeben → KI-Prüfung →
// nächste Variante bzw. Ergebnis. Die Entscheidung bestanden / nicht bestanden /
// neues Foto trifft der Server mit einer festen Regel (siehe test-review.ts).

import { exercisesData } from '@/content/exercises'
import { generateData } from '@/data/generate-data'
import { generateSeed } from '@/data/generate-seed'
import { isDeepEqual } from '@/helper/is-deep-equal'
import type { Exercise, SkillExercisePage } from '@/data/types'
import { htmlToPromptText } from '@/helper/ai-context'
import { countLetter } from '@/helper/count-letter'
import { prepareImageForUpload } from '@/helper/prepare-image'
import {
  MAX_TEST_IMAGES,
  MAX_TEST_RETAKES,
  normalizeAnswerFormat,
  normalizeTestInput,
  normalizeTestIterations,
  pickDistinctVariant,
  type TestAnswerFormat,
  type TestInput,
  type TestOutcome,
} from '@/helper/test-review'
import { recordTestResult } from '../../../../store/progress-store'
import { PlayerProfileStore } from '../../../../store/player-profile-store'
import { extractor } from '../extractor/extractor'
import { defaultExercisePages } from '../exercise-pages'
import { resolveAnswerSpec, type TestPartSpec } from '../test-format'
import { reseed } from './actions'
import { ExerciseViewStore } from './exercise-view-store'

export type { TestPartSpec } from '../test-format'

export type TestAvailability =
  | { available: true; iterations: number; parts: TestPartSpec[] }
  | { available: false; reason: 'disabled' | 'lesson' | 'missing' }

/** Antwortformat je Teilaufgabe: Teilaufgabe > Aufgabe > Standard ('work'). */
export function getTestParts(
  exercise: Exercise<unknown>,
  pages: SkillExercisePage[],
): TestPartSpec[] {
  return pages.map(page => resolveAnswerSpec(exercise, page))
}

export function getTestAvailability(
  exercise: Exercise<unknown> | undefined,
  pages: SkillExercisePage[],
): TestAvailability {
  if (!exercise) return { available: false, reason: 'missing' }
  if (exercise.test?.disabled) return { available: false, reason: 'disabled' }
  // Lernpfad-Lektionen mit mehreren Aufgaben werden nicht als Test geprüft.
  if (pages.some(page => page.context))
    return { available: false, reason: 'lesson' }
  return {
    available: true,
    iterations: normalizeTestIterations(exercise.test?.iterations),
    parts: getTestParts(exercise, pages),
  }
}

// Werte aus früheren Tests derselben Aufgabe (nur in dieser Browsersitzung).
const RECENT_TEST_VARIANTS = 12
const recentTestData = new Map<number, object[]>()

function rememberTestData(exerciseId: number, data: object) {
  const list = recentTestData.get(exerciseId) ?? []
  list.push(data)
  recentTestData.set(exerciseId, list.slice(-RECENT_TEST_VARIANTS))
}

/**
 * Neue Testvariante: nie gleich einer schon gezeigten (Runden dieses Tests,
 * Variante vor dem Teststart, Originalwerte); möglichst auch nicht gleich
 * Varianten aus kürzlich abgelegten Tests.
 */
function drawTestVariant(exerciseId: number, used: object[]) {
  const exercise = exercisesData[exerciseId]
  const strict = [
    ...used,
    ...(exercise.originalData ? [exercise.originalData as object] : []),
  ]
  const recent = recentTestData.get(exerciseId) ?? []
  // Die zurückgegebene Variante ist immer die zuletzt gezogene; ihr Seed
  // steht deshalb in lastSeed.
  let lastSeed = ''
  const { value: data } = pickDistinctVariant<object>(
    () => {
      lastSeed = generateSeed()
      return generateData(exerciseId, lastSeed, exercise) as object
    },
    [[...strict, ...recent], strict],
    isDeepEqual,
  )
  rememberTestData(exerciseId, data)
  return { seed: lastSeed, data }
}

export function startTest() {
  const state = ExerciseViewStore.getRawState()
  const exercise = exercisesData[state.id]
  const availability = getTestAvailability(exercise, state.pages)
  if (!availability.available) return

  // Die vor dem Test sichtbare Variante (evtl. samt Lösung) ist tabu.
  const used = [state.data]
  const variant = drawTestVariant(state.id, used)
  ExerciseViewStore.update(s => {
    s.seed = variant.seed
    s.data = variant.data
    s.chatOverlay = null
    s.needReset = true
    s.navIndicatorPosition = 0
    s.navIndicatorExternalUpdate = 0
    s.test = {
      mode: 'test',
      exerciseId: s.id,
      required: availability.iterations,
      round: 1,
      phase: 'solving',
      photos: [],
      retakes: 0,
      feedback: null,
      question: null,
      missingParts: [],
      error: null,
      usedData: [...used, variant.data],
    }
  })
}

/**
 * „Antwort prüfen“ beim Üben: gleiche Abgabe und Prüfregel wie im Test, aber
 * mit der aktuell sichtbaren Variante, ohne Markierung und ohne Iterationen.
 */
export function startPractice(options: { openTool?: boolean } = {}) {
  const state = ExerciseViewStore.getRawState()
  const exercise = exercisesData[state.id]
  const availability = getTestAvailability(exercise, state.pages)
  if (!availability.available) return
  // Ein Werkzeug für alle Teilaufgaben: direkt öffnen, ohne Zwischenschritt.
  const inputs = new Set(availability.parts.map(part => part.input))
  const autoOpen =
    options.openTool !== false && inputs.size === 1 ? [...inputs][0] : null
  ExerciseViewStore.update(s => {
    s.chatOverlay = null
    s.test = {
      mode: 'practice',
      exerciseId: s.id,
      required: 1,
      round: 1,
      phase: 'solving',
      photos: [],
      retakes: 0,
      feedback: null,
      question: null,
      missingParts: [],
      error: null,
      usedData: [s.data],
      autoOpen,
    }
  })
}

export function clearAutoOpen() {
  ExerciseViewStore.update(s => {
    if (s.test) s.test.autoOpen = null
  })
}

/** Nach einem Fehler beim Üben dieselbe Variante neu abgeben. */
export function retryPractice() {
  ExerciseViewStore.update(s => {
    if (!s.test) return
    s.test.phase = 'solving'
    s.test.photos = []
    s.test.retakes = 0
    s.test.feedback = null
    s.test.question = null
    s.test.missingParts = []
    s.test.error = null
  })
}

/** Nach richtiger Antwort beim Üben: neue Zahlen, Ablauf schließen. */
export function practiceAgain() {
  endTest()
  reseed()
  ExerciseViewStore.update(s => {
    s.needReset = true
  })
}

/**
 * Hilfe aus dem Feedback heraus: öffnet den Chat im gewählten Modus und gibt
 * die Abgabe samt Rückmeldung als Kontext mit.
 */
export function requestHelp(mode: 'tipp' | 'schritt') {
  const session = ExerciseViewStore.getRawState().test
  const submission = session
    ? {
        images: session.photos.map(photo => photo.src),
        feedback: session.feedback,
      }
    : undefined
  endTest()
  // Erst nach dem Wechsel zurück zum normalen Footer: Der Chat wird dabei neu
  // eingehängt (im Dev-Modus mit StrictMode sogar zweimal), und sein Aufräumen
  // würde eine sofort gestellte Anfrage wieder verwerfen.
  window.setTimeout(() => {
    ExerciseViewStore.update(s => {
      s.queuedChatSubmission = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        kind: 'start-mode',
        mode,
        submission,
      }
      s.chatOverlay = 'chat'
    })
  }, 0)
}

export function nextTestRound() {
  const state = ExerciseViewStore.getRawState()
  if (!state.test) return
  const variant = drawTestVariant(state.test.exerciseId, state.test.usedData)
  ExerciseViewStore.update(s => {
    if (!s.test) return
    s.seed = variant.seed
    s.data = variant.data
    s.needReset = true
    s.navIndicatorPosition = 0
    s.navIndicatorExternalUpdate = 0
    s.test.usedData.push(variant.data)
    s.test.round += 1
    s.test.phase = 'solving'
    s.test.photos = []
    s.test.retakes = 0
    s.test.feedback = null
    s.test.question = null
    s.test.missingParts = []
    s.test.error = null
  })
}

export function endTest(options: { showSolution?: boolean } = {}) {
  activeRequest?.abort()
  activeRequest = null
  ExerciseViewStore.update(s => {
    s.test = null
    if (options.showSolution) s.chatOverlay = 'solution'
  })
}

export async function addTestPhotos(files: FileList | File[]) {
  const list = Array.from(files).filter(file => file.type.startsWith('image/'))
  const free =
    MAX_TEST_IMAGES - (ExerciseViewStore.getRawState().test?.photos.length ?? 0)
  const selected = list.slice(0, Math.max(0, free))
  if (!selected.length) return

  const prepared = await Promise.all(
    selected.map(file => prepareImageForUpload(file)),
  )
  ExerciseViewStore.update(s => {
    if (!s.test) return
    for (const src of prepared) {
      if (s.test.photos.length >= MAX_TEST_IMAGES) break
      s.test.photos.push({
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        src,
      })
    }
    if (s.test.phase === 'error') s.test.phase = 'solving'
  })
}

/** Foto direkt aus der Kamera (bereits verkleinertes JPEG). */
export function addTestPhotoDataUrl(src: string) {
  ExerciseViewStore.update(s => {
    if (!s.test || s.test.photos.length >= MAX_TEST_IMAGES) return
    s.test.photos.push({
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      src,
    })
    if (s.test.phase === 'error') s.test.phase = 'solving'
  })
}

export function removeTestPhoto(id: string) {
  ExerciseViewStore.update(s => {
    if (!s.test) return
    s.test.photos = s.test.photos.filter(photo => photo.id !== id)
  })
}

function buildTestContext(
  exercise: Exercise<unknown>,
  data: object,
  pages: SkillExercisePage[],
) {
  const all = defaultExercisePages(exercise).map(page => page.index)
  const wanted = pages.map(page => page.index)
  const coversAll =
    wanted.length === all.length && wanted.every((id, i) => id === all[i])

  const renderHtml = (includeSolution: boolean) => {
    const options = {
      includeSolution,
      includeCorrectionHints: includeSolution,
      includeIntroLabel: true,
    }
    if (coversAll || !('tasks' in exercise)) {
      return extractor(exercise, data, options)
    }
    return wanted
      .map(pageIndex => extractor(exercise, data, { ...options, pageIndex }))
      .join('\n\n')
  }

  const statementHtml = renderHtml(false)
  return {
    parts: wanted,
    statement: htmlToPromptText(statementHtml),
    reference: htmlToPromptText(renderHtml(true)),
    // Grafiken sind nur als Text beschrieben – die KI soll das wissen.
    visualsTextOnly: /<svg\b|<img\b/i.test(statementHtml),
  }
}

let activeRequest: AbortController | null = null

type TestResponse = {
  outcome?: TestOutcome
  reason?: string
  missingParts?: string[]
  feedback?: string
  question?: string | null
  error?: string
  /** Nur außerhalb von Production vom Server mitgeschickt. */
  detail?: string
}

export async function submitTest() {
  const state = ExerciseViewStore.getRawState()
  const session = state.test
  const exercise = exercisesData[state.id]
  if (!session || !exercise || !session.photos.length) return
  if (session.phase === 'checking') return

  const { parts, statement, reference, visualsTextOnly } = buildTestContext(
    exercise,
    state.data,
    state.pages,
  )

  ExerciseViewStore.update(s => {
    if (!s.test) return
    s.test.phase = 'checking'
    s.test.error = null
  })

  activeRequest?.abort()
  const controller = new AbortController()
  activeRequest = controller

  const formats = Object.fromEntries(
    getTestParts(exercise, state.pages).map(spec => [spec.part, spec.format]),
  )
  const body = {
    testReview: { exerciseId: state.id, parts, formats },
    courseId: PlayerProfileStore.getRawState().currentExam,
    exerciseId: state.id,
    messages: [
      {
        role: 'system',
        content: JSON.stringify({
          type: 'Aktuelle Aufgabenstellung',
          parts,
          statement,
          visuals: visualsTextOnly ? 'text_only' : 'not_present',
        }),
      },
      {
        role: 'system',
        content: JSON.stringify({
          type: 'Interne fachliche Referenz',
          notStudentWork: true,
          reference,
        }),
      },
      {
        role: 'user',
        content: [
          {
            type: 'text',
            text: `Meine handschriftliche Lösung (${session.photos.length} Bild${session.photos.length === 1 ? '' : 'er'}: Fotos und/oder Scribbles).`,
          },
          ...session.photos.map(photo => ({
            type: 'image',
            image: photo.src,
          })),
        ],
      },
    ],
  }

  let response: Response
  let payload: TestResponse = {}
  try {
    response = await fetch('/api/va89kjds', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify(body),
    })
    payload = (await response.json().catch(() => ({}))) as TestResponse
  } catch {
    if (controller.signal.aborted) return
    return setTestError(
      'Die Verbindung ist abgebrochen. Prüfe dein Internet und gib erneut ab.',
    )
  } finally {
    if (activeRequest === controller) activeRequest = null
  }

  // Abgebrochen oder inzwischen eine andere Aufgabe geöffnet.
  const current = ExerciseViewStore.getRawState().test
  if (
    controller.signal.aborted ||
    !current ||
    current.exerciseId !== session.exerciseId ||
    current.round !== session.round
  )
    return

  if (!response.ok || !payload.outcome) {
    const message =
      response.status === 429
        ? 'Gerade prüfen sehr viele gleichzeitig. Warte einen Moment und gib dann erneut ab.'
        : payload.error ||
          'Die Prüfung hat nicht geklappt. Deine Fotos sind noch da, gib einfach erneut ab.'
    // Lokale Entwicklung: technische Ursache (z. B. Modellfehler) mit anzeigen.
    const detail =
      typeof payload.detail === 'string' && payload.detail.trim()
        ? `\n\nTechnische Ursache (nur lokal sichtbar, HTTP ${response.status}): ${payload.detail.trim().slice(0, 600)}`
        : ''
    return setTestError(message + detail)
  }

  const feedback = payload.feedback?.trim() || null
  const question = payload.question?.trim() || null

  const practice = session.mode === 'practice'

  if (payload.outcome === 'failed') {
    if (!practice) recordTestResult(session.exerciseId, 'failed')
    ExerciseViewStore.update(s => {
      if (!s.test) return
      s.test.phase = 'failed'
      s.test.feedback = feedback
      s.test.question = null
    })
    return
  }

  if (payload.outcome === 'passed') {
    const finished = session.round >= session.required
    if (finished && !practice) recordTestResult(session.exerciseId, 'passed')
    ExerciseViewStore.update(s => {
      if (!s.test) return
      s.test.phase = finished ? 'passed' : 'round-passed'
      s.test.feedback = feedback
      s.test.question = null
    })
    return
  }

  // retake: keine Markierung, Fotos bleiben zum Ergänzen/Ersetzen erhalten.
  ExerciseViewStore.update(s => {
    if (!s.test) return
    s.test.phase = 'retake'
    s.test.retakes += 1
    s.test.feedback = feedback
    s.test.question = question
    s.test.missingParts = payload.missingParts ?? []
  })
}

function setTestError(message: string) {
  ExerciseViewStore.update(s => {
    if (!s.test) return
    s.test.phase = 'error'
    s.test.error = message
  })
}

export function retakeLimitReached(retakes: number) {
  return retakes >= MAX_TEST_RETAKES
}
