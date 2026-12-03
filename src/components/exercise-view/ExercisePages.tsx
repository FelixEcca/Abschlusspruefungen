import { faCalculator, faSlash } from '@fortawesome/free-solid-svg-icons'
import clsx from 'clsx'
import { Fragment, type UIEvent } from 'react'
import type { Exercise, SkillExercisePage } from '@/data/types'
import { proseWrapper } from '@/helper/prose-wrapper'
import { FaIcon } from '../ui/FaIcon'
import { exerciseCardClass } from './presentation'
import { exercisePageTask } from './exercise-pages'

export function ExercisePages<T>({
  entries,
  active,
  useCalculator,
  toHome = false,
  onSelect,
  onScroll,
}: {
  entries: {
    key: string
    exercise: Exercise<T>
    data: T
    page: SkillExercisePage
  }[]
  active: number
  useCalculator: boolean
  toHome?: boolean
  onSelect: (index: number) => void
  onScroll?: (event: UIEvent<HTMLDivElement>) => void
}) {
  function content(element: JSX.Element) {
    return (
      <div className="mb-2 ml-2 mt-3 w-[calc(100%-8px)] min-w-0 max-w-[334px] p-[3px]">
        {proseWrapper(element)}
      </div>
    )
  }

  function card(
    page: SkillExercisePage,
    index: number,
    element: JSX.Element,
    example = false,
  ) {
    const showNumbering = toHome && page.displayIndex
    const id = example ? `exercise-example-${index}` : `exercise-${index}`
    return (
      <div
        className={clsx(
          'relative mx-auto w-[calc(100%-24px)] flex-shrink-0',
          showNumbering && 'mt-20',
        )}
        style={{ scrollbarWidth: 'thin' }}
        onClick={() => onSelect(index)}
        onKeyDown={event => {
          if (event.currentTarget !== event.target) return
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault()
            onSelect(index)
          }
        }}
        tabIndex={0}
        id={id}
        data-tutorial={index === 0 && !example ? 'exercise-task' : undefined}
      >
        {showNumbering && (
          <div className="font-xl absolute -top-8 left-7 h-8 w-24 overflow-hidden font-bold">
            <div className="inset-0 h-24 w-24 rounded-full text-center">
              <span className="mt-2 inline-block">{page.displayIndex}</span>
            </div>
          </div>
        )}
        <div
          className={clsx(
            exerciseCardClass,
            active === index
              ? 'cursor-pointer border-blue-500'
              : 'border-transparent',
          )}
        >
          <div
            className={clsx(
              'top-0 flex w-full justify-between p-[3px]',
              toHome && 'hidden',
            )}
          >
            <div>
              <div className="mr-2 inline-block rounded-md px-1 py-0.5">
                Aufgabe{' '}
                {!page.context && page.index === 'single'
                  ? null
                  : `${page.context ?? ''}${page.index === 'single' ? '' : page.index})`}
              </div>
            </div>
            <div className="flex items-center gap-1">
              <span
                role="img"
                aria-label={
                  useCalculator
                    ? 'Taschenrechner erlaubt'
                    : 'Ohne Taschenrechner'
                }
                className="relative mr-1 mt-0.5 inline-block h-[25px] w-8 rounded-md bg-gray-100 px-2 py-0.5 align-top text-center"
              >
                <span className="absolute inset-0">
                  <FaIcon icon={faCalculator} />
                </span>
                {!useCalculator && (
                  <span className="absolute inset-0 -scale-x-100">
                    <FaIcon icon={faSlash} />
                  </span>
                )}
              </span>
            </div>
          </div>
          {content(element)}
        </div>
      </div>
    )
  }

  return (
    <div className="bg-blue-100" id="exercise-view-content" onScroll={onScroll}>
      <div className="h-2" />
      {entries.map(({ key, exercise, data, page }, index) => {
        const task = exercisePageTask(exercise, page)
        if (!task) return null

        const intros = page.intro?.slice() ?? []
        if (page.index === 'a' && !intros.includes('global'))
          intros.push('global')
        if (!page.disableDefaultLocalIntro) intros.push('local')
        const introduction =
          'tasks' in exercise && !('generator' in task)
            ? intros.map(intro =>
                intro === 'global'
                  ? exercise.intro({ data })
                  : intro === 'local'
                    ? task.intro?.({ data })
                    : task.skillIntro?.({ data }),
              )
            : []

        const element = task.task({ data: exercise.exampleData || data })
        const example = task.example?.()
        return (
          <Fragment key={key}>
            {introduction.some(Boolean) && (
              <>
                {page.context && page.displayIndex?.includes('a') && (
                  <div className="font-xl -mb-3 ml-3 h-8 w-24 overflow-hidden font-bold">
                    <div className="inset-0 h-24 w-24 rounded-full bg-gray-50 text-center">
                      <span className="mt-2 inline-block">{page.context}</span>
                    </div>
                  </div>
                )}
                <div className="mb-6 rounded-xl bg-white px-5 shadow-md">
                  {content(
                    <>
                      {introduction.map((element, index) => (
                        <Fragment key={index}>{element}</Fragment>
                      ))}
                    </>,
                  )}
                </div>
              </>
            )}
            {card(
              page,
              index,
              'tasks' in exercise ? <div>{element}</div> : element,
            )}
            {example &&
              card(
                page,
                index,
                'tasks' in exercise ? <div>{example}</div> : example,
                true,
              )}
          </Fragment>
        )
      })}
      <div className="h-12" />
    </div>
  )
}
