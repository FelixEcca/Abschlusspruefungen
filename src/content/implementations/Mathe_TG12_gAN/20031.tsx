import { Exercise } from '@/data/types'
import { pp } from '@/helper/pretty-print'
import { BlockMath, InlineMath } from 'react-katex'

const contexts = [
  {
    size: 'die Temperatur in einem Gewächshaus',
    noun: 'die Temperatur',
    pronoun: 'sie',
    unit: '^\\circ\\mathrm{C}',
    unitText: '°C',
    rise: 'steigt',
    fall: 'sinkt',
    scale: 1,
    base: [14, 20],
  },
  {
    size: 'den Wasserstand in einem Regenrückhaltebecken',
    noun: 'der Wasserstand',
    pronoun: 'er',
    unit: '\\mathrm{cm}',
    unitText: 'cm',
    rise: 'steigt',
    fall: 'sinkt',
    scale: 5,
    base: [120, 200],
  },
]

interface DATA {
  context: number
  k: number
  p: number
  q: number
  base: number
  t1: number
}

function round(x: number) {
  return Math.round(x * 100) / 100
}
function term(a: number, atom: string, first = false) {
  if (a === 0) return ''
  return `${a < 0 ? '-' : first ? '' : '+'}${Math.abs(a) === 1 && atom ? '' : pp(Math.abs(a))}${atom}`
}
function clock(t: number) {
  return `${6 + t}:00 Uhr`
}

// f'(t) = -k·s·(t-p)(t-q): steigt zwischen p und q, sinkt davor und danach.
function model(d: DATA) {
  const s = contexts[d.context].scale
  const r = d.k * s
  const A = round(-r / 3),
    B = round((r * (d.p + d.q)) / 2),
    C = round(-r * d.p * d.q)
  return {
    A,
    B,
    C,
    f: (t: number) => A * t ** 3 + B * t ** 2 + C * t + d.base,
    df: (t: number) => 3 * A * t ** 2 + 2 * B * t + C,
    fTerm:
      term(A, 't^3', true) + term(B, 't^2') + term(C, 't') + term(d.base, ''),
    dfTerm:
      term(round(3 * A), 't^2', true) + term(round(2 * B), 't') + term(C, ''),
  }
}

// Betrachteter Zeitraum: 0 ≤ t ≤ END (Stunden nach 6:00 Uhr).
const END = 8
const hours = Array.from({ length: END + 1 }, (_, t) => t)

