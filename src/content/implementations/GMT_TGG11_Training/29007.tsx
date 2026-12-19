import { Exercise } from '@/data/types'
import { pp } from '@/helper/pretty-print'
import { BlockMath, InlineMath } from 'react-katex'

interface DATA {
  monitor: number // Index in monitors
  phone: number // Index in phones
}

const monitors: [number, number, number][] = [
  [1920, 1080, 24],
  [1920, 1080, 27],
  [2560, 1440, 24],
  [2560, 1440, 27],
  [3840, 2160, 27],
  [3840, 2160, 32],
  [1920, 1200, 24],
]

const phones: [number, number, number][] = [
  [2532, 1170, 6.1],
  [2340, 1080, 6.4],
  [2400, 1080, 6.5],
  [1920, 1080, 5.5],
  [2796, 1290, 6.7],
]

// LaTeX-Zahl: Tausender mit schmalem Leerzeichen, Dezimalkomma ohne Abstand
function num(n: number) {
  const s = Math.abs(n).toLocaleString('de-DE', { maximumFractionDigits: 7 })
  return (n < 0 ? '−' : '') + s.replace(/,/g, '{,}').replace(/\./g, '\\,')
}

function round2(x: number) {
  return Math.round(x * 100) / 100
}

function diagonal([w, h]: [number, number, number]) {
  return round2(Math.sqrt(w * w + h * h))
}

function ppi(device: [number, number, number]) {
  return Math.round(diagonal(device) / device[2])
}

function PpiSolution({ device }: { device: [number, number, number] }) {
  const [w, h, inch] = device
  const d = diagonal(device)
  return (
    <>
      <p>Die Diagonale in Pixel berechnen Sie mit dem Satz des Pythagoras:</p>
      <BlockMath
        math={`d_{\\text{px}}=\\sqrt{${num(w)}^2+${num(h)}^2}\\approx ${num(d)}\\text{ px}`}
      />
      <p>Teilen Sie durch die Diagonale in Zoll (inch):</p>
      <BlockMath
        math={`\\text{ppi}=\\frac{d_{\\text{px}}}{d_{\\text{Zoll}}}=\\frac{${num(d)}}{${num(inch)}}\\approx\\boxed{${ppi(device)}\\text{ ppi}}`}
      />
    </>
  )
}

export const exercise29007: Exercise<DATA> = {
  title: 'Pixeldichte (ppi) eines Bildschirms berechnen',
  useCalculator: true,
  duration: 9,
  test: { answer: 'work', input: 'camera' },
  originalData: { monitor: 3, phone: 0 },
  generator: rng => ({
    monitor: rng.randomIntBetween(0, monitors.length - 1),
    phone: rng.randomIntBetween(0, phones.length - 1),
  }),
  intro: () => (
    <p>
      Die Pixeldichte gibt an, wie viele Pixel auf einem Zoll (1 Zoll = 2,54 cm)
      der Bildschirmdiagonale liegen. Sie wird in ppi (pixels per inch)
      angegeben.
    </p>
  ),
  tasks: [
    {
      task: ({ data }) => {
        const [w, h, inch] = monitors[data.monitor]
        return (
          <p>
            Ein Monitor hat eine Bildschirmdiagonale von {pp(inch)} Zoll und
            eine Auflösung von {pp(w)} × {pp(h)} Pixel. Berechnen Sie die
            Pixeldichte.
          </p>
        )
      },
      solution: ({ data }) => <PpiSolution device={monitors[data.monitor]} />,
    },
    {
      task: ({ data }) => {
        const [w, h, inch] = phones[data.phone]
        return (
          <p>
            Ein Smartphone hat eine Diagonale von {pp(inch)} Zoll und eine
            Auflösung von {pp(w)} × {pp(h)} Pixel. Berechnen Sie die
            Pixeldichte.
          </p>
        )
      },
      solution: ({ data }) => <PpiSolution device={phones[data.phone]} />,
    },
    {
      test: { answer: 'explanation', input: 'scribble' },
      task: () => (
        <p>
          Welches Gerät zeigt Bilder schärfer an? Begründen Sie mit Ihren
          Ergebnissen.
        </p>
      ),
      solution: ({ data }) => {
        const m = ppi(monitors[data.monitor])
        const p = ppi(phones[data.phone])
        return (
          <>
            <p>
              Das Smartphone hat mit etwa {p} ppi eine deutlich höhere
              Pixeldichte als der Monitor mit etwa {m} ppi (rund{' '}
              <InlineMath math={`${num(Math.round((p / m) * 10) / 10)}`} />
              -mal so viele Pixel pro Zoll).
            </p>
            <p>
              Die Pixel liegen beim Smartphone also enger beieinander. Einzelne
              Pixel sind schwerer zu erkennen, das Bild wirkt schärfer. Dafür
              betrachtet man ein Smartphone auch aus geringerem Abstand.
            </p>
          </>
        )
      },
    },
  ],
}
