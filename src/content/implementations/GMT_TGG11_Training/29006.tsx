import { Exercise } from '@/data/types'
import { pp } from '@/helper/pretty-print'
import { BlockMath, InlineMath } from 'react-katex'

interface DATA {
  device: number // Index in devices
  gb: number
  mb: number
}

const devices = ['USB-Stick', 'SSD', 'Speicherkarte', 'Festplatte']

// LaTeX-Zahl: Tausender mit schmalem Leerzeichen, Dezimalkomma ohne Abstand
function num(n: number) {
  const s = Math.abs(n).toLocaleString('de-DE', { maximumFractionDigits: 7 })
  return (n < 0 ? '−' : '') + s.replace(/,/g, '{,}').replace(/\./g, '\\,')
}

function round1(x: number) {
  return Math.round(x * 10) / 10
}

export const exercise29006: Exercise<DATA> = {
  title: 'Megabyte und Mebibyte unterscheiden',
  useCalculator: true,
  duration: 8,
  test: { answer: 'value', input: 'scribble' },
  originalData: { device: 0, gb: 16, mb: 700 },
  generator: rng => ({
    device: rng.randomIntBetween(0, devices.length - 1),
    gb: rng.randomItemFromArray([8, 16, 32, 64, 128, 256, 500, 1000]),
    mb: rng.randomItemFromArray([5, 25, 100, 250, 400, 700, 800]),
  }),
  intro: () => (
    <>
      <p>
        Hersteller geben Speicher im Dezimalsystem an, Betriebssysteme rechnen
        oft im Binärsystem:
      </p>
      <BlockMath
        math={`\\begin{aligned}
          1\\text{ MB}&=10^6\\text{ Byte}=1\\,000\\,000\\text{ Byte}&
          1\\text{ GB}&=10^9\\text{ Byte}\\\\
          1\\text{ MiB}&=2^{20}\\text{ Byte}=1\\,048\\,576\\text{ Byte}&
          1\\text{ GiB}&=2^{30}\\text{ Byte}
        \\end{aligned}`}
      />
    </>
  ),
  tasks: [
    {
      task: ({ data }) => (
        <p>
          Eine {devices[data.device]} wird mit {pp(data.gb)} GB beworben. Wie
          viel GiB zeigt das Betriebssystem an? Runden Sie auf eine
          Nachkommastelle.
        </p>
      ),
      solution: ({ data }) => {
        const bytes = data.gb * 1e9
        return (
          <>
            <p>Zuerst in Byte umrechnen, dann durch 2³⁰ teilen:</p>
            <BlockMath
              math={`${num(data.gb)}\\text{ GB}=${num(data.gb)}\\cdot 10^9\\text{ Byte}=${num(bytes)}\\text{ Byte}`}
            />
            <BlockMath
              math={`\\frac{${num(bytes)}}{2^{30}}=\\frac{${num(bytes)}}{${num(2 ** 30)}}\\approx\\boxed{${num(round1(bytes / 2 ** 30))}\\text{ GiB}}`}
            />
          </>
        )
      },
    },
    {
      task: ({ data }) => (
        <p>
          Eine Datei hat laut Hersteller-Angabe {pp(data.mb)} MB. Wie groß ist
          sie in MiB? Runden Sie auf eine Nachkommastelle.
        </p>
      ),
      solution: ({ data }) => {
        const bytes = data.mb * 1e6
        return (
          <>
            <BlockMath
              math={`${num(data.mb)}\\text{ MB}=${num(bytes)}\\text{ Byte}`}
            />
            <BlockMath
              math={`\\frac{${num(bytes)}}{2^{20}}=\\frac{${num(bytes)}}{${num(2 ** 20)}}\\approx\\boxed{${num(round1(bytes / 2 ** 20))}\\text{ MiB}}`}
            />
          </>
        )
      },
    },
    {
      test: { answer: 'explanation', input: 'scribble' },
      task: () => (
        <p>
          Erklären Sie, warum der Speicher im Betriebssystem kleiner erscheint,
          obwohl kein Speicherplatz fehlt.
        </p>
      ),
      solution: () => (
        <>
          <p>
            Die Anzahl der Byte ist in beiden Fällen gleich. Nur die Einheit ist
            verschieden: Der Hersteller rechnet mit der Basis 10 (
            <InlineMath math="1\text{ GB}=10^9\text{ Byte}" />
            ), das Betriebssystem mit der Basis 2 (
            <InlineMath math="1\text{ GiB}=2^{30}\text{ Byte}" />
            ).
          </p>
          <p>
            Ein GiB ist etwas größer als ein GB. Deshalb ergibt dieselbe
            Datenmenge in GiB eine kleinere Zahl.
          </p>
        </>
      ),
    },
  ],
}
