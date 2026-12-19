import {
  faArrowLeft,
  faMedal,
  faQuestionCircle,
  faWandMagicSparkles,
} from '@fortawesome/free-solid-svg-icons'
import type { CSSProperties, ReactNode, Ref } from 'react'
import { proseWrapper } from '@/helper/prose-wrapper'
import { FaIcon } from '../ui/FaIcon'
import { exerciseRepeatClass, exerciseTitleClass } from './presentation'

export function ExerciseHeading({
  children,
  onBack,
  boxClass = exerciseTitleClass,
  actions,
}: {
  children: ReactNode
  onBack?: () => void
  boxClass?: string
  actions?: ReactNode
}) {
  // Nur der Pfeil navigiert zurück; der Titel ist reiner Text. So liegen
  // Zurück und weitere Aktionen (z. B. QR-Code) nicht in derselben Tippfläche.
  const arrowClass =
    'flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-black/5'
  return (
    <div className={boxClass}>
      <div className="-mx-2 flex items-center gap-2">
        {onBack ? (
          <button
            type="button"
            onClick={onBack}
            className={`${arrowClass} transition hover:bg-black/10 active:scale-95 motion-reduce:transform-none`}
            data-tutorial="exercise-back"
            aria-label="Zurück zur Übersicht"
            title="Zurück zur Übersicht"
          >
            <FaIcon icon={faArrowLeft} />
          </button>
        ) : (
          <div className={arrowClass} aria-hidden>
            <FaIcon icon={faArrowLeft} />
          </div>
        )}
        <span className="min-w-0 flex-1 truncate text-left">{children}</span>
        {actions && (
          <div className="flex shrink-0 items-center border-l border-black/10 pl-1">
            {actions}
          </div>
        )}
      </div>
    </div>
  )
}

export function ExerciseVariantControls({
  onRepeat,
  onOriginal,
  originalDisabled,
  isOriginal,
  children,
}: {
  onRepeat: () => void
  onOriginal?: () => void
  originalDisabled?: boolean
  isOriginal?: boolean
  children?: ReactNode
}) {
  return (
    <div className="mx-3 mt-1.5 flex gap-2 text-sm">
      {onOriginal && (
        <button
          type="button"
          className={exerciseRepeatClass}
          onClick={onOriginal}
          disabled={originalDisabled}
          aria-pressed={isOriginal}
        >
          <FaIcon
            icon={faMedal}
            className="shrink-0 transition-transform duration-150 group-active:scale-125 motion-reduce:transform-none"
          />
          <span className="truncate">Original</span>
        </button>
      )}
      <button
        type="button"
        className={exerciseRepeatClass}
        onClick={onRepeat}
        data-tutorial="exercise-repeat"
      >
        <FaIcon
          icon={faWandMagicSparkles}
          className="shrink-0 transition-transform duration-150 group-active:rotate-12 group-active:scale-110 motion-reduce:transform-none"
        />
        <span className="truncate">Nochmal</span>
      </button>
      {children}
    </div>
  )
}

export function exerciseToolClass(active: boolean) {
  return `flex min-w-0 items-center justify-center gap-1.5 rounded-lg px-2 py-2.5 text-sm font-medium transition ${
    active
      ? 'bg-white text-blue-800 shadow-sm'
      : 'text-slate-600 hover:bg-white/70 hover:text-slate-900'
  }`
}

// Hilfe und Lösung neben dem Prüfen-Knopf in der Fußleiste.
export function footerSideClass(active: boolean) {
  return `flex min-w-0 flex-1 items-center justify-center gap-1.5 rounded-xl px-2 py-2 text-sm font-medium transition ${
    active
      ? 'bg-blue-50 text-blue-800 ring-1 ring-inset ring-blue-200'
      : 'bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900'
  }`
}

export function ExerciseFooterFrame({ children }: { children: ReactNode }) {
  return (
    <div className="relative bg-white">
      <div className="rounded-footer-shadow absolute -top-3 left-0 right-0 h-3 rounded-tl-full rounded-tr-full bg-white" />
      {children}
    </div>
  )
}

export function ExerciseToolBar({
  children,
  onlySolution = false,
}: {
  children: ReactNode
  onlySolution?: boolean
}) {
  return (
    <div className="px-3 pb-2 pt-2">
      <nav
        className={`grid ${onlySolution ? 'grid-cols-1' : 'grid-cols-3'} gap-1 rounded-xl bg-slate-100 p-1`}
        aria-label="Aufgabenwerkzeuge"
      >
        {children}
      </nav>
    </div>
  )
}

export function ExerciseSolutionToggle({
  open,
  onClick,
  className,
  labelClassName = 'truncate',
}: {
  open: boolean
  onClick: () => void
  className?: string
  labelClassName?: string
}) {
  return (
    <button
      type="button"
      className={className ?? exerciseToolClass(open)}
      aria-pressed={open}
      aria-label="Lösung"
      data-tutorial="tool-solution"
      onClick={onClick}
    >
      <FaIcon icon={faQuestionCircle} className="shrink-0" />
      <span className={labelClassName}>Lösung</span>
    </button>
  )
}

export function ExerciseSolutionPanel({
  solution,
  height,
  scrollRef,
  children,
}: {
  solution: JSX.Element
  height: string
  scrollRef?: Ref<HTMLDivElement>
  children?: ReactNode
}) {
  return (
    <div
      data-tutorial="solution-content"
      aria-label="Lösung"
      role="region"
      className="flex h-[var(--mobile-overlay-height)] max-h-[calc(100dvh-7rem)] flex-col overflow-hidden min-[1250px]:h-auto min-[1250px]:max-h-none"
      style={{ '--mobile-overlay-height': height } as CSSProperties}
    >
      <div
        className="mx-3 mb-6 mt-3 min-h-0 flex-1 overflow-y-auto min-[1250px]:max-h-[50vh]"
        ref={scrollRef}
      >
        <div className="mx-auto max-w-[328px]">
          {proseWrapper(solution)}
          {children}
        </div>
      </div>
    </div>
  )
}
