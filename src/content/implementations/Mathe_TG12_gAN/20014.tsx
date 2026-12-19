import { Exercise } from '@/data/types'
import { pp } from '@/helper/pretty-print'
import { useId } from 'react'
import { InlineMath } from 'react-katex'

interface DATA {
  kind: number
  a: number
  b: number
  c: number
  order: number[]
}

function f(d: DATA, x: number) {
  return [
    (d.a * x * x) / 2 + d.b * x + d.c,
    (d.a * x * x * x) / 6 + (d.b * x * x) / 2 + d.c,
    d.a * Math.sin(x) + d.c,
    d.a * Math.exp(x) + d.c,
  ][d.kind]
}
function df(d: DATA, x: number) {
  return [
    d.a * x + d.b,
    (d.a * x * x) / 2 + d.b * x,
    d.a * Math.cos(x),
    d.a * Math.exp(x),
  ][d.kind]
}
function curve(d: DATA, option: number, x: number) {
  return option === -1
    ? f(d, x)
    : option === 0
      ? df(d, x)
      : option === 1
        ? -df(d, x)
        : df(d, x) + 2
}
function Graph({
  data,
  option,
  label,
}: {
  data: DATA
  option: number
  label: string
}) {
  const id = useId()
  const sx = (x: number) => 33 + (x + 3) * 42
  const sy = (y: number) => 210 - (y + 4) * 23
  const path = Array.from({ length: 241 }, (_, i) => {
    const x = -3 + i / 40
    return `${i ? 'L' : 'M'}${sx(x)},${sy(curve(data, option, x))}`
  }).join(' ')
  return (
    <svg viewBox="0 0 320 240" className="w-full" role="img" aria-label={label}>
      <defs>
        <clipPath id={id}>
          <rect x="33" y="26" width="252" height="184" />
        </clipPath>
      </defs>
      <rect
        x="33"
        y="26"
        width="252"
        height="184"
        fill="white"
        stroke="#cbd5e1"
      />
      {[-2, -1, 1, 2].map(t => (
        <g key={t}>
          <line x1={sx(t)} x2={sx(t)} y1="26" y2="210" stroke="#e2e8f0" />
          <text x={sx(t)} y={sy(0) + 17} textAnchor="middle" fontSize="12">
            {pp(t)}
          </text>
        </g>
      ))}
      {[-3, -2, -1, 1, 2, 3].map(t => (
        <g key={t}>
          <line x1="33" x2="285" y1={sy(t)} y2={sy(t)} stroke="#e2e8f0" />
          <text x={sx(0) - 6} y={sy(t) + 4} textAnchor="end" fontSize="12">
            {pp(t)}
          </text>
        </g>
      ))}
      <path
        d={`M33,${sy(0)}H296l-6,-3m6,3l-6,3M${sx(0)},210V14l-3,6m3,-6l3,6`}
        fill="none"
        stroke="#222"
      />
      <text x="302" y={sy(0) + 4} fontSize="12">
        x
      </text>
      <text x={sx(0) + 7} y="18" fontSize="12">
        y
      </text>
      <g clipPath={`url(#${id})`}>
        <path d={path} fill="none" stroke="#2563eb" strokeWidth="2.3" />
      </g>
    </svg>
  )
}
function valid(d: DATA) {
  return (
    [0, 1, 2, 3].includes(d.kind) &&
    [-2, -1, 1, 2].includes(d.a) &&
    [-1, 0, 1].includes(d.b) &&
    [-1, 1].includes(d.c) &&
    d.order.length === 3 &&
    new Set(d.order).size === 3 &&
    d.order.every(v => [0, 1, 2].includes(v)) &&
    [-1.4, -0.4, 0.4, 1.4].every(x => {
      const numeric = (f(d, x + 1e-5) - f(d, x - 1e-5)) / 2e-5
      return Math.abs(numeric - df(d, x)) < 1e-6
    })
  )
}

export const exercise20014: Exercise<DATA> = {
  title: 'Graph und Ableitungsgraph zuordnen',
  useCalculator: false,
  duration: 5,
  test: { answer: 'value', input: 'scribble' },
  originalData: { kind: 0, a: 1, b: -1, c: 1, order: [1, 2, 0] },
  generator: rng => ({
    kind: rng.randomIntBetween(0, 3),
    a: rng.randomItemFromArray([-2, -1, 1, 2]),
    b: rng.randomIntBetween(-1, 1),
    c: rng.randomItemFromArray([-1, 1]),
    order: rng.shuffleArray([0, 1, 2]),
  }),
  constraint: ({ data }) => valid(data),
  task: ({ data }) => (
    <>
      <p>
        Gegeben ist der Graph von <InlineMath math="f" />.
      </p>
      <div className="max-w-md">
        <Graph data={data} option={-1} label="Graph der Funktion f" />
      </div>
      <p>
        Welcher der drei folgenden Graphen A, B oder C gehört zu{' '}
        <InlineMath math="f'" />? Begründen Sie mit dem Steigungsverhalten von{' '}
        <InlineMath math="f" />.
      </p>
      <div
        className="grid gap-4"
        style={{
          gridTemplateColumns:
            'repeat(auto-fit, minmax(min(100%, 240px), 1fr))',
        }}
      >
        {data.order.map((option, i) => (
          <figure key={option}>
            <figcaption>
              <strong>{['A', 'B', 'C'][i]}</strong>
            </figcaption>
            <Graph
              data={data}
              option={option}
              label={`Ableitungsgraph als Vorschlag ${['A', 'B', 'C'][i]}`}
            />
          </figure>
        ))}
      </div>
    </>
  ),
  solution: ({ data }) => (
    <>
      <p>
        Wo <InlineMath math="f" /> steigt, liegt <InlineMath math="f'" /> über
        der x-Achse. Wo <InlineMath math="f" /> fällt, liegt{' '}
        <InlineMath math="f'" /> darunter. Waagerechte Tangenten entsprechen
        Nullstellen von <InlineMath math="f'" />.
      </p>
      <p>
        {data.kind === 0
          ? 'Der gegebene Parabelgraph hat einen geradlinigen Ableitungsgraphen. An seiner Extremstelle schneidet dieser die x-Achse.'
          : data.kind === 1
            ? 'Der gegebene kubische Graph hat einen parabelförmigen Ableitungsgraphen. Stellen mit waagerechter Tangente entsprechen dessen Nullstellen; dabei muss nicht immer ein Extrempunkt vorliegen.'
            : data.kind === 2
              ? 'Der gegebene Sinusgraph hat einen kosinusförmigen Ableitungsgraphen. Bei den Hoch- und Tiefpunkten liegt dessen Wert bei null.'
              : `Die Steigungen haben überall ${data.a > 0 ? 'positives' : 'negatives'} Vorzeichen. Ihr Betrag wächst von links nach rechts. Die vertikale Verschiebung des Graphen beeinflusst seine Steigungen nicht.`}
      </p>
      <p>
        Der gespiegelte Vorschlag hat die falschen Vorzeichen. Der nach oben
        verschobene Vorschlag hat falsche Steigungswerte.
      </p>
      <p>
        <strong>
          Richtig ist Graph {['A', 'B', 'C'][data.order.indexOf(0)]}.
        </strong>
      </p>
    </>
  ),
}