// Wertetabelle von f' für t = 0 … END; markierte Zeilen werden hervorgehoben.
function RateTable({ data, marked = [] }: { data: DATA; marked?: number[] }) {
  const c = contexts[data.context]
  const m = model(data)
  return (
    <table className="my-3 text-sm">
      <tbody>
        <tr>
          <th className="border px-3 py-1">
            <InlineMath math="t" />
          </th>
          <th className="border px-3 py-1">Uhrzeit</th>
          <th className="border px-3 py-1">
            <InlineMath
              math={`f'(t)\\text{ in }\\tfrac{${c.unit}}{\\mathrm{h}}`}
            />
          </th>
        </tr>
        {hours.map(t => (
          <tr
            key={t}
            className={marked.includes(t) ? 'bg-yellow-100 font-bold' : ''}
          >
            <td className="border px-3 py-1 text-center">{t}</td>
            <td className="border px-3 py-1 text-center">{clock(t)}</td>
            <td className="border px-3 py-1 text-right">
              {pp(round(m.df(t)))}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

export const exercise20031: Exercise<DATA> = {
  title: 'Ableitung im Sachzusammenhang anwenden',
  useCalculator: true,
  duration: 16,
  test: { answer: 'work', input: 'camera' },
  originalData: { context: 0, k: 0.6, p: 1, q: 5, base: 16, t1: 2 },
  generator(rng) {
    const p = rng.randomItemFromArray([1, 2])
    const q = rng.randomItemFromArray([5, 6, 7].filter(v => (v + p) % 2 === 0))
    const context = rng.randomIntBetween(0, contexts.length - 1)
    const [low, high] = contexts[context].base
    return {
      context,
      k: rng.randomItemFromArray([0.3, 0.6]),
      p,
      q,
      base: rng.randomIntBetween(low, high),
      t1: rng.randomIntBetween(1, END - 1),
    }
  },
  constraint: ({ data: d }) => {
    if (!contexts[d.context]) return false
    const m = model(d)
    const values = Array.from({ length: END * 10 + 1 }, (_, i) => m.f(i / 10))
    return (
      [0.3, 0.6].includes(d.k) &&
      Number.isInteger(d.p) &&
      Number.isInteger(d.q) &&
      d.p < d.q &&
      (d.p + d.q) % 2 === 0 &&
      Number.isInteger(d.t1) &&
      ![d.p, d.q, (d.p + d.q) / 2].includes(d.t1) &&
      d.t1 > 0 &&
      d.t1 < END &&
      // Sinnvolle Größen: immer deutlich positiv.
      Math.min(...values) > 0.2 * d.base
    )
  },
  intro({ data }) {
    const c = contexts[data.context]
    return (
      <>
        <p>
          Die Funktion <InlineMath math="f" /> beschreibt {c.size} in{' '}
          <InlineMath math={c.unit} />. Dabei ist <InlineMath math="t" /> die
          Zeit in Stunden nach 6:00 Uhr, mit{' '}
          <InlineMath math={`0\\le t\\le ${END}`} />.
        </p>
        <BlockMath math={`f(t)=${model(data).fTerm}`} />
      </>
    )
  },
  tasks: [
    {
      task: ({ data }) => (
        <>
          <p>
            Bestimmen Sie die Ableitung <InlineMath math="f'" />. Sie gibt an,
            wie schnell sich {contexts[data.context].noun} ändert.
          </p>
          <p>
            Legen Sie anschließend eine Wertetabelle für{' '}
            <InlineMath math="f'" /> an, mit{' '}
            <InlineMath math={`t=0,\\,1,\\,2,\\,\\ldots,\\,${END}`} />. Tipp:
            Nutzen Sie die Tabellenfunktion Ihres Taschenrechners.
          </p>
        </>
      ),
      solution({ data }) {
        const m = model(data)
        return (
          <>
            <p>Jeden Summanden einzeln ableiten, die Konstante fällt weg:</p>
            <BlockMath math={`f'(t)=${m.dfTerm}`} />
            <p>
              Für die Tabelle setzen Sie nacheinander{' '}
              <InlineMath math={`t=0,\\,1,\\,\\ldots,\\,${END}`} /> in{' '}
              <InlineMath math="f'" /> ein:
            </p>
            <RateTable data={data} />
          </>
        )
      },
    },
    {
      task: ({ data }) => (
        <p>
          Wie groß ist die momentane Änderungsrate um {clock(data.t1)}? Geben
          Sie die Einheit an und deuten Sie das Ergebnis im Sachzusammenhang.
        </p>
      ),
      solution({ data }) {
        const c = contexts[data.context]
        const m = model(data)
        const rate = round(m.df(data.t1))
        return (
          <>
            <p>
              {clock(data.t1)} entspricht <InlineMath math={`t=${data.t1}`} />.
              Den Wert lesen Sie in der Tabelle ab:
            </p>
            <BlockMath
              math={String.raw`f'(${data.t1})=\boxed{${pp(rate)}\,\tfrac{${c.unit}}{\mathrm{h}}}`}
            />
            <p>
              {rate > 0
                ? `Um ${clock(data.t1)} ${c.rise} ${c.noun} momentan um ungefähr ${pp(Math.abs(rate))} ${c.unitText} pro Stunde.`
                : `Um ${clock(data.t1)} ${c.fall} ${c.noun} momentan um ungefähr ${pp(Math.abs(rate))} ${c.unitText} pro Stunde.`}
            </p>
          </>
        )
      },
    },
    {
      task: ({ data }) => (
        <p>
          Zu welchen Uhrzeiten ändert sich {contexts[data.context].noun}{' '}
          momentan nicht? Wann {contexts[data.context].rise}{' '}
          {contexts[data.context].pronoun}, wann {contexts[data.context].fall}{' '}
          {contexts[data.context].pronoun}?
        </p>
      ),
      solution({ data }) {
        const c = contexts[data.context]
        return (
          <>
            <p>
              Keine Änderung bedeutet <InlineMath math="f'(t)=0" />. In der
              Tabelle ist das bei <InlineMath math={`t=${data.p}`} /> und{' '}
              <InlineMath math={`t=${data.q}`} /> der Fall:
            </p>
            <RateTable data={data} marked={[data.p, data.q]} />
            <p>
              <strong>
                Um {clock(data.p)} und um {clock(data.q)} ändert sich {c.noun}{' '}
                momentan nicht.
              </strong>{' '}
              Dazwischen ist <InlineMath math="f'" /> positiv: {c.noun} {c.rise}
              . Davor und danach ist <InlineMath math="f'" /> negativ: {c.noun}{' '}
              {c.fall}.
            </p>
          </>
        )
      },
    },
    {
      task: ({ data }) => (
        <p>
          Zu welcher Uhrzeit {contexts[data.context].rise}{' '}
          {contexts[data.context].noun} am stärksten, zu welcher Uhrzeit{' '}
          {contexts[data.context].fall} {contexts[data.context].pronoun} am
          stärksten? Geben Sie jeweils die Änderungsrate an.
        </p>
      ),
      solution({ data }) {
        const c = contexts[data.context]
        const m = model(data)
        const tm = (data.p + data.q) / 2
        const top = round(m.df(tm))
        const r0 = round(m.df(0)),
          rEnd = round(m.df(END))
        const low = Math.min(r0, rEnd)
        const lowTimes = [0, END].filter(t => round(m.df(t)) === low)
        return (
          <>
            <p>Gesucht sind der größte und der kleinste Wert in der Tabelle.</p>
            <RateTable data={data} marked={[tm, ...lowTimes]} />
            <p>
              Der größte Wert ist <InlineMath math={`f'(${tm})=${pp(top)}`} />.
              Die Werte darum herum sind symmetrisch, hier liegt also wirklich
              die höchste Stelle.
            </p>
            <p>
              <strong>
                Um {clock(tm)} {c.rise} {c.noun} am stärksten, um ungefähr{' '}
                {pp(top)} {c.unitText} pro Stunde.
              </strong>
            </p>
            <p>
              Der kleinste Wert liegt am Rand:{' '}
              <InlineMath
                math={lowTimes.map(t => `f'(${t})=${pp(low)}`).join(',\\ ')}
              />
              .
            </p>
            <p>
              <strong>
                Um {lowTimes.map(clock).join(' und um ')} {c.fall} {c.noun} am
                stärksten, um ungefähr {pp(Math.abs(low))} {c.unitText} pro
                Stunde.
              </strong>
            </p>
          </>
        )
      },
    },
  ],
}
