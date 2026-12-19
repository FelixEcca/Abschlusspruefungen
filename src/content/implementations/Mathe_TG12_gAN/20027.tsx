import type { Exercise } from '@/data/types'
import { pp } from '@/helper/pretty-print'
import { useId } from 'react'
import { InlineMath } from 'react-katex'

type Point = { x: number; y: number }
type Marker = Point & { label: string }

function Ka2Graph({
  xMin,
  xMax,
  yLimit,
  label,
  f,
  markers = [],
}: {
  xMin: number
  xMax: number
  yLimit: number
  label: string
  f?: (x: number) => number
  markers?: Marker[]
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
  form: 'zwei' | 'eine' | 'beruehrung'
  mitte: number
  abstand: number
  faktor: number
  hoehe: number
  frageLinks: boolean
  frageHochpunkt: boolean
  frageTangente: boolean
}

function grenzen({ mitte, abstand, form }: DATA) {
  return {
    xMin: mitte - 2 * abstand,
    xMax: mitte + 2 * abstand,
    yLimit: form === 'beruehrung' ? 7 : 6,
  }
}

function ableitung(data: DATA, x: number) {
  const u = (x - data.mitte) / data.abstand
  if (data.form === 'eine') return data.faktor * u
  return data.faktor * (u ** 2 - (data.form === 'zwei' ? 1 : 0))
}

function funktionswert(data: DATA, x: number) {
  const u = (x - data.mitte) / data.abstand
  if (data.form === 'eine')
    return data.hoehe + (data.faktor * data.abstand * u ** 2) / 2
  return (
    data.hoehe +
    data.faktor * data.abstand * (u ** 3 / 3 - (data.form === 'zwei' ? u : 0))
  )
}

function fragestellen(data: DATA) {
  const verschiebung = data.frageLinks ? -data.abstand : data.abstand
  return data.form === 'zwei'
    ? { steigung: data.mitte, waagerecht: data.mitte + verschiebung }
    : { steigung: data.mitte + verschiebung, waagerecht: data.mitte }
}

export const exercise20027: Exercise<DATA> = {
  title: 'Aus dem Ableitungsgraphen auf die Funktion schließen',
  useCalculator: false,
  duration: 9,
  test: { answer: 'work', input: 'camera' },
  generator(rng) {
    const form = rng.randomItemFromArray<DATA['form']>([
      'zwei',
      'eine',
      'beruehrung',
    ])
    return {
      form,
      mitte: rng.randomIntBetween(-1, 1),
      abstand: rng.randomIntBetween(1, 2),
      faktor: rng.randomItemFromArray(
        form === 'zwei' ? [-2, -1, 1, 2] : [-1, 1],
      ),
      hoehe: rng.randomIntBetween(-1, 1),
      frageLinks: rng.randomBoolean(),
      frageHochpunkt: rng.randomBoolean(),
      frageTangente: rng.randomBoolean(),
    }
  },
  intro: ({ data }) => (
    <>
      <p>
        Gegeben ist der Graph der Ableitung <InlineMath math="f'" />. Der Graph
        von <InlineMath math="f" /> ist nicht eingezeichnet.
      </p>
      <Ka2Graph
        {...grenzen(data)}
        label="Gegebener Ableitungsgraph f Strich"
        f={x => ableitung(data, x)}
      />
    </>
  ),
  tasks: [
    {
      task({ data }) {
        const { steigung, waagerecht } = fragestellen(data)
        return (
          <>
            <p>
              Entscheiden Sie für jede Aussage, ob sie richtig oder falsch ist.
              Begründen Sie anhand des Schaubilds.
            </p>
            <ol className="list-decimal">
              <li>
                Bei <InlineMath math={`x=${steigung}`} /> steigt{' '}
                <InlineMath math="f" />.
              </li>
              <li>
                Bei <InlineMath math={`x=${waagerecht}`} /> hat{' '}
                <InlineMath math="f" /> einen{' '}
                {data.frageHochpunkt ? 'Hochpunkt' : 'Tiefpunkt'}.
              </li>
              <li>
                {data.frageTangente ? (
                  <>
                    Bei <InlineMath math={`x=${waagerecht}`} /> hat der Graph
                    von <InlineMath math="f" /> eine waagerechte Tangente.
                  </>
                ) : (
                  <>
                    Aus <InlineMath math={`f'(${waagerecht})=0`} /> folgt{' '}
                    <InlineMath math={`f(${waagerecht})=0`} />.
                  </>
                )}
              </li>
            </ol>
          </>
        )
      },
      solution({ data }) {
        const { steigung, waagerecht } = fragestellen(data)
        const steigt = ableitung(data, steigung) > 0
        const linksSteigend = ableitung(data, waagerecht - data.abstand / 2) > 0
        const rechtsSteigend =
          ableitung(data, waagerecht + data.abstand / 2) > 0
        const extrempunkt =
          linksSteigend === rechtsSteigend
            ? null
            : linksSteigend
              ? 'Hochpunkt'
              : 'Tiefpunkt'
        return (
          <ol className="list-decimal">
            <li>
              <strong>{steigt ? 'Richtig' : 'Falsch'}.</strong> Es gilt{' '}
              <InlineMath math={`f'(${steigung})${steigt ? '>' : '<'}0`} />.
              Daher {steigt ? 'steigt' : 'fällt'} <InlineMath math="f" /> dort.
            </li>
            <li>
              <strong>
                {extrempunkt ===
                (data.frageHochpunkt ? 'Hochpunkt' : 'Tiefpunkt')
                  ? 'Richtig'
                  : 'Falsch'}
                .
              </strong>{' '}
              {extrempunkt === null
                ? `Der Graph ${linksSteigend ? 'steigt' : 'fällt'} auf beiden Seiten. Es gibt dort keinen Hoch- oder Tiefpunkt.`
                : `Der Graph ${linksSteigend ? 'steigt' : 'fällt'} links der Stelle und ${rechtsSteigend ? 'steigt' : 'fällt'} rechts davon. Das ergibt einen ${extrempunkt}.`}
            </li>
            <li>
              <strong>{data.frageTangente ? 'Richtig' : 'Falsch'}.</strong> Die
              Steigung ist an dieser Stelle null.
              {data.frageTangente
                ? ' Deshalb ist die Tangente waagerecht.'
                : ' Der Funktionswert selbst lässt sich daraus nicht ablesen.'}
            </li>
          </ol>
        )
      },
    },
    {
      task: ({ data }) => (
        <>
          <p>
            Skizzieren Sie einen möglichen Graphen von <InlineMath math="f" />.
            Er soll durch den Punkt{' '}
            <InlineMath math={`P(${data.mitte}\\mid ${data.hoehe})`} />{' '}
            verlaufen. Einen Term müssen Sie nicht bestimmen.
          </p>
          <Ka2Graph
            {...grenzen(data)}
            label="Koordinatensystem für die Skizze von f mit markiertem Punkt P"
            markers={[{ x: data.mitte, y: data.hoehe, label: 'P' }]}
          />
        </>
      ),
      solution: ({ data }) => (
        <>
          <p>
            Beginnen Sie mit dem Punkt P. Wo <InlineMath math="f'" /> über der
            x-Achse liegt, steigt <InlineMath math="f" />. Wo{' '}
            <InlineMath math="f'" /> darunter liegt, fällt{' '}
            <InlineMath math="f" />. An den Nullstellen von{' '}
            <InlineMath math="f'" /> sind die Tangenten waagerecht.
          </p>
          <Ka2Graph
            {...grenzen(data)}
            label="Möglicher Funktionsgraph von f durch P"
            markers={[{ x: data.mitte, y: data.hoehe, label: 'P' }]}
            f={x => funktionswert(data, x)}
          />
        </>
      ),
    },
  ],
}
