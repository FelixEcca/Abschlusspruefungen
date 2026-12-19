import { Exercise } from '@/data/types'
import { BlockMath, InlineMath } from 'react-katex'

interface DATA {
  values: number[]
}

// Restwertmethode: fortlaufend durch 2 teilen
function steps(n: number) {
  const rows: { n: number; q: number; r: number }[] = []
  let x = n
  while (x > 0) {
    rows.push({ n: x, q: Math.floor(x / 2), r: x % 2 })
    x = Math.floor(x / 2)
  }
  return rows
}

// 8-Bit-Darstellung in Vierergruppen, z. B. 1101 1110
function bin8(n: number) {
  const s = n.toString(2).padStart(8, '0')
  return `${s.slice(0, 4)}\\,${s.slice(4)}`
}

export const exercise29001: Exercise<DATA> = {
  title: 'Dezimalzahlen in Binärzahlen umwandeln',
  useCalculator: false,
  duration: 8,
  test: { answer: 'work', input: 'camera' },
  originalData: { values: [49, 183, 222] },
  generator: rng => ({
    values: [
      rng.randomIntBetween(20, 99),
      rng.randomIntBetween(100, 199),
      rng.randomIntBetween(200, 255),
    ],
  }),
  constraint: ({ data }) => new Set(data.values).size === data.values.length,
  intro: () => (
    <p>
      Wandeln Sie die Dezimalzahlen mit der Restwertmethode in 8-Bit-Binärzahlen
      um.
    </p>
  ),
  tasks: [0, 1, 2].map(index => ({
    task: ({ data }) => (
      <BlockMath math={`${data.values[index]}_{\\text{dez}}`} />
    ),
    solution: ({ data }) => {
      const v = data.values[index]
      const rows = steps(v)
      return (
        <>
          <p>
            Teilen Sie die Zahl immer wieder durch 2 und notieren Sie den Rest,
            bis 0 herauskommt:
          </p>
          <table className="my-3 text-sm">
            <tbody>
              {rows.map((row, i) => (
                <tr key={i}>
                  <td className="border px-3 py-1 text-right">
                    <InlineMath math={`${row.n}:2=${row.q}`} />
                  </td>
                  <td className="border px-3 py-1">
                    Rest <strong>{row.r}</strong>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <p>
            Lesen Sie die Reste von unten nach oben. Vorne füllen Sie mit Nullen
            auf 8 Bit auf:
          </p>
          <BlockMath
            math={`${v}_{\\text{dez}}=\\boxed{${bin8(v)}_{\\text{bin}}}`}
          />
        </>
      )
    },
  })),
}
