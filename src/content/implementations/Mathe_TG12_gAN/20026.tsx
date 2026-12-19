import type { Exercise } from '@/data/types'
import { BlockMath, InlineMath } from 'react-katex'

const kontexte = [
  {
    bestand: 'die Wassermenge in einem Tank',
    einheit: '\\mathrm{L}',
    zeit: 'Minuten',
    zeiteinheit: '\\mathrm{min}',
  },
  {
    bestand: 'die Masse des Getreides in einem Vorratsbehälter',
    einheit: '\\mathrm{kg}',
    zeit: 'Stunden',
    zeiteinheit: '\\mathrm{h}',
  },
  {
    bestand: 'den Lagerbestand an verpackten Bauteilen',
    einheit: '\\text{Stück}',
    zeit: 'Stunden',
    zeiteinheit: '\\mathrm{h}',
  },
  {
    bestand: 'den Wasserstand in einem Messbecken',
    einheit: '\\mathrm{cm}',
    zeit: 'Minuten',
    zeiteinheit: '\\mathrm{min}',
  },
]

interface DATA {
  kontext: number
  start: number
  a: number
  b: number
  t: number
}

const vorzeichen = (n: number) => (n < 0 ? '-' : '+')
const anhaengen = (n: number, x: string) =>
  n === 0 ? '' : `${vorzeichen(n)}${Math.abs(n) === 1 ? '' : Math.abs(n)}${x}`

export const exercise20026: Exercise<DATA> = {
  title: 'Bestand und momentane Änderungsrate unterscheiden',
  useCalculator: false,
  duration: 6,
  test: { answer: 'work', input: 'camera' },
  generator(rng) {
    const form = rng.randomItemFromArray(['linear', 'quadratisch', 'wechselnd'])
    const v = rng.randomItemFromArray([-1, 1])
    const a = form === 'linear' ? 0 : v * rng.randomIntBetween(1, 2)
    const b =
      form === 'wechselnd'
        ? -2 * a * rng.randomIntBetween(2, 4)
        : v * rng.randomIntBetween(2, 5)
    return {
      kontext: rng.randomIntBetween(0, kontexte.length - 1),
      start: rng.randomIntBetween(120, 200, 10),
      a,
      b,
      t: rng.randomIntBetween(1, 5),
    }
  },
  intro({ data }) {
    const { bestand, einheit, zeit } = kontexte[data.kontext]
    return (
      <>
        <p>
          Die Funktion <InlineMath math="B" /> beschreibt {bestand} in{' '}
          <InlineMath math={einheit} />. Dabei ist <InlineMath math="t" /> die
          Zeit in {zeit}, mit <InlineMath math="0\le t\le6" />.
        </p>
        <BlockMath
          math={`B(t)=${data.start}${anhaengen(data.a, 't^2')}${anhaengen(data.b, 't')}`}
        />
      </>
    )
  },
  tasks: [
    {
      task: ({ data }) => (
        <p>
          Wie groß ist der Bestand nach {data.t} {kontexte[data.kontext].zeit}?
          Begründen Sie, ob Sie dafür <InlineMath math="B" /> oder{' '}
          <InlineMath math="B'" /> benötigen.
        </p>
      ),
      solution({ data }) {
        const { t, start, a, b } = data
        const { einheit } = kontexte[data.kontext]
        const bestand = start + a * t ** 2 + b * t
        const quadratisch = a
          ? String.raw`${vorzeichen(a)}${Math.abs(a)}\cdot${t}^2`
          : ''
        return (
          <>
            <p>
              Gesucht ist die vorhandene Menge. Deshalb setzen Sie in{' '}
              <InlineMath math="B" /> ein.
            </p>
            <BlockMath
              math={String.raw`B(${t})=${start}${quadratisch}${vorzeichen(b)}${Math.abs(b)}\cdot${t}=${bestand}\,${einheit}`}
            />
          </>
        )
      },
    },
    {
      task: ({ data }) => (
        <p>
          Mit welcher Rate ändert sich der Bestand genau nach {data.t}{' '}
          {kontexte[data.kontext].zeit}? Geben Sie die Einheit an und deuten Sie
          das Vorzeichen.
        </p>
      ),
      solution({ data }) {
        const { t, a, b } = data
        const { einheit, zeiteinheit } = kontexte[data.kontext]
        const rate = 2 * a * t + b
        const ableitung = a
          ? `${2 * a}t${vorzeichen(b)}${Math.abs(b)}`
          : String(b)
        return (
          <>
            <p>
              Gesucht ist die momentane Änderung pro Zeiteinheit. Dafür
              benötigen Sie <InlineMath math="B'" />.
            </p>
            <BlockMath
              math={String.raw`\begin{aligned}
                B'(t)&=${ableitung}\\
                B'(${t})&=${rate}\,\frac{${einheit}}{${zeiteinheit}}
              \end{aligned}`}
            />
            <p>
              {rate > 0
                ? 'Die Rate ist positiv: Der Bestand nimmt in diesem Moment zu.'
                : rate < 0
                  ? 'Die Rate ist negativ: Der Bestand nimmt in diesem Moment ab.'
                  : 'Die Rate ist null: In diesem Moment ändert sich der Bestand nicht.'}
            </p>
          </>
        )
      },
    },
  ],
}
