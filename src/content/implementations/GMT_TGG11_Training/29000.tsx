import { Exercise } from '@/data/types'
import { BlockMath, InlineMath } from 'react-katex'

interface DATA {
  values: number[]
}

const places = [7, 6, 5, 4, 3, 2, 1, 0]

// 8-Bit-Darstellung in Vierergruppen, z. B. 1001 1101
function bin8(n: number) {
  const s = n.toString(2).padStart(8, '0')
  return `${s.slice(0, 4)}\\,${s.slice(4)}`
}

function bits(n: number) {
  return n.toString(2).padStart(8, '0').split('').map(Number)
}

function PlaceTable({ value }: { value: number }) {
  const b = bits(value)
  return (
    <table className="my-3 text-sm">
      <tbody>
        <tr>
          {places.map(p => (
            <td key={p} className="border px-2 py-1 text-center">
              <InlineMath math={`2^${p}`} />
            </td>
          ))}
        </tr>
        <tr>
          {places.map(p => (
            <td key={p} className="border px-2 py-1 text-center">
              {2 ** p}
            </td>
          ))}
        </tr>
        <tr>
          {places.map((p, i) => (
            <td
              key={p}
              className={`border px-2 py-1 text-center font-bold ${b[i] ? 'bg-yellow-100' : ''}`}
            >
              {b[i]}
            </td>
          ))}
        </tr>
      </tbody>
    </table>
  )
}

export const exercise29000: Exercise<DATA> = {
  title: 'Binärzahlen in Dezimalzahlen umwandeln',
  useCalculator: false,
  duration: 6,
  test: { answer: 'value', input: 'scribble' },
  originalData: { values: [157, 172, 243] },
  generator: rng => ({
    values: [
      rng.randomIntBetween(17, 127),
      rng.randomIntBetween(128, 255),
      rng.randomIntBetween(128, 255),
    ],
  }),
  constraint: ({ data }) =>
    new Set(data.values).size === data.values.length &&
    data.values.every(v => bits(v).filter(Boolean).length >= 3),
  intro: () => (
    <p>Wandeln Sie die Binärzahlen jeweils in eine Dezimalzahl um.</p>
  ),
  tasks: [0, 1, 2].map(index => ({
    task: ({ data }) => (
      <BlockMath math={`${bin8(data.values[index])}_{\\text{bin}}`} />
    ),
    solution: ({ data }) => {
      const v = data.values[index]
      const parts = places.filter((p, i) => bits(v)[i]).map(p => 2 ** p)
      return (
        <>
          <p>
            Tragen Sie die Ziffern unter die Stellenwerte ein. Jede Stelle ist
            doppelt so viel wert wie die Stelle rechts daneben.
          </p>
          <PlaceTable value={v} />
          <p>Addieren Sie die Stellenwerte, unter denen eine 1 steht:</p>
          <BlockMath math={`${parts.join('+')}=\\boxed{${v}_{\\text{dez}}}`} />
        </>
      )
    },
  })),
}
