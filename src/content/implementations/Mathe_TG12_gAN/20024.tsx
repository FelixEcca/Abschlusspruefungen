import type { Exercise } from '@/data/types'
import { pp } from '@/helper/pretty-print'
import { useId } from 'react'
import { BlockMath } from 'react-katex'

type Point = { x: number; y: number }
type Marker = Point & { label: string }

function Ka2Graph({
  xMin,
  xMax,
  yLimit,
  label,
  f,
  tangent,
  markers = [],
  triangle,
}: {
  xMin: number
  xMax: number
  yLimit: number
  label: string
  f?: (x: number) => number
  tangent?: (x: number) => number
  markers?: Marker[]
  triangle?: [Point, Point]
}) {
  const clip = useId()
  const left = 35
  const right = 349
  const top = 21
  const bottom = 225
  const px = (x: number) => left + ((x - xMin) / (xMax - xMin)) * (right - left)
  const py = (y: number) => top + ((yLimit - y) / (2 * yLimit)) * (bottom - top)
  const path = (fn: (x: number) => number) =>
    Array.from({ length: 241 }, (_, index) => {
      const x = xMin + ((xMax - xMin) * index) / 240
      return `${index === 0 ? 'M' : 'L'}${px(x).toFixed(2)} ${py(fn(x)).toFixed(2)}`
    }).join(' ')
  const xTicks = Array.from({ length: xMax - xMin + 1 }, (_, i) => xMin + i)
  const yTicks = Array.from({ length: 2 * yLimit + 1 }, (_, i) => i - yLimit)

  return (
    <svg
      viewBox="0 0 375 246"
      className="my-3 block h-auto w-full max-w-lg"
      role="img"
      aria-label={label}
    >
      <defs>
        <clipPath id={clip}>
          <rect x={left} y={top} width={right - left} height={bottom - top} />
        </clipPath>
      </defs>
      <rect
        x={left}
        y={top}
        width={right - left}
        height={bottom - top}
        fill="white"
      />
      <g stroke="#cbd5e1" strokeWidth="0.8">
        {xTicks.map(x => (
          <path key={x} d={`M${px(x)} ${top}V${bottom}`} />
        ))}
        {yTicks.map(y => (
          <path key={y} d={`M${left} ${py(y)}H${right}`} />
        ))}
      </g>
      <path
        d={`M${left} ${py(0)}H360m-6 -4l6 4-6 4 M${px(0)} ${bottom}V10m-4 6l4 -6 4 6`}
        fill="none"
        stroke="#172033"
        strokeWidth="1.3"
      />
      <g clipPath={`url(#${clip})`} fill="none" strokeWidth="2.4">
        {f && <path d={path(f)} stroke="#1d4ed8" />}
        {tangent && (
          <path
            d={`M${px(xMin)} ${py(tangent(xMin))}L${px(xMax)} ${py(tangent(xMax))}`}
            stroke="#047857"
            strokeDasharray="7 3"
          />
        )}
        {triangle && (
          <path
            d={`M${px(triangle[0].x)} ${py(triangle[0].y)}H${px(triangle[1].x)}V${py(triangle[1].y)}`}
            stroke="#a23d12"
          />
        )}
      </g>
      <g
        fill="#172033"
        fontSize="12"
        paintOrder="stroke"
        stroke="white"
        strokeWidth="2.5"
      >
        {xTicks
          .filter(x => x !== 0)
          .map(x => (
            <text key={x} x={px(x)} y={py(0) + 15} textAnchor="middle">
              {pp(x)}
            </text>
          ))}
        {yTicks
          .filter(y => y !== 0)
          .map(y => (
            <text key={y} x={px(0) - 6} y={py(y) + 4} textAnchor="end">
              {pp(y)}
            </text>
          ))}
        <text x={px(0) - 6} y={py(0) + 15} textAnchor="end">
          0
        </text>
        <text x="365" y={py(0) + 4}>
          x
        </text>
        <text x={px(0) + 8} y="14">
          y
        </text>
      </g>
      {markers.map(({ x, y, label: name }) => (
        <g key={name} fill="#172033">
          <circle cx={px(x)} cy={py(y)} r="3.5" />
          <text
            x={px(x) + 7}
            y={py(y) - 6}
            fontSize="13"
            paintOrder="stroke"
            stroke="white"
            strokeWidth="2.5"
          >
            {name}
          </text>
        </g>
      ))}
    </svg>
  )
}

interface DATA {
  x0: number
  y0: number
  deltaX: number
  deltaY: number
  woelbung: number
  grad: 2 | 3
}

function Diagram({
  data,
  withTriangle = false,
}: {
  data: DATA
  withTriangle?: boolean
}) {
  const { x0, y0, deltaX, deltaY, woelbung, grad } = data
  const p = { x: x0, y: y0, label: 'P' }
  const q = { x: x0 + deltaX, y: y0 + deltaY, label: 'Q' }
  const tangent = (x: number) => y0 + (deltaY / deltaX) * (x - x0)
  return (
    <Ka2Graph
      xMin={-5}
      xMax={5}
      yLimit={6}
      label={
        withTriangle
          ? 'Tangente an f mit Steigungsdreieck von P nach Q'
          : 'Graph von f und gestrichelte Tangente im Punkt P'
      }
      f={x => tangent(x) + (woelbung * (x - x0) ** grad) / (grad === 2 ? 2 : 6)}
      tangent={tangent}
      markers={withTriangle ? [p, q] : [p]}
      triangle={withTriangle ? [p, q] : undefined}
    />
  )
}

export const exercise20024: Exercise<DATA> = {
  title: 'Tangentensteigung mit einem Steigungsdreieck messen',
  useCalculator: false,
  duration: 4,
  test: { answer: 'value', input: 'scribble' },
  generator: rng => ({
    x0: rng.randomIntBetween(-1, 1),
    y0: rng.randomIntBetween(-1, 1),
    deltaX: rng.randomItemFromArray([1, 2, 3]),
    deltaY: rng.randomItemFromArray([-4, -3, -2, -1, 1, 2, 3, 4]),
    woelbung: rng.randomItemFromArray([-1, 1]),
    grad: rng.randomItemFromArray<DATA['grad']>([2, 3]),
  }),
  task: ({ data }) => (
    <>
      <p>
        Die gestrichelte Gerade ist die Tangente im Punkt P. Bestimmen Sie die
        Steigung des Graphen bei P mithilfe eines Steigungsdreiecks. Lesen Sie
        dazu zwei Gitterpunkte auf der Tangente ab.
      </p>
      <Diagram data={data} />
    </>
  ),
  solution: ({ data }) => {
    const { deltaX, deltaY } = data
    const exact =
      deltaX < 3 || deltaY % deltaX === 0
        ? `=${pp(deltaY / deltaX).replace(',', '{,}')}`
        : ''
    return (
      <>
        <p>
          Gehen Sie von P aus{' '}
          {deltaX === 1 ? 'eine Einheit' : `${deltaX} Einheiten`} nach rechts.
          Bis zur Tangente geht es dann {Math.abs(deltaY)}{' '}
          {Math.abs(deltaY) === 1 ? 'Einheit' : 'Einheiten'} nach{' '}
          {deltaY > 0 ? 'oben' : 'unten'}.
        </p>
        <Diagram data={data} withTriangle />
        <BlockMath
          math={String.raw`m_{\mathrm T}=\frac{\Delta y}{\Delta x}=\frac{${deltaY}}{${deltaX}}${exact}`}
        />
      </>
    )
  },
}
