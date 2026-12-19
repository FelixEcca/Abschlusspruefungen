import { Exercise } from '@/data/types'
import { pp } from '@/helper/pretty-print'
import { InlineMath } from 'react-katex'

interface DATA {
  kinds: number[]
  factors: number[]
  n: number
}
const factors = [-5, -3, -0.5, 0.5, 2, 4]
function base(kind: number, n: number) {
  return [
    `x^{${pp(n)}}`,
    '\\sin(x)',
    '\\cos(x)',
    'e^x',
    '\\sqrt{x}',
    '\\frac{1}{x}',
  ][kind]
}
function baseDerivative(kind: number, n: number) {
  return [
    `${pp(n)}x^{${pp(n - 1)}}`,
    '\\cos(x)',
    '-\\sin(x)',
    'e^x',
    '\\frac{1}{2\\sqrt{x}}',
    '-\\frac{1}{x^2}',
  ][kind]
}
function result(kind: number, a: number, n: number) {
  const coefficient = kind === 0 ? a * n : kind === 2 || kind === 5 ? -a : a
  const atom = [
    `x^{${pp(n - 1)}}`,
    '\\cos(x)',
    '\\sin(x)',
    'e^x',
    '\\frac{1}{2\\sqrt{x}}',
    '\\frac{1}{x^2}',
  ][kind]
  return `${coefficient === 1 ? '' : coefficient === -1 ? '-' : pp(coefficient)}${atom}`
}

export const exercise20017: Exercise<DATA> = {
  title: 'Ableiten mit konstanten Faktoren',
  useCalculator: false,
  duration: 6,
  test: { answer: 'value', input: 'scribble' },
  originalData: { kinds: [0, 1, 3, 4], factors: [4, -3, 0.5, 2], n: 4 },
  generator: rng => ({
    kinds: rng.shuffleArray([0, 1, 2, 3, 4, 5]).slice(0, 4),
    factors: Array.from({ length: 4 }, () => rng.randomItemFromArray(factors)),
    n: rng.randomIntBetween(2, 7),
  }),
  constraint: ({ data: d }) =>
    d.kinds.length === 4 &&
    new Set(d.kinds).size === 4 &&
    d.kinds.every(k => Number.isInteger(k) && k >= 0 && k < 6) &&
    d.factors.length === 4 &&
    d.factors.every(a => factors.includes(a)) &&
    Number.isInteger(d.n) &&
    d.n >= 2 &&
    d.n <= 7,
  intro: () => null,
  tasks: [0, 1, 2, 3].map(index => ({
    task: ({ data }) => (
      <>
        <p>Bestimmen Sie die Ableitung.</p>
        <p>
          <InlineMath
            math={`f(x)=${pp(data.factors[index])}\\cdot ${base(data.kinds[index], data.n)}`}
          />
        </p>
      </>
    ),
    solution: ({ data }) => {
      const k = data.kinds[index],
        a = data.factors[index]
      return (
        <>
          <p>
            Faktorregel: Ein konstanter Faktor bleibt beim Ableiten erhalten.
          </p>
          <p>
            <InlineMath math={"(a\\cdot g(x))'=a\\cdot g'(x)"} />
          </p>
          <p>
            <InlineMath
              math={`g(x)=${base(k, data.n)},\\qquad g'(x)=${baseDerivative(k, data.n)}`}
            />
          </p>
          <p>
            <InlineMath
              math={`f'(x)=${pp(a)}\\cdot\\left(${baseDerivative(k, data.n)}\\right)`}
            />
          </p>
          <p>
            <strong>
              <InlineMath math={`\\boxed{f'(x)=${result(k, a, data.n)}}`} />
            </strong>
          </p>
          {k === 4 && (
            <p>
              Die Formel gilt für <InlineMath math="x>0" />.
            </p>
          )}
          {k === 5 && (
            <p>
              Die Formel gilt für <InlineMath math={'x\\ne0'} />.
            </p>
          )}
        </>
      )
    },
  })),
}
