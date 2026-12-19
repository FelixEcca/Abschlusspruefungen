import { Exercise } from '@/data/types'
import { pp } from '@/helper/pretty-print'
import { BlockMath, InlineMath } from 'react-katex'

interface DATA {
  n: number // Datentiefe Graustufenbild in bit
  k: number // Bit pro Farbkanal
  target: number // gewünschte Anzahl Abstufungen
}

// LaTeX-Zahl: Tausender mit schmalem Leerzeichen, Dezimalkomma ohne Abstand
function num(n: number) {
  const s = Math.abs(n).toLocaleString('de-DE', { maximumFractionDigits: 7 })
  return (n < 0 ? '−' : '') + s.replace(/,/g, '{,}').replace(/\./g, '\\,')
}

function neededBits(target: number) {
  let m = 0
  while (2 ** m < target) m++
  return m
}

export const exercise29004: Exercise<DATA> = {
  title: 'Datentiefe und Farbtiefe',
  useCalculator: true,
  duration: 7,
  test: { answer: 'value', input: 'scribble' },
  originalData: { n: 4, k: 8, target: 100 },
  generator: rng => {
    const m = rng.randomIntBetween(5, 12)
    return {
      n: rng.randomItemFromArray([1, 2, 3, 4, 5, 6, 7, 10, 12]),
      k: rng.randomItemFromArray([8, 10]),
      // Mal genau eine Zweierpotenz, mal ein Wert dazwischen
      target: rng.randomBoolean()
        ? 2 ** m
        : rng.randomIntBetween(2 ** (m - 1) + 1, 2 ** m - 1),
    }
  },
  intro: () => (
    <p>
      Die Datentiefe (Bittiefe) gibt an, wie viele Bit für die Farbinformation
      eines Pixels zur Verfügung stehen. Daraus ergibt sich die Farbtiefe, also
      die Anzahl der darstellbaren Abstufungen.
    </p>
  ),
  tasks: [
    {
      task: ({ data }) => (
        <p>
          Ein Graustufenbild hat eine Datentiefe von {data.n} bit. Wie viele
          Graustufen kann es darstellen?
        </p>
      ),
      solution: ({ data }) => (
        <>
          <p>
            Jedes Bit hat zwei Zustände (0 oder 1). Mit <InlineMath math="n" />{' '}
            bit gibt es <InlineMath math="2^n" /> Kombinationen:
          </p>
          <BlockMath
            math={`2^{${data.n}}=\\boxed{${num(2 ** data.n)}\\text{ Abstufungen}}`}
          />
        </>
      ),
    },
    {
      task: ({ data }) => (
        <p>
          Ein RGB-Bild speichert pro Farbkanal (Rot, Grün, Blau) {data.k} bit.
          Wie viele Abstufungen hat jeder Kanal, und wie viele Farben lassen
          sich insgesamt darstellen?
        </p>
      ),
      solution: ({ data }) => {
        const per = 2 ** data.k
        return (
          <>
            <p>Abstufungen pro Farbkanal:</p>
            <BlockMath math={`2^{${data.k}}=${num(per)}`} />
            <p>
              Jede Abstufung von Rot lässt sich mit jeder von Grün und jeder von
              Blau kombinieren:
            </p>
            <BlockMath
              math={`${num(per)}\\cdot ${num(per)}\\cdot ${num(per)}=\\boxed{${num(per ** 3)}\\text{ Farben}}`}
            />
            <p>
              Die Datentiefe pro Pixel beträgt dabei{' '}
              <InlineMath
                math={`3\\cdot ${data.k}\\text{ bit}=${3 * data.k}\\text{ bit}`}
              />
              .
            </p>
          </>
        )
      },
    },
    {
      task: ({ data }) => (
        <p>
          Ein Bild soll mindestens {pp(data.target)} Abstufungen darstellen
          können. Welche Datentiefe ist dafür mindestens nötig?
        </p>
      ),
      solution: ({ data }) => {
        const m = neededBits(data.target)
        const exact = 2 ** m === data.target
        return (
          <>
            <p>
              Gesucht ist die kleinste Zweierpotenz, die mindestens{' '}
              {pp(data.target)} ergibt:
            </p>
            <BlockMath
              math={
                exact
                  ? `2^{${m}}=${num(2 ** m)}`
                  : `2^{${m - 1}}=${num(2 ** (m - 1))}<${num(data.target)}\\le 2^{${m}}=${num(2 ** m)}`
              }
            />
            {!exact && (
              <p>
                Mit {m - 1} bit reicht es nicht, mit {m} bit sind es sogar{' '}
                {pp(2 ** m)} Abstufungen.
              </p>
            )}
            <BlockMath math={`\\boxed{${m}\\text{ bit}}`} />
          </>
        )
      },
    },
  ],
}
