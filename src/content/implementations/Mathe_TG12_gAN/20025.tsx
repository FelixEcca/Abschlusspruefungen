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
  f?: (x: number) => number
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
  form: 'parabel' | 'kubisch' | 'sinus' | 'sattel'
  mitte: number
  abstand: number
  hoehe: number
  vorzeichen: number
}

function grenzen({ mitte, abstand }: DATA) {
  return { xMin: mitte - 2 * abstand, xMax: mitte + 2 * abstand, yLimit: 5 }
}

function f(d: DATA, x: number) {
  const u = x - d.mitte
  if (d.form === 'sinus')
    return (
      d.hoehe + d.vorzeichen * 2 * Math.sin((Math.PI * u) / (2 * d.abstand))
    )
  if (d.form === 'sattel')
    return d.hoehe + (d.vorzeichen * u ** 3) / (6 * d.abstand ** 2)
  return (
    d.hoehe +
    d.vorzeichen *
      (d.form === 'parabel'
        ? u ** 2 / (2 * d.abstand)
        : u ** 3 / (3 * d.abstand ** 2) - u)
  )
}

function ableitung(d: DATA, x: number) {
  const u = (x - d.mitte) / d.abstand
  if (d.form === 'sinus')
    return ((d.vorzeichen * Math.PI) / d.abstand) * Math.cos((Math.PI * u) / 2)
  if (d.form === 'sattel') return (d.vorzeichen * u ** 2) / 2
  return d.vorzeichen * (d.form === 'parabel' ? u : u ** 2 - 1)
}

function Skizzenhinweis({ data }: { data: DATA }) {
  const mitte = <InlineMath math={`x=${data.mitte}`} />
  if (data.form === 'parabel') {
    return (
      <p>
        Bei {mitte} ist die Tangente waagerecht. Dort hat{' '}
        <InlineMath math="f'" /> eine Nullstelle. Die Steigungen ändern sich
        gleichmäßig, daher ist der Ableitungsgraph eine Gerade.
      </p>
    )
  }
  if (data.form === 'sattel') {
    return (
      <p>
        Bei {mitte} ist die Tangente waagerecht. Dort berührt{' '}
        <InlineMath math="f'" /> die x-Achse: Links und rechts davon{' '}
        {data.vorzeichen > 0 ? 'steigt' : 'fällt'} <InlineMath math="f" />. Das
        Vorzeichen von <InlineMath math="f'" /> wechselt also nicht.
      </p>
    )
  }
  return (
    <p>
      Bei <InlineMath math={`x=${data.mitte - data.abstand}`} /> und{' '}
      <InlineMath math={`x=${data.mitte + data.abstand}`} /> ist die Tangente
      waagerecht. Das sind die Nullstellen von <InlineMath math="f'" />. Bei{' '}
      {mitte} hat <InlineMath math="f'" /> hier einen{' '}
      {data.vorzeichen * (data.form === 'sinus' ? -1 : 1) > 0
        ? 'Tiefpunkt'
        : 'Hochpunkt'}
      .
    </p>
  )
}

export const exercise20025: Exercise<DATA> = {
  title: 'Ableitungsgraph aus einem Graphen skizzieren',
  useCalculator: false,
  duration: 7,
  test: { answer: 'value', input: 'scribble' },
  generator: rng => ({
    form: rng.randomItemFromArray<DATA['form']>([
      'parabel',
      'kubisch',
      'sinus',
      'sattel',
    ]),
    mitte: rng.randomIntBetween(-1, 1),
    abstand: rng.randomIntBetween(1, 2),
    hoehe: rng.randomIntBetween(-1, 1),
    vorzeichen: rng.randomItemFromArray([-1, 1]),
  }),
  task: ({ data }) => (
    <>
      <p>
        Skizzieren Sie den Graphen von <InlineMath math="f'" /> zum gegebenen
        Graphen von <InlineMath math="f" />. Achten Sie auf die Nullstellen und
        die Vorzeichen der Steigungen.
      </p>
      <figure>
        <figcaption>
          Gegeben: <InlineMath math="f" />
        </figcaption>
        <Ka2Graph
          {...grenzen(data)}
          label="Gegebener Graph der Funktion f"
          f={x => f(data, x)}
        />
      </figure>
      <figure>
        <figcaption>
          Platz für Ihre Skizze: <InlineMath math="f'" />
        </figcaption>
        <Ka2Graph
          {...grenzen(data)}
          label="Leeres Koordinatensystem für die Skizze von f Strich"
        />
      </figure>
    </>
  ),
  solution: ({ data }) => (
    <>
      <p>
        Wo <InlineMath math="f" /> steigt, ist <InlineMath math="f'>0" />; wo{' '}
        <InlineMath math="f" /> fällt, ist <InlineMath math="f'<0" />.
      </p>
      <Skizzenhinweis data={data} />
      <Ka2Graph
        {...grenzen(data)}
        label="Mögliche Skizze des Ableitungsgraphen"
        f={x => ableitung(data, x)}
      />
    </>
  ),
}
