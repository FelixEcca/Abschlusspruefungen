import type { Exercise } from '@/data/types'
import { pp } from '@/helper/pretty-print'
import { useId } from 'react'
import { InlineMath } from 'react-katex'

function Ka2Graph({
  xMin,
  xMax,
  yLimit,
  label,
  f,
}: {
  xMin: number
  xMax: number
  yLimit: number
  label: string
  f: (x: number) => number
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
        <path d={path(f)} stroke="#1d4ed8" />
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
    </svg>
  )
}

interface DATA {
  form: 'sinus' | 'parabel' | 'kubisch'
  mitte: number
  abstand: number
  amplitude: number
  vorzeichen: number
}

function grenzen({ mitte, abstand }: DATA) {
  return {
    xMin: mitte - 2 * abstand,
    links: mitte - abstand,
    rechts: mitte + abstand,
    xMax: mitte + 2 * abstand,
  }
}

function funktionswert(data: DATA, x: number) {
  const u = (x - data.mitte) / data.abstand
  const faktor = data.vorzeichen * data.amplitude
  if (data.form === 'parabel') return (faktor * (u ** 2 - 1)) / 2
  if (data.form === 'kubisch') return faktor * (u / 2) ** 3
  return faktor * Math.sin((Math.PI * u) / 2)
}

function intervalle(data: DATA) {
  const { xMin, xMax, links, rechts } = grenzen(data)
  let steigend: string
  let fallend: string
  if (data.form === 'parabel') {
    steigend = `[${data.mitte};${xMax}]`
    fallend = `[${xMin};${data.mitte}]`
  } else if (data.form === 'kubisch') {
    steigend = `[${xMin};${xMax}]`
    fallend = '\\text{kein Intervall}'
  } else {
    steigend = `[${links};${rechts}]`
    fallend = `[${xMin};${links}]\\text{ und }[${rechts};${xMax}]`
  }
  return data.vorzeichen > 0
    ? { steigend, fallend }
    : { steigend: fallend, fallend: steigend }
}

export const exercise20023: Exercise<DATA> = {
  title: 'Steigen, Fallen und besondere Punkte am Graphen ablesen',
  useCalculator: false,
  duration: 7,
  test: { answer: 'value', input: 'scribble' },
  generator: rng => ({
    form: rng.randomItemFromArray<DATA['form']>([
      'sinus',
      'parabel',
      'kubisch',
    ]),
    mitte: rng.randomIntBetween(-2, 2),
    abstand: rng.randomIntBetween(1, 2),
    amplitude: rng.randomItemFromArray([2, 4]),
    vorzeichen: rng.randomItemFromArray([-1, 1]),
  }),
  intro({ data }) {
    const { xMin, xMax } = grenzen(data)
    return (
      <>
        <p>
          Betrachten Sie den Graphen von <InlineMath math="f" /> im Intervall{' '}
          <InlineMath math={`[${xMin};${xMax}]`} />.
        </p>
        <Ka2Graph
          xMin={xMin}
          xMax={xMax}
          yLimit={data.form === 'parabel' ? (3 * data.amplitude) / 2 + 1 : 5}
          label="Graph der Funktion f"
          f={x => funktionswert(data, x)}
        />
      </>
    )
  },
  tasks: [
    {
      task: () => (
        <p>Wo steigt der Graph, wo fällt er? Geben Sie die Intervalle an.</p>
      ),
      solution({ data }) {
        const { steigend, fallend } = intervalle(data)
        return (
          <ul className="list-disc">
            <li>
              Steigend: <InlineMath math={steigend} />.
            </li>
            <li>
              Fallend: <InlineMath math={fallend} />.
            </li>
          </ul>
        )
      },
    },
    {
      task: () => (
        <p>
          Lesen Sie die Nullstellen im dargestellten Intervall ab. Geben Sie
          auch die Koordinaten der Hoch-, Tief- und Wendepunkte im Inneren des
          Intervalls an, falls es welche gibt.
        </p>
      ),
      solution({ data }) {
        const { xMin, links, rechts, xMax } = grenzen(data)
        if (data.form === 'parabel') {
          const typ = data.vorzeichen > 0 ? 'Tiefpunkt' : 'Hochpunkt'
          return (
            <ul className="list-disc">
              <li>
                Nullstellen:{' '}
                <InlineMath math={`x=${links}\\;\\text{und}\\;x=${rechts}`} />.
              </li>
              <li>
                {typ}:{' '}
                <InlineMath
                  math={`(${data.mitte}\\mid ${(-data.vorzeichen * data.amplitude) / 2})`}
                />
                .
              </li>
              <li>
                Es gibt keinen {data.vorzeichen > 0 ? 'Hochpunkt' : 'Tiefpunkt'}{' '}
                und keinen Wendepunkt.
              </li>
            </ul>
          )
        }
        if (data.form === 'kubisch') {
          return (
            <ul className="list-disc">
              <li>
                Nullstelle: <InlineMath math={`x=${data.mitte}`} />.
              </li>
              <li>
                Wendepunkt: <InlineMath math={`W(${data.mitte}\\mid 0)`} />.
              </li>
              <li>
                Es gibt weder einen Hoch- noch einen Tiefpunkt. Der Graph{' '}
                {data.vorzeichen > 0 ? 'steigt' : 'fällt'} auch über den
                Wendepunkt hinweg.
              </li>
            </ul>
          )
        }
        const hoch = data.vorzeichen > 0 ? rechts : links
        const tief = data.vorzeichen > 0 ? links : rechts
        return (
          <ul className="list-disc">
            <li>
              Nullstellen:{' '}
              <InlineMath math={`x=${xMin},\\;x=${data.mitte},\\;x=${xMax}`} />.
            </li>
            <li>
              Hochpunkt:{' '}
              <InlineMath math={`H(${hoch}\\mid ${data.amplitude})`} />.
            </li>
            <li>
              Tiefpunkt:{' '}
              <InlineMath math={`T(${tief}\\mid -${data.amplitude})`} />.
            </li>
            <li>
              Wendepunkt: <InlineMath math={`W(${data.mitte}\\mid 0)`} />. Dort
              wechselt die Krümmungsrichtung.
            </li>
          </ul>
        )
      },
    },
  ],
}
