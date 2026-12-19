import { Exercise } from '@/data/types'
import { pp } from '@/helper/pretty-print'
import { InlineMath } from 'react-katex'

interface DATA {
  a: number
  b: number
  c: number
  d: number
  n: number
  order: number[]
}
function term(a: number, atom: string, first = false) {
  if (a === 0) return ''
  return `${a < 0 ? '-' : first ? '' : '+'}${Math.abs(a) === 1 && atom ? '' : pp(Math.abs(a))}${atom}`
}
function formulas(d: DATA, kind: number) {
  if (kind === 0)
    return [
      term(d.a, `x^{${pp(d.n)}}`, true) +
        term(d.b, 'x^2') +
        term(d.c, 'x') +
        term(d.d, ''),
      term(d.a * d.n, `x^{${pp(d.n - 1)}}`, true) +
        term(2 * d.b, 'x') +
        term(d.c, ''),
      `(${pp(d.a)})\\cdot${pp(d.n)}x^{${pp(d.n - 1)}}+(${pp(d.b)})\\cdot2x+(${pp(d.c)})\\cdot1+0`,
    ]
  if (kind === 1)
    return [
      term(d.a, '\\sin(x)', true) +
        term(d.b, '\\cos(x)') +
        term(d.c, 'e^x') +
        term(d.d, ''),
      term(d.a, '\\cos(x)', true) + term(-d.b, '\\sin(x)') + term(d.c, 'e^x'),
      `${pp(d.a)}\\cdot\\cos(x)+(${pp(d.b)})\\cdot(-\\sin(x))+(${pp(d.c)})\\cdot e^x+0`,
    ]
  return [
    term(d.a, `x^{${pp(d.n)}}`, true) +
      term(d.b, '\\frac{1}{x}') +
      term(d.c, '\\sqrt{x}') +
      term(d.d, ''),
    term(d.a * d.n, `x^{${pp(d.n - 1)}}`, true) +
      term(-d.b, '\\frac{1}{x^2}') +
      term(d.c, '\\frac{1}{2\\sqrt{x}}'),
    `${pp(d.a)}\\cdot${pp(d.n)}x^{${pp(d.n - 1)}}+(${pp(d.b)})\\cdot(-\\frac{1}{x^2})+(${pp(d.c)})\\cdot\\frac{1}{2\\sqrt{x}}+0`,
  ]
}

export const exercise20018: Exercise<DATA> = {
  title: 'Summen und Differenzen ableiten',
  useCalculator: false,
  duration: 7,
  test: { answer: 'value', input: 'scribble' },
  originalData: { a: 2, b: -3, c: 4, d: -5, n: 4, order: [0, 1, 2] },
  generator: rng => ({
    a: rng.randomItemFromArray([-3, -1, 0.5, 2, 4]),
    b: rng.randomItemFromArray([-4, -2, 1, 3]),
    c: rng.randomItemFromArray([-3, -1, 2, 4]),
    d: rng.randomIntBetween(-6, 6),
    n: rng.randomIntBetween(3, 6),
    order: rng.shuffleArray([0, 1, 2]),
  }),
  constraint: ({ data: d }) =>
    [d.a, d.b, d.c].every(
      a => Number.isFinite(a) && a !== 0 && Math.abs(a) <= 4,
    ) &&
    Number.isInteger(d.d) &&
    Math.abs(d.d) <= 6 &&
    Number.isInteger(d.n) &&
    d.n >= 3 &&
    d.n <= 6 &&
    d.order.length === 3 &&
    new Set(d.order).size === 3 &&
    d.order.every(v => [0, 1, 2].includes(v)),
  intro: () => null,
  tasks: [0, 1, 2].map(index => ({
    task: ({ data }) => (
      <>
        <p>Bestimmen Sie die Ableitung.</p>
        <p>
          <InlineMath math={`f(x)=${formulas(data, data.order[index])[0]}`} />
        </p>
      </>
    ),
    solution: ({ data }) => {
      const kind = data.order[index],
        [, derivative, step] = formulas(data, kind)
      return (
        <>
          <p>
            Summenregel: Jeden Summanden einzeln ableiten. Faktoren bleiben
            erhalten, Vorzeichen werden berücksichtigt. Die Ableitung der
            Konstanten ist null.
          </p>
          <p>
            <InlineMath math={`f'(x)=${step}`} />
          </p>
          <p>
            <strong>
              <InlineMath math={`\\boxed{f'(x)=${derivative}}`} />
            </strong>
          </p>
          {kind === 2 && (
            <p>
              Die Ableitungsformel gilt für <InlineMath math="x>0" />.
            </p>
          )}
        </>
      )
    },
  })),
}
