import { Exercise } from '@/data/types'
import { pp } from '@/helper/pretty-print'
import { BlockMath, InlineMath } from 'react-katex'

interface DATA {
  a: number
  b: number
  c: number
  d: number
  x0: number
  e: number
  g: number
  k: number
  h: number
  x2: number
}

function term(a: number, atom: string, first = false) {
  if (a === 0) return ''
  return `${a < 0 ? '-' : first ? '' : '+'}${Math.abs(a) === 1 && atom ? '' : pp(Math.abs(a))}${atom}`
}
function value(x: number) {
  return Math.round(x * 1000) / 1000
}
// Bruch mit Zahl im Zähler, z. B. 4/x oder −8/x².
function fraction(a: number, denominator: string, first = false) {
  return `${a < 0 ? '-' : first ? '' : '+'}\\frac{${pp(Math.abs(a))}}{${denominator}}`
}
// Zahl in einer Einsetzung: negative Werte in Klammern.
function inParens(x: number) {
  return x < 0 ? `(${pp(x)})` : pp(x)
}

function parts(d: DATA) {
  const poly = {
    f:
      term(d.a, 'x^3', true) +
      term(d.b, 'x^2') +
      term(d.c, 'x') +
      term(d.d, ''),
    df: term(3 * d.a, 'x^2', true) + term(2 * d.b, 'x') + term(d.c, ''),
    insert: `${pp(3 * d.a)}\\cdot${inParens(d.x0)}^2${term(2 * d.b, `\\cdot${inParens(d.x0)}`)}${term(d.c, '')}`,
    x: d.x0,
    m: value(3 * d.a * d.x0 ** 2 + 2 * d.b * d.x0 + d.c),
  }
  const expo = {
    f: term(d.e, 'e^x', true) + term(d.g, 'x^2') + term(d.k, ''),
    df: term(d.e, 'e^x', true) + term(2 * d.g, 'x'),
    insert: `${pp(d.e)}\\cdot e^{0}${term(2 * d.g, '\\cdot 0')}`,
    x: 0,
    m: value(d.e),
  }
  const recip = {
    f: fraction(d.h, 'x', true) + term(d.g, 'x^2'),
    df: fraction(-d.h, 'x^2', true) + term(2 * d.g, 'x'),
    insert:
      fraction(-d.h, `${inParens(d.x2)}^2`, true) +
      term(2 * d.g, `\\cdot${inParens(d.x2)}`),
    x: d.x2,
    m: value(-d.h / d.x2 ** 2 + 2 * d.g * d.x2),
  }
  return [poly, expo, recip]
}

const rules = [
  'Potenz-, Faktor- und Summenregel: Jeden Summanden einzeln ableiten, die Konstante fällt weg.',
  'Die e-Funktion bleibt beim Ableiten unverändert, der Faktor bleibt erhalten. Beachten Sie e⁰ = 1.',
  'Schreiben Sie den Bruch als Potenz mit Exponent −1: Die Ableitung von 1/x ist −1/x², der Faktor im Zähler bleibt erhalten.',
]

export const exercise20029: Exercise<DATA> = {
  title: 'Steigung an einer Stelle berechnen',
  useCalculator: false,
  duration: 9,
  test: { answer: 'value', input: 'scribble' },
  originalData: {
    a: 1,
    b: -2,
    c: 3,
    d: 4,
    x0: 2,
    e: 3,
    g: -1,
    k: 2,
    h: 4,
    x2: 2,
  },
  generator: rng => ({
    a: rng.randomItemFromArray([-2, -1, 1, 2]),
    b: rng.randomItemFromArray([-3, -2, -1, 1, 2, 3]),
    c: rng.randomIntBetween(-5, 5),
    d: rng.randomIntBetween(-6, 6),
    x0: rng.randomItemFromArray([-2, -1, 1, 2, 3]),
    e: rng.randomItemFromArray([-4, -2, -1, 2, 3, 5]),
    g: rng.randomItemFromArray([-2, -1, 0.5, 1, 2]),
    k: rng.randomIntBetween(-5, 5),
    h: rng.randomItemFromArray([-8, -4, -2, 2, 4, 8]),
    x2: rng.randomItemFromArray([-2, -1, 1, 2]),
  }),
  constraint: ({ data: d }) =>
    [d.a, d.b, d.e, d.g, d.h].every(v => Number.isFinite(v) && v !== 0) &&
    Number.isInteger(d.c) &&
    Number.isInteger(d.d) &&
    Number.isInteger(d.k) &&
    [d.x0, d.x2].every(x => Number.isInteger(x) && x !== 0) &&
    // Steigungen ohne Rechner gut handhabbar: höchstens zwei Nachkommastellen.
    parts(d).every(
      p => Math.abs(p.m) <= 60 && Number.isInteger(Math.round(p.m * 100)),
    ) &&
    // Nicht alle drei Steigungen mit demselben Vorzeichen.
    new Set(parts(d).map(p => Math.sign(p.m))).size > 1,
  intro: () => (
    <p>
      Berechnen Sie jeweils die Steigung des Graphen von <InlineMath math="f" />{' '}
      an der angegebenen Stelle und deuten Sie das Ergebnis.
    </p>
  ),
  tasks: [0, 1, 2].map(index => ({
    task: ({ data }) => {
      const p = parts(data)[index]
      return (
        <>
          <p>
            <InlineMath math={`f(x)=${p.f}`} />
          </p>
          <p>
            Stelle: <InlineMath math={`x_0=${pp(p.x)}`} />
          </p>
        </>
      )
    },
    solution: ({ data }) => {
      const p = parts(data)[index]
      return (
        <>
          <p>
            Die Steigung des Graphen an einer Stelle ist der Wert der Ableitung
            an dieser Stelle. Zuerst ableiten:
          </p>
          <p>{rules[index]}</p>
          <BlockMath math={`f'(x)=${p.df}`} />
          <p>
            Dann <InlineMath math={`x_0=${pp(p.x)}`} /> einsetzen:
          </p>
          <BlockMath math={`f'(${pp(p.x)})=${p.insert}=\\boxed{${pp(p.m)}}`} />
          <p>
            {p.m > 0
              ? `Die Steigung ist positiv: Der Graph steigt an der Stelle x₀ = ${pp(p.x)}.`
              : p.m < 0
                ? `Die Steigung ist negativ: Der Graph fällt an der Stelle x₀ = ${pp(p.x)}.`
                : `Die Steigung ist null: Der Graph hat an der Stelle x₀ = ${pp(p.x)} eine waagerechte Tangente.`}
          </p>
        </>
      )
    },
  })),
}
