import { Exercise } from '@/data/types'
import { pp } from '@/helper/pretty-print'
import { useId } from 'react'
import { InlineMath } from 'react-katex'

interface DATA {
  kind: number
  sign: number
  h: number
  k: number
  side: number
}

function value(d: DATA, x: number) {
  const u = x - d.h
  return (
    d.k +
    d.sign *
      [0.65 * u * u, 0.35 * u * u * u, 1.5 * Math.sin(u), Math.exp(u)][d.kind]
  )
}

function slope(d: DATA) {
  const u = d.side
  return (
    d.sign * [1.3 * u, 1.05 * u * u, 1.5 * Math.cos(u), Math.exp(u)][d.kind]
  )
}

function valid(d: DATA) {
  return (
    [0, 1, 2, 3].includes(d.kind) &&
    [d.sign, d.side].every(v => [-1, 1].includes(v)) &&
    [d.h, d.k].every(v => Number.isInteger(v) && Math.abs(v) <= 1) &&
    Math.abs(slope(d)) > 0.3 &&
    Math.abs(value(d, d.h + d.side)) < 4
  )
}

function Graph({ data }: { data: DATA }) {
  const clip = useId()
  const sx = (x: number) => 42 + (x + 4) * 44
  const sy = (y: number) => 265 - (y + 5) * 24
  const curve = Array.from({ length: 321 }, (_, i) => {
    const x = -4 + i / 40
    return `${i ? 'L' : 'M'}${sx(x)},${sy(value(data, x))}`
  }).join(' ')
  const x = data.h + data.side
  const y = value(data, x)
  return (
    <svg
      viewBox="0 0 430 300"
      className="my-4 w-full max-w-xl"
      role="img"
      aria-label="Funktionsgraph mit markiertem Punkt P"
    >
      <defs>
        <clipPath id={clip}>
          <rect x="42" y="25" width="352" height="240" />
        </clipPath>
      </defs>
      <rect
        x="42"
        y="25"
        width="352"
        height="240"
        fill="white"
        stroke="#cbd5e1"
      />
      {Array.from({ length: 9 }, (_, i) => i - 4).map(t => (
        <g key={t}>
          <line x1={sx(t)} x2={sx(t)} y1="25" y2="265" stroke="#e2e8f0" />
          {t !== 0 && (
            <text x={sx(t)} y={sy(0) + 17} textAnchor="middle" fontSize="13">
              {pp(t)}
            </text>
          )}
        </g>
      ))}
      {Array.from({ length: 11 }, (_, i) => i - 5).map(t => (
        <g key={t}>
          <line x1="42" x2="394" y1={sy(t)} y2={sy(t)} stroke="#e2e8f0" />
          {t !== 0 && (
            <text x={sx(0) - 8} y={sy(t) + 4} textAnchor="end" fontSize="13">
              {pp(t)}
            </text>
          )}
        </g>
      ))}
      <path
        d={`M42,${sy(0)}H406l-7,-4m7,4l-7,4M${sx(0)},265V13l-4,7m4,-7l4,7`}
        fill="none"
        stroke="#1f2937"
      />
      <text x="412" y={sy(0) + 5} fontSize="13">
        x
      </text>
      <text x={sx(0) + 8} y="17" fontSize="13">
        y
      </text>
      <g clipPath={`url(#${clip})`}>
        <path d={curve} fill="none" stroke="#2563eb" strokeWidth="2.5" />
      </g>
      <circle cx={sx(x)} cy={sy(y)} r="5" fill="#b91c1c" />
      <text x={sx(x) + 9} y={sy(y) - 9} fill="#991b1b" fontSize="14">
        P
      </text>
    </svg>
  )
}

export const exercise20012: Exercise<DATA> = {
  title: 'Steigung am Graphen erkennen',
  useCalculator: false,
  duration: 2,
  test: { answer: 'value', input: 'scribble' },
  originalData: { kind: 0, sign: 1, h: 0, k: 0, side: -1 },
  generator: rng => ({
    kind: rng.randomIntBetween(0, 3),
    sign: rng.randomItemFromArray([-1, 1]),
    h: rng.randomIntBetween(-1, 1),
    k: rng.randomIntBetween(-1, 1),
    side: rng.randomItemFromArray([-1, 1]),
  }),
  constraint: ({ data }) => valid(data),
  task: ({ data }) => (
    <>
      <p>
        Betrachten Sie den Graphen in der Umgebung des markierten Punktes P.
        Steigt oder fällt er dort? Ist die Steigung positiv oder negativ?
      </p>
      <Graph data={data} />
    </>
  ),
  solution: ({ data }) => (
    <>
      <p>
        Verfolgen Sie den Graphen bei P von links nach rechts. Dabei werden die
        Funktionswerte {slope(data) > 0 ? 'größer' : 'kleiner'}.
      </p>
      <p>
        <strong>Der Graph {slope(data) > 0 ? 'steigt' : 'fällt'} bei P.</strong>
      </p>
      <p>
        Die Tangente hat dort eine {slope(data) > 0 ? 'positive' : 'negative'}{' '}
        Steigung: <InlineMath math={`f'(x_P)${slope(data) > 0 ? '>' : '<'}0`} />
        .
      </p>
    </>
  ),
}
