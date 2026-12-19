// exercise-view-store.ts
import { SkillExercisePage } from '@/data/types'
import { Store } from 'pullstate'

export type ChatLearningMode =
  | 'leicht'
  | 'schwer'
  | 'schritt'
  | 'tipp'
  | 'humor'
  | 'pruefen'
  | 'erklaeren'

export type ChatMessage = {
  id: string
  role: 'user' | 'assistant'
  content: string
  createdAt: number
  attachment?: {
    kind: 'image'
    src: string
    name?: string
    review?: {
      confidence: number
      label: string
      targetText: string
    }
  }
}

export type TestPhase =
  | 'solving'
  | 'checking'
  | 'retake'
  | 'round-passed'
  | 'passed'
  | 'failed'
  | 'error'

export type TestSession = {
  /** 'test': zählt (Markierung, Iterationen); 'practice': „Antwort prüfen“ beim Üben. */
  mode: 'test' | 'practice'
  exerciseId: number
  required: number
  /** Aktuelle Variante, beginnend bei 1. */
  round: number
  phase: TestPhase
  photos: { id: string; src: string }[]
  retakes: number
  feedback: string | null
  question: string | null
  missingParts: string[]
  error: string | null
  /** Bereits gezeigte Datensätze (vor dem Test und je Runde): nie wiederholen. */
  usedData: object[]
  /** Beim Start direkt dieses Werkzeug öffnen (einmalig, dann null). */
  autoOpen?: 'camera' | 'scribble' | null
}

export type IExerciseViewStore = {
  skill: any
  id: number
  _exerciseIDs: number[]
  seed: string
  data: object
  dataPerExercise: { [key: string]: object }
  navIndicatorLength: number
  navIndicatorPosition: number
  navIndicatorExternalUpdate: number
  chatOverlay: null | 'solution' | 'type-n-check' | 'foto' | 'chat' | 'scribble'
  pages: SkillExercisePage[]
  toHome: boolean
  needReset: boolean
  needReset2: boolean

  // Test-Modus (null = kein Test aktiv)
  test: TestSession | null

  // Chat
  chatMessages: ChatMessage[]
  chatPending: boolean
  chatMode: ChatLearningMode | null
  queuedChatSubmission:
    | {
        id: string
        content: string
        attachment: {
          kind: 'image'
          src: string
          name?: string
        }
      }
    | { id: string; kind: 'solution-explanation' }
    | {
        id: string
        kind: 'start-mode'
        mode: 'tipp' | 'schritt'
        /** Abgabe und Rückmeldung aus „Antwort prüfen“ als Gesprächskontext. */
        submission?: { images: string[]; feedback: string | null }
      }
    | null
}

export const ExerciseViewStore = new Store<IExerciseViewStore>({
  skill: [],
  id: -1,
  _exerciseIDs: [],
  needReset: false,
  needReset2: false,
  seed: '',
  data: {},
  pages: [],
  dataPerExercise: {},
  navIndicatorLength: 0,
  navIndicatorPosition: 0,
  navIndicatorExternalUpdate: -1,
  chatOverlay: null,
  toHome: false,
  test: null,

  chatMessages: [],
  chatPending: false,
  chatMode: null,
  queuedChatSubmission: null,
})
