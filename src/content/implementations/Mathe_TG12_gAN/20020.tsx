import { Exercise } from '@/data/types'
import { pp } from '@/helper/pretty-print'
import { InlineMath } from 'react-katex'

interface DATA {
  kinds: number[]
  a: number
  b: number
  n: number
}
function term(a: number, atom: string, first = false) {
  return `${a < 0 ? '-' : first ? '' : '+'}${Math.abs(a) === 1 && atom ? '' : pp(Math.abs(a))}${atom}`
}
function parts(d: DATA, k: number) {
  const degree = k === 1 || k === 3 ? 2 : 1
  const u = term(d.a, degree === 1 ? 'x' : 'x^2', true) + term(d.b, '')
  const du = degree === 1 ? pp(d.a) : term(2 * d.a, 'x', true)
  const v = [`x^{${pp(d.n)}}`, 'e^x', '\\sin(x)', '\\cos(x)'][k]
  const dv = [`${pp(d.n)}x^{${pp(d.n - 1)}}`, 'e^x', '\\cos(x)', '-\\sin(x)'][k]
  const result =
    k === 0
      ? term(d.a * (d.n + 1), `x^{${pp(d.n)}}`, true) +
        term(d.b * d.n, `x^{${pp(d.n - 1)}}`)
      : k === 1
        ? `e^x\\left(${term(d.a, 'x^2', true)}${term(2 * d.a, 'x')}${term(d.b, '')}\\right)`
        : k === 2
          ? `${term(d.a, '\\sin(x)', true)}+(${u})\\cos(x)`
          : `${du}\\cos(x)-(${u})\\sin(x)`
  return { u, du, v, dv, result }
}
function values(d: DATA, k: number, x: number) {
  const quadratic = k === 1 || k === 3
  const u = d.a * (quadratic ? x * x : x) + d.b
  const du = quadratic ? 2 * d.a * x : d.a
  const v = [x ** d.n, Math.exp(x), Math.sin(x), Math.cos(x)][k]
  const dv = [d.n * x ** (d.n - 1), Math.exp(x), Math.cos(x), -Math.sin(x)][k]
  return { f: u * v, df: du * v + u * dv }
}
function valid(d: DATA) {
  return (
    d.kinds.length === 3 &&
    new Set(d.kinds).size === 3 &&
    d.kinds.every(k => [0, 1, 2, 3].includes(k)) &&
    [d.a, d.b].every(v => Number.isFinite(v) && v !== 0 && Math.abs(v) <= 4) &&
    Number.isInteger(d.n) &&
    d.n >= 2 &&
    d.n <= 5 &&
    d.kinds.every(k =>
      [-1.2, 0.4, 1.3].every(
        x =>
          Math.abs(
            (values(d, k, x + 1e-5).f - values(d, k, x - 1e-5).f) / 2e-5 -
              values(d, k, x).df,
          ) < 1e-5,
      ),
    )
  )
}

export const exercise20020: Exercise<DATA> = {
  title: 'Produkte ableiten',
  useCalculator: false,
  duration: 9,
  test: { answer: 'value', input: 'scribble' },
  originalData: { kinds: [0, 1, 2], a: 2, b: -1, n: 3 },
  generator: rng => ({
    kinds: rng.shuffleArray([0, 1, 2, 3]).slice(0, 3),
    a: rng.randomItemFromArray([-3, -1, 0.5, 2, 4]),
    b: rng.randomItemFromArray([-4, -2, 1, 3]),
    n: rng.randomIntBetween(2, 5),
  }),
  constraint: ({ data }) => valid(data),
  intro: () => null,
  tasks: [0, 1, 2].map(index => ({
    task: ({ data }) => {
      const p = parts(data, data.kinds[index])
      return (
        <>
          <p>Bestimmen Sie die Ableitung mithilfe der Produktregel.</p>
          <p>
            <InlineMath math={`f(x)=\\left(${p.u}\\right)\\cdot ${p.v}`} />
          </p>
        </>
      )
    },
    solution: ({ data }) => {
      const p = parts(data, data.kinds[index])
      return (
        <>
          <p>Die beiden Faktoren einzeln ableiten:</p>
          <p>
            <InlineMath math={`u(x)=${p.u},\\quad u'(x)=${p.du}`} />
          </p>
          <p>
            <InlineMath math={`v(x)=${p.v},\\quad v'(x)=${p.dv}`} />
          </p>
          <p>
            Produktregel: <InlineMath math={"f'=u'v+uv'"} />.
          </p>
          <p>
            <InlineMath
              math={`f'(x)=(${p.du})\\cdot(${p.v})+(${p.u})\\cdot(${p.dv})`}
            />
          </p>
          <p>Zusammenfassen bzw. gemeinsame Faktoren ausklammern:</p>
          <p>
            <strong>
              <InlineMath math={`\\boxed{f'(x)=${p.result}}`} />
            </strong>
          </p>
        </>
      )
    },
  })),
}
