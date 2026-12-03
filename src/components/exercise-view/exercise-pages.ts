import type { Exercise, SkillExercisePage } from '@/data/types'
import { countLetter } from '@/helper/count-letter'

export function defaultExercisePages<T>(
  exercise: Exercise<T>,
): SkillExercisePage[] {
  return 'tasks' in exercise
    ? exercise.tasks.map((_, index) => ({ index: countLetter('a', index) }))
    : [{ index: 'single' }]
}

export function exercisePageTask<T>(
  exercise: Exercise<T>,
  page: SkillExercisePage,
) {
  return 'tasks' in exercise
    ? exercise.tasks.find((_, index) => countLetter('a', index) === page.index)
    : exercise
}
