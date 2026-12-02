import { useId } from 'react'
import ReactMarkdown from 'react-markdown'
import rehypeKatex from 'rehype-katex'
import remarkGfm from 'remark-gfm'
import remarkMath from 'remark-math'
import type { Exercise } from '@/data/types'
import { normalizeMathForMarkdown } from '@/helper/markdown-math'
import type {
  StudioContent,
  StudioDiagram,
  StudioDraft,
  StudioVariant,
} from './draft'

export function buildStudioExercise(
  draft: StudioDraft,
  options: { source: string; useCalculator: boolean },
): Exercise<StudioVariant> {
  const common = {
    ...options,
    title: draft.title,
    duration: draft.duration,
    ...(draft.original ? { originalData: draft.original } : {}),
    generator: (rng: Parameters<Exercise<StudioVariant>['generator']>[0]) =>
      rng.randomItemFromArray(draft.variants),
  }
  if (draft.partPoints.length === 1) {
    return {
      ...common,
      points: draft.partPoints[0] ?? undefined,
      task: ({ data }) => (
        <>
          <StudioMaterial content={data.intro} />
          <StudioMaterial content={data.parts[0].question} />
        </>
      ),
      solution: ({ data }) => (
        <StudioMaterial content={data.parts[0].solution} />
      ),
    }
  }
  return {
    ...common,
    intro: ({ data }) =>
      data.intro.markdown || data.intro.diagram ? (
        <StudioMaterial content={data.intro} />
      ) : null,
    tasks: draft.partPoints.map((points, index) => ({
      points: points ?? undefined,
      task: ({ data }) => (
        <StudioMaterial content={data.parts[index].question} />
      ),
      solution: ({ data }) => (
        <StudioMaterial content={data.parts[index].solution} />
      ),
    })),
  }
}

function StudioMaterial({ content }: { content: StudioContent }) {
  return (
    <>
      {!!content.markdown && (
        <div className="max-w-full overflow-x-auto break-words">
          <ReactMarkdown
            remarkPlugins={[remarkGfm, remarkMath]}
            rehypePlugins={[[rehypeKatex, { trust: false }]]}
            skipHtml
            disallowedElements={['a', 'img', 'input']}
            unwrapDisallowed
          >
            {normalizeMathForMarkdown(content.markdown)}
          </ReactMarkdown>
        </div>
      )}
      {content.diagram && <Diagram diagram={content.diagram} />}
    </>
  )
}

const tickNumber = new Intl.NumberFormat('de-DE', { maximumFractionDigits: 6 })
const colors = ['#1555b5', '#007a61', '#af4814', '#773b9e']

function Diagram({ diagram }: { diagram: StudioDiagram }) {
  const id = useId()
  const { xMin, xMax, yMin, yMax, xStep, yStep } = diagram
  const left = 62
  const right = 320
  const top = 27
  const bottom = 181
  const px = (value: number) =>
    left + ((value - xMin) / (xMax - xMin)) * (right - left)
  const py = (value: number) =>
    bottom - ((value - yMin) / (yMax - yMin)) * (bottom - top)
  const ticks = (min: number, max: number, step: number) =>
    Array.from(
      { length: Math.floor((max - min) / step + 1e-8) + 1 },
      (_, index) => min + index * step,
    )
  const tickLabel = (value: number) =>
    tickNumber.format(Math.abs(value) < 1e-9 ? 0 : value)

  return (
    <figure className="my-4">
      <svg
        className="block h-auto w-full max-w-full"
        viewBox="0 0 340 226"
        role="img"
        aria-labelledby={id}
      >
        <title id={id}>{diagram.caption}</title>
        <text x={left} y="14" fontSize="11" fill="#334155">
          {diagram.yLabel}
        </text>
        {ticks(yMin, yMax, yStep).map(y => (
          <g key={y}>
            <path d={`M${left} ${py(y)}H${right}`} stroke="#d8e2ee" />
            <text
              x={left - 7}
              y={py(y) + 3}
              textAnchor="end"
              fontSize="10"
              fill="#475569"
            >
              {tickLabel(y)}
            </text>
          </g>
        ))}
        {ticks(xMin, xMax, xStep).map(x => (
          <g key={x}>
            <path d={`M${px(x)} ${top}V${bottom}`} stroke="#d8e2ee" />
            <text
              x={px(x)}
              y={bottom + 15}
              textAnchor="middle"
              fontSize="10"
              fill="#475569"
            >
              {tickLabel(x)}
            </text>
          </g>
        ))}
        <path
          d={`M${left} ${top}V${bottom}H${right}`}
          fill="none"
          stroke="#334155"
        />
        {xMin < 0 && xMax > 0 && (
          <path d={`M${px(0)} ${top}V${bottom}`} stroke="#64748b" />
        )}
        {yMin < 0 && yMax > 0 && (
          <path d={`M${left} ${py(0)}H${right}`} stroke="#64748b" />
        )}
        <text x={right} y="220" textAnchor="end" fontSize="11" fill="#334155">
          {diagram.xLabel}
        </text>
        {diagram.series.map(({ kind, points }, index) => (
          <g key={index} fill={colors[index]} stroke={colors[index]}>
            {kind === 'line' ? (
              <polyline
                points={points.map(({ x, y }) => `${px(x)},${py(y)}`).join(' ')}
                strokeWidth="2"
                strokeDasharray={['none', '6 3', '2 3', '9 3 2 3'][index]}
                fill="none"
              />
            ) : (
              points.map(({ x, y }, pointIndex) =>
                kind === 'scatter' ? (
                  <circle key={pointIndex} cx={px(x)} cy={py(y)} r="3" />
                ) : (
                  <rect
                    key={pointIndex}
                    x={Math.max(left, Math.min(right - 10, px(x) - 5))}
                    y={Math.min(py(0), py(y))}
                    width="10"
                    height={Math.abs(py(0) - py(y))}
                  />
                ),
              )
            )}
          </g>
        ))}
      </svg>
      <figcaption className="mt-1 text-xs text-slate-600">
        {diagram.caption}
        {diagram.series.some(series => series.label) && (
          <ul className="m-0 list-none p-0">
            {diagram.series.map(({ label }, index) => (
              <li key={index} className="m-0 inline-block pr-3">
                <span
                  aria-hidden="true"
                  className="mr-1 inline-block h-2 w-2"
                  style={{ backgroundColor: colors[index] }}
                />
                {label}
              </li>
            ))}
          </ul>
        )}
      </figcaption>
    </figure>
  )
}
