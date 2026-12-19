import { Exercise } from '@/data/types'
import { Rng } from '@/helper/rng'
import { BlockMath, InlineMath } from 'react-katex'

interface DATA {
  colors: [number, number, number][]
}

const channels = [
  { name: 'Rot', className: 'text-red-600' },
  { name: 'Grün', className: 'text-green-700' },
  { name: 'Blau', className: 'text-blue-700' },
]

function nibbles(n: number) {
  const s = n.toString(2).padStart(8, '0')
  return [s.slice(0, 4), s.slice(4)]
}

function hex2(n: number) {
  return n.toString(16).toUpperCase().padStart(2, '0')
}

function code(c: [number, number, number]) {
  return `#${c.map(hex2).join('')}`
}

// Farbwert: manchmal 0 oder 255, sonst beliebig
function channel(rng: Rng) {
  return rng.randomIntBetween(1, 6) === 1
    ? rng.randomItemFromArray([0, 255])
    : rng.randomIntBetween(10, 250)
}

function Swatch({ color }: { color: [number, number, number] }) {
  return (
    <span
      className="inline-block h-6 w-10 rounded border align-middle"
      style={{ backgroundColor: `rgb(${color.join(',')})` }}
    />
  )
}

export const exercise29003: Exercise<DATA> = {
  title: 'RGB-Farbwerte in Hex-Farbcodes umwandeln',
  useCalculator: false,
  duration: 10,
  test: { answer: 'work', input: 'camera' },
  originalData: {
    colors: [
      [195, 34, 34],
      [32, 96, 10],
    ],
  },
  generator: rng => ({
    colors: [0, 1].map(
      () =>
        [channel(rng), channel(rng), channel(rng)] as [number, number, number],
    ),
  }),
  constraint: ({ data }) => code(data.colors[0]) !== code(data.colors[1]),
  intro: () => (
    <p>
      Für eine Website werden die Farben als Hex-Farbcode im Format{' '}
      <InlineMath math="\#RRGGBB" /> benötigt. Bestimmen Sie den Code zu den
      dezimalen RGB-Werten.
    </p>
  ),
  tasks: [0, 1].map(index => ({
    task: ({ data }) => {
      const c = data.colors[index]
      return (
        <p>
          <Swatch color={c} /> R: {c[0]}, G: {c[1]}, B: {c[2]}
        </p>
      )
    },
    solution: ({ data }) => {
      const c = data.colors[index]
      return (
        <>
          <p>
            Wandeln Sie jeden Farbwert in eine 8-Bit-Binärzahl um (z. B. mit der
            Restwertmethode). Teilen Sie die 8 Bit in zwei Vierergruppen. Jede
            Vierergruppe ergibt eine Hex-Ziffer.
          </p>
          <table className="my-3 text-sm">
            <tbody>
              <tr>
                <th className="border px-2 py-1">Farbe</th>
                <th className="border px-2 py-1">dez.</th>
                <th className="border px-2 py-1">binär (8 Bit)</th>
                <th className="border px-2 py-1">hex.</th>
              </tr>
              {channels.map((ch, i) => {
                const [hi, lo] = nibbles(c[i])
                return (
                  <tr key={ch.name}>
                    <td
                      className={`border px-2 py-1 font-bold ${ch.className}`}
                    >
                      {ch.name}
                    </td>
                    <td className="border px-2 py-1 text-right">{c[i]}</td>
                    <td className="border px-2 py-1 font-mono">
                      {hi} {lo}
                    </td>
                    <td className="border px-2 py-1 text-center font-mono font-bold">
                      {hex2(c[i])}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
          <p>Die drei Hex-Werte hintereinander ergeben den Farbcode:</p>
          <BlockMath math={`\\boxed{\\texttt{\\${code(c)}}}`} />
          <p className="text-sm text-gray-600">
            Kontrolle für Rot mit Division durch 16:{' '}
            <InlineMath
              math={`${c[0]}:16=${Math.floor(c[0] / 16)}\\text{ Rest }${c[0] % 16}`}
            />
            , also {hex2(c[0])[0]} und {hex2(c[0])[1]}.
          </p>
        </>
      )
    },
  })),
}
