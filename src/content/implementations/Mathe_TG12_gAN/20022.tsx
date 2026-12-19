import { Exercise } from '@/data/types'
import { pp } from '@/helper/pretty-print'
import { InlineMath } from 'react-katex'

interface DATA {
  kinds: number[]
  a: number
  b: number
  degree: number
  n: number
}
function monomial(a: number, degree: number) {
  return `${a === 1 && degree ? '' : a === -1 && degree ? '-' : pp(a)}${degree === 0 ? '' : degree === 1 ? 'x' : `x^{${pp(degree)}}`}`
}
function inner(d: DATA) {
  return `${monomial(d.a, d.degree)}${d.b > 0 ? '+' : ''}${pp(d.b)}`
}
function outer(k: number, u: string, n: number) {
  return [
    `\\left(${u}\\right)^{${pp(n)}}`,
    `\\sin\\left(${u}\\right)`,
    `\\cos\\left(${u}\\right)`,
    `e^{${u}}`,
    `\\sqrt{${u}}`,
    `\\frac{1}{${u}}`,
  ][k]
}
function outerDerivative(k: number, u: string, n: number) {
  return [
    `${pp(n)}\\left(${u}\\right)^{${pp(n - 1)}}`,
    `\\cos\\left(${u}\\right)`,
    `-\\sin\\left(${u}\\right)`,
    `e^{${u}}`,
    `\\frac{1}{2\\sqrt{${u}}}`,
    `-\\frac{1}{\\left(${u}\\right)^2}`,
  ][k]
}
function answer(d: DATA, k: number) {
  const u = inner(d),
    du = monomial(d.a * d.degree, d.degree - 1)
  if (k === 4) return `\\frac{${du}}{2\\sqrt{${u}}}`
  if (k === 5)
    return `\\frac{${monomial(-d.a * d.degree, d.degree - 1)}}{\\left(${u}\\right)^2}`
  const coefficient = d.a * d.degree * (k === 0 ? d.n : k === 2 ? -1 : 1)
  const factor = monomial(coefficient, d.degree - 1)
  const atom =
    k === 0
      ? `\\left(${u}\\right)^{${pp(d.n - 1)}}`
      : k === 1
        ? `\\cos\\left(${u}\\right)`
        : k === 2
          ? `\\sin\\left(${u}\\right)`
          : `e^{${u}}`
  return `${factor}\\cdot ${atom}`
}
function value(d: DATA, k: number, x: number) {
  const u = d.a * x ** d.degree + d.b
  const du = d.a * d.degree * x ** (d.degree - 1)
  return {
    u,
    f: [u ** d.n, Math.sin(u), Math.cos(u), Math.exp(u), Math.sqrt(u), 1 / u][
      k
    ],
    derivative:
      du *
      [
        d.n * u ** (d.n - 1),
        Math.cos(u),
        -Math.sin(u),
        Math.exp(u),
        1 / (2 * Math.sqrt(u)),
        -1 / (u * u),
      ][k],
  }
}
function valid(d: DATA) {
  if (
    !(
      d.kinds.length === 4 &&
      new Set(d.kinds).size === 4 &&
      d.kinds.every(k => [0, 1, 2, 3, 4, 5].includes(k)) &&
      [d.a, d.b].every(
        v => Number.isFinite(v) && v !== 0 && Math.abs(v) <= 4,
      ) &&
      [1, 2].includes(d.degree) &&
      Number.isInteger(d.n) &&
      d.n >= 2 &&
      d.n <= 5
    )
  )
    return false
  // Construct an interior point with positive inner value, also safe for roots.
  const x =
    d.degree === 1
      ? (1 - d.b) / d.a
      : d.a > 0
        ? Math.sqrt((Math.max(1, d.b + 1) - d.b) / d.a)
        : 0
  return d.kinds.every(k => {
    const v = value(d, k, x)
    if (k === 4 && v.u <= 0) return false
    if (k === 5 && Math.abs(v.u) < 0.01) return false
    const numerical = (value(d, k, x + 1e-5).f - value(d, k, x - 1e-5).f) / 2e-5
    return (
      Number.isFinite(v.derivative) && Math.abs(numerical - v.derivative) < 1e-4
    )
  })
}

export const exercise20022: Exercise<DATA> = {
  title: 'Verkettete Funktionen ableiten',
  useCalculator: false,
  duration: 10,
  test: { answer: 'value', input: 'scribble' },
  originalData: { kinds: [0, 1, 3, 4], a: 2, b: 1, degree: 1, n: 3 },
  generator: rng => {
    const kinds = rng.shuffleArray([0, 1, 2, 3, 4, 5]).slice(0, 4)
    const degree = rng.randomItemFromArray([1, 2])
    return {
      kinds,
      degree,
      a:
        degree === 2 && kinds.includes(4)
          ? rng.randomItemFromArray([0.5, 1, 2])
          : rng.randomItemFromArray([-2, -1, 0.5, 1, 2]),
      b: rng.randomItemFromArray([-3, -1, 1, 2]),
      n: rng.randomIntBetween(2, 5),
    }
  },
  constraint: ({ data }) => valid(data),
  intro: () => null,
  tasks: [0, 1, 2, 3].map(index => ({
    task: ({ data }) => (
      <>
        <p>Bestimmen Sie die Ableitung mithilfe der Kettenregel.</p>
        <p>
          <InlineMath
            math={`f(x)=${outer(data.kinds[index], inner(data), data.n)}`}
          />
        </p>
      </>
    ),
    solution: ({ data }) => {
      const k = data.kinds[index],
        u = inner(data)
      const du = monomial(data.a * data.degree, data.degree - 1)
      return (
        <>
          <p>Innere Funktion und ihre Ableitung:</p>
          <p>
            <InlineMath math={`u(x)=${u},\\quad u'(x)=${du}`} />
          </p>
          <p>Äußere Funktion und ihre Ableitung:</p>
          <p>
            <InlineMath
              math={`g(z)=${outer(k, 'z', data.n)},\\quad g'(z)=${outerDerivative(k, 'z', data.n)}`}
            />
          </p>
          <p>
            Kettenregel: äußere Ableitung an der inneren Funktion mal innere
            Ableitung.
          </p>
          <p>
            <InlineMath math={"f'(x)=g'(u(x))\\cdot u'(x)"} />
          </p>
          <p>
            <InlineMath
              math={`f'(x)=\\left(${outerDerivative(k, u, data.n)}\\right)\\cdot(${du})`}
            />
          </p>
          <p>
            <strong>
              <InlineMath math={`\\boxed{f'(x)=${answer(data, k)}}`} />
            </strong>
          </p>
          {k === 4 && (
            <p>
              Die Ableitungsformel gilt für <InlineMath math={`${u}>0`} />.
            </p>
          )}
          {k === 5 && (
            <p>
              Die Formel gilt für <InlineMath math={`${u}\\ne0`} />.
            </p>
          )}
        </>
      )
    },
  })),
}
