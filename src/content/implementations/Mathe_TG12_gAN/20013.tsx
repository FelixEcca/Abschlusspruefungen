import { Exercise } from '@/data/types'
import { pp } from '@/helper/pretty-print'
import { useId } from 'react'
import { InlineMath } from 'react-katex'

interface DATA {
  order: number[]
  h: number
  k: number
  orientation: number
  tilt: number
}

function f(d: DATA, kind: number, x: number) {
  const u = x - d.h
  return (
    d.k +
    (kind === 0
      ? -0.65 * u * u
      : kind === 1
        ? 0.65 * u * u
        : d.orientation * (0.35 * u * u * u + d.tilt * u))
  )
}

function Graph({ data, kind }: { data: DATA; kind: number }) {
  const id = useId()
  const sx = (x: number) => 38 + (x + 4) * 42
  const sy = (y: number) => 255 - (y + 5) * 23
  const path = Array.from({ length: 321 }, (_, i) => {
    const x = -4 + i / 40
    return `${i ? 'L' : 'M'}${sx(x)},${sy(f(data, kind, x))}`
  }).join(' ')
  return (
    <svg
      viewBox="0 0 410 285"
      className="my-3 w-full max-w-lg"
      role="img"
      aria-label="Graph zur Bestimmung der Art des markierten Punktes P"
    >
      <defs>
        <clipPath id={id}>
          <rect x="38" y="25" width="336" height="230" />
        </clipPath>
      </defs>
      <rect
        x="38"
        y="25"
        width="336"
        height="230"
        fill="white"
        stroke="#cbd5e1"
      />
      {[-3, -2, -1, 1, 2, 3].map(t => (
        <g key={t}>
          <line x1={sx(t)} x2={sx(t)} y1="25" y2="255" stroke="#e2e8f0" />
          <text x={sx(t)} y={sy(0) + 16} textAnchor="middle" fontSize="13">
            {pp(t)}
          </text>
        </g>
      ))}
      {[-4, -2, 2, 4].map(t => (
        <g key={t}>
          <line x1="38" x2="374" y1={sy(t)} y2={sy(t)} stroke="#e2e8f0" />
          <text x={sx(0) - 7} y={sy(t) + 4} textAnchor="end" fontSize="13">
            {pp(t)}
          </text>
        </g>
      ))}
      <path
        d={`M38,${sy(0)}H385l-7,-4m7,4l-7,4M${sx(0)},255V13l-4,7m4,-7l4,7`}
        fill="none"
        stroke="#222"
      />
      <text x="391" y={sy(0) + 5} fontSize="13">
        x
      </text>
      <text x={sx(0) + 8} y="18" fontSize="13">
        y
      </text>
      <g clipPath={`url(#${id})`}>
        <path d={path} fill="none" stroke="#2563eb" strokeWidth="2.5" />
      </g>
      <circle cx={sx(data.h)} cy={sy(data.k)} r="5" fill="#b91c1c" />
      <text
        x={sx(data.h) + 10}
        y={sy(data.k) - 10}
        fontSize="14"
        fill="#991b1b"
      >
        P
      </text>
    </svg>
  )
}

export const exercise20013: Exercise<DATA> = {
  title: 'Hoch-, Tief- und Wendepunkte erkennen',
  useCalculator: false,
  duration: 5,
  test: { answer: 'value', input: 'scribble' },
  originalData: { order: [0, 1, 2], h: 0, k: 1, orientation: 1, tilt: 0.6 },
  generator: rng => ({
    order: rng.shuffleArray([0, 1, 2]),
    h: rng.randomIntBetween(-1, 1),
    k: rng.randomIntBetween(-1, 1),
    orientation: rng.randomItemFromArray([-1, 1]),
    tilt: rng.randomItemFromArray([0, 0.6]),
  }),
  constraint: ({ data: d }) =>
    d.order.length === 3 &&
    new Set(d.order).size === 3 &&
    d.order.every(v => [0, 1, 2].includes(v)) &&
    [d.h, d.k].every(v => Number.isInteger(v) && Math.abs(v) <= 1) &&
    [-1, 1].includes(d.orientation) &&
    [0, 0.6].includes(d.tilt),
  intro: () => null,
  tasks: [0, 1, 2].map(index => ({
    task: ({ data }) => (
      <>
        <p>
          Ist P ein Hochpunkt, Tiefpunkt oder Wendepunkt? Begründen Sie anhand
          des Graphen. Ist die Tangente bei P waagerecht?
        </p>
        <Graph data={data} kind={data.order[index]} />
      </>
    ),
    solution: ({ data }) => {
      const kind = data.order[index]
      return (
        <>
          <p>
            <strong>
              P ist ein {['Hochpunkt', 'Tiefpunkt', 'Wendepunkt'][kind]}.
            </strong>
          </p>
          <p>
            {kind === 0
              ? 'Links von P steigt der Graph, rechts von P fällt er. Die Funktionswerte in der unmittelbaren Umgebung sind kleiner als bei P.'
              : kind === 1
                ? 'Links von P fällt der Graph, rechts von P steigt er. Die Funktionswerte in der unmittelbaren Umgebung sind größer als bei P.'
                : 'Bei P wechselt die Krümmungsrichtung. Der Graph hat dort keinen Hoch- oder Tiefpunkt.'}
          </p>
          <p>
            {kind !== 2 || data.tilt === 0
              ? 'Die Tangente bei P ist waagerecht, also '
              : `Die Tangente bei P ist ${data.orientation > 0 ? 'steigend' : 'fallend'}, also `}
            <InlineMath
              math={`f'(x_P)${kind !== 2 || data.tilt === 0 ? '=0' : data.orientation > 0 ? '>0' : '<0'}`}
            />
            .
          </p>
          {kind === 2 && (
            <p>Ein Wendepunkt muss keine waagerechte Tangente besitzen.</p>
          )}
        </>
      )
    },
  })),
}
