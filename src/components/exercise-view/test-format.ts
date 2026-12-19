// Antwortformat je Seite (Teilaufgabe) auflösen: Teilaufgabe > Aufgabe >
// Standard. Ohne Store-Abhängigkeiten, damit Karten und Studio-Vorschau es
// nutzen können.

import type { Exercise, SkillExercisePage } from '@/data/types'
import { countLetter } from '@/helper/count-letter'
import {
  normalizeAnswerFormat,
  normalizeTestInput,
  type TestAnswerFormat,
  type TestInput,
} from '@/helper/test-review'

export type TestPartSpec = {
  /** Kennung wie in den Seiten: 'single' oder 'a', 'b', … */
  part: string
  format: TestAnswerFormat
  input: TestInput
}

export function resolveAnswerSpec(
  exercise: Exercise<unknown>,
  page: SkillExercisePage,
): TestPartSpec {
  const base = exercise.test
  const sub =
    'tasks' in exercise
      ? exercise.tasks.find(
          (_, index) => countLetter('a', index) === page.index,
        )?.test
      : undefined
  const format = normalizeAnswerFormat(sub?.answer ?? base?.answer)
  return {
    part: page.index,
    format,
    input: normalizeTestInput(sub?.input ?? base?.input, format),
  }
}
