import { Exercise } from '@/data/types'
import { pp } from '@/helper/pretty-print'
import { InlineMath } from 'react-katex'

interface DATA {
  slopes: number[]
  intercepts: number[]
  constants: number[]
  reverse: boolean
}
function line(m: number, b: number, reverse: boolean) {
  const x = `${m === 1 ? '' : m === -1 ? '-' : pp(m)}x`
  return reverse
    ? `${pp(b)}${m > 0 ? '+' : ''}${x}`
    : `${x}${b === 0 ? '' : `${b > 0 ? '+' : ''}${pp(b)}`}`
}

export const exercise20019: Exercise<DATA> = {
  title: 'Geraden und Konstanten ableiten',
  useCalculator: false,
  duration: 4,
  test: { answer: 'value', input: 'scribble' },
  originalData: {
    slopes: [3, -0.5],
    intercepts: [-4, 2],
    constants: [7, -3],
    reverse: true,
  },
  generator: rng => ({
    slopes: [
      rng.randomIntBetween(1, 6),
      rng.randomItemFromArray([-4, -2, -1, -0.5]),
    ],
    intercepts: [rng.randomIntBetween(-5, 5), rng.randomIntBetween(-5, 5)],
    constants: [rng.randomIntBetween(0, 8), -rng.randomIntBetween(1, 8)],
    reverse: rng.randomBoolean(),
  }),
  constraint: ({ data: d }) =>
    d.slopes.length === 2 &&
    d.slopes.every(v => Number.isFinite(v) && v !== 0 && Math.abs(v) <= 6) &&
    d.intercepts.length === 2 &&
    d.intercepts.every(v => Number.isFinite(v) && Math.abs(v) <= 5) &&
    d.constants.length === 2 &&
    d.constants.every(v => Number.isFinite(v) && Math.abs(v) <= 8) &&
    typeof d.reverse === 'boolean',
  intro: () => null,
  tasks: [0, 1, 2, 3].map(index => ({
    task: ({ data }) => (
      <>
        <p>
          Bestimmen Sie die Ableitung und erläutern Sie deren Bedeutung als
          Steigung.
        </p>
        <p>
          <InlineMath
            math={`f(x)=${index < 2 ? line(data.slopes[index], data.intercepts[index], index === 1 && data.reverse) : pp(data.constants[index - 2])}`}
          />
        </p>
      </>
    ),
    solution: ({ data }) => (
      <>
        <p>
          {index < 2
            ? 'Eine Gerade hat überall dieselbe Steigung. Der Faktor vor x ist diese Steigung; der konstante Summand fällt beim Ableiten weg.'
            : 'Eine konstante Funktion hat einen waagerechten Graphen. Ihre Steigung ist an jeder Stelle null.'}
        </p>
        <p>
          <InlineMath
            math={
              index < 2 ? `f'(x)=${pp(data.slopes[index])}\\cdot1+0` : "(c)'=0"
            }
          />
        </p>
        <p>
          <strong>
            <InlineMath
              math={`\\boxed{f'(x)=${index < 2 ? pp(data.slopes[index]) : '0'}}`}
            />
          </strong>
        </p>
        {index < 2 && (
          <p>
            Die Gerade {data.slopes[index] > 0 ? 'steigt' : 'fällt'} überall.
          </p>
        )}
      </>
    ),
  })),
}
