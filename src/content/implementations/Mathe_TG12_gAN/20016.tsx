import { Exercise } from '@/data/types'
import { pp } from '@/helper/pretty-print'
import { InlineMath } from 'react-katex'

interface DATA {
  exponents: number[]
}
function number(n: number) {
  return Number.isInteger(n) ? pp(n) : `\\frac{${pp(n * 2)}}{2}`
}
function power(n: number) {
  return n === 0 ? '1' : n === 1 ? 'x' : `x^{${number(n)}}`
}
function valid(d: DATA) {
  return (
    d.exponents.length === 3 &&
    Number.isInteger(d.exponents[0]) &&
    d.exponents[0] >= 2 &&
    d.exponents[0] <= 8 &&
    [-1, -2, -3, -4, -5].includes(d.exponents[1]) &&
    [0.5, 1.5, 2.5].includes(d.exponents[2])
  )
}

export const exercise20016: Exercise<DATA> = {
  title: 'Potenzen ableiten',
  useCalculator: false,
  duration: 5,
  test: { answer: 'value', input: 'scribble' },
  originalData: { exponents: [5, -3, 0.5] },
  generator: rng => ({
    exponents: [
      rng.randomIntBetween(2, 8),
      -rng.randomIntBetween(1, 5),
      rng.randomItemFromArray([0.5, 1.5, 2.5]),
    ],
  }),
  constraint: ({ data }) => valid(data),
  intro: () => null,
  tasks: [0, 1, 2].map(index => ({
    task: ({ data }) => (
      <>
        <p>Bestimmen Sie die Ableitung mit der Potenzregel.</p>
        <p>
          <InlineMath math={`f(x)=${power(data.exponents[index])}`} />
        </p>
      </>
    ),
    solution: ({ data }) => {
      const n = data.exponents[index]
      return (
        <>
          <p>
            Potenzregel: <InlineMath math={"(x^n)'=n\\cdot x^{n-1}"} />.
          </p>
          <p>
            Den Exponenten als Faktor voranstellen und anschließend um eins
            vermindern:
          </p>
          <p>
            <InlineMath math={`f'(x)=${number(n)}\\cdot x^{${number(n)}-1}`} />
          </p>
          <p>
            <strong>
              <InlineMath
                math={`\\boxed{f'(x)=${number(n)}\\cdot ${power(n - 1)}}`}
              />
            </strong>
          </p>
          {n < 0 && (
            <p>
              Gültig für <InlineMath math={'x\\ne0'} />.
            </p>
          )}
          {!Number.isInteger(n) && (
            <p>
              Die Ableitungsformel gilt für <InlineMath math="x>0" />.
            </p>
          )}
        </>
      )
    },
  })),
}
