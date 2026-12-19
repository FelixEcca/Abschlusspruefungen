import { ReactNode } from 'react'
import { Rng } from '../helper/rng'

/**
 * Test-Modus einer Aufgabe. Der Autor legt fest, wie viele neue Varianten in
 * Folge bestanden werden müssen. Ohne Angabe gelten 2 Iterationen.
 * disabled: true für Aufgaben, die sich per Foto nicht verlässlich prüfen
 * lassen (z. B. Zeichnungen, Konstruktionen, offene Begründungen).
 */
export interface ExerciseTestConfig {
  iterations?: number
  disabled?: boolean
  /**
   * Was die SuS abgeben sollen (Standard für alle Teilaufgaben):
   * 'value' nur das Ergebnis (Scribble), 'work' Ergebnis mit Rechenweg
   * (Kamera, Standard), 'drawing' Zeichnung/Skizze (Kamera),
   * 'explanation' Erklärung in Worten (Scribble).
   */
  answer?: 'value' | 'work' | 'drawing' | 'explanation'
  /** Werkzeug überschreiben, falls das Standardwerkzeug nicht passt. */
  input?: 'camera' | 'scribble'
}

/** Abweichendes Antwortformat für eine einzelne Teilaufgabe. */
export interface SubtaskTestConfig {
  answer?: ExerciseTestConfig['answer']
  input?: ExerciseTestConfig['input']
}

export interface SingleExercise<T = unknown> {
  title: string
  source?: string
  useCalculator: boolean
  duration: number
  points?: number
  originalData?: T
  learningPathData?: T
  exampleData?: T
  generator: (rng: Rng) => T
  constraint?: (props: { data: T; rng: Rng }) => boolean
  task: (props: { data: T }) => JSX.Element
  solution: (props: { data: T }) => JSX.Element
  example?: () => JSX.Element
  correctionHints?: (props: { data: T }) => JSX.Element
  test?: ExerciseTestConfig
}

export interface ExerciseWithSubtasks<T = unknown> {
  title: string
  source?: string
  useCalculator: boolean
  duration: number
  originalData?: T
  learningPathData?: T
  exampleData?: T
  generator: (rng: Rng) => T
  constraint?: (props: { data: T; rng: Rng }) => boolean
  test?: ExerciseTestConfig
  intro: (props: { data: T }) => JSX.Element | null
  tasks: {
    points?: number
    duration?: number
    skillIntro?: (props: { data: T }) => JSX.Element
    intro?: (props: { data: T }) => JSX.Element | null
    task: (props: { data: T }) => JSX.Element
    solution: (props: { data: T }) => JSX.Element
    example?: () => JSX.Element
    correctionHints?: (props: { data: T }) => JSX.Element
    test?: SubtaskTestConfig
  }[]
}

export type Exercise<T = unknown> = SingleExercise<T> | ExerciseWithSubtasks<T>

export interface Navigation {
  longTitle: string
  shortTitle: string
  topics: {
    name?: ReactNode
    title: string
    headerColor: string
    twColor: string
    skillGroups: SkillGroup[]
  }[]
  path: Part[]
  mapHeight: number
  breakPoints: number[]
}

export interface Part {
  title: string
  lessons: Lesson[]
}

export interface Lesson {
  type: 'new-skill' | 'challenge' | 'repetition' | 'video'
  position?: { x: number; y: number }
  icon?: string
  iconSize?: number
  title: string
  steps: Step[]
  videoUrl?: string
  showExamplePrescreen?: boolean
  introText?: string | JSX.Element
}

export interface Step {
  exercise: SkillExercise
  forceDynamic?: boolean
}

export interface SkillGroup {
  name?: string
  skillExercises: SkillExercise[]
}

export interface SkillExercise {
  id: number
  pages?: SkillExercisePage[]

  // tmp
  groupName?: string
  topicColor?: string
}

export interface SkillExercisePage {
  index: string
  intro?: ('global' | 'local' | 'skill')[]
  disableDefaultLocalIntro?: boolean
  context?: string
  displayIndex?: string
}

export type IMessage = {
  id: string
  role: 'system' | 'user' | 'assistant'
  content:
    | string
    | Array<
        | { type: 'text'; text: string }
        | {
            type: 'image'
            image: string | Uint8Array | ArrayBuffer | Blob
            mimeType?: string
          }
      >
}

export interface Chat extends Record<string, any> {
  id: string
  title: string
  createdAt: Date
  userId: string
  messages: IMessage[]
}

export interface KITestEntry {
  exerciseId: number
  index?: string
  input: string
  success: boolean
}
