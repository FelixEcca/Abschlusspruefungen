import { Exercise } from '@/data/types'
import { pp } from '@/helper/pretty-print'
import { InlineMath } from 'react-katex'

interface DATA {
  a: number
  b: number
  c: number
  d: number
  k: number
  q: number
  m: number
  n: number
}

function sign(a: number, first: boolean) {
  return a < 0 ? '-' : first ? '' : '+'
}
function term(a: number, atom: string, first = false) {
  if (a === 0) return ''
  if (Math.abs(a) === 1 && atom) return `${sign(a, first)}${atom}`
  // Zahl vor Zahlbasis braucht einen Malpunkt: 5\cdot 3^x statt 53^x
  const dot = /^\d/.test(atom) ? '\\cdot ' : ''
  return `${sign(a, first)}${pp(Math.abs(a))}${dot}${atom}`
}
// Basis als Potenz; Dezimalbasen in Klammern, z. B. (0,5)^x.
function power(base: number) {
  return Number.isInteger(base)
    ? `${pp(base)}^x`
    : `\\left(${pp(base)}\\right)^x`
}
// Faktor vor ln(a)·a^x: c·ln(a)·a^x
function lnTerm(c: number, base: number, first = false) {
  const factor = Math.abs(c) === 1 ? '' : `${pp(Math.abs(c))}\\cdot`
  return `${sign(c, first)}${factor}\\ln(${pp(base)})\\cdot ${power(base)}`
}

const rule = <InlineMath math="(a^x)'=\ln(a)\cdot a^x" />

function parts(d: DATA) {
  return [
    {
      f: power(d.a),
      df: lnTerm(1, d.a, true),
      steps: [
        <>
          Für jede Basis <InlineMath math="a>0" /> gilt: {rule}.
        </>,
        <>
          Hier ist <InlineMath math={`a=${pp(d.a)}`} />.
        </>,
      ],
    },
    {
      f: term(d.c, power(d.b), true),
      df: lnTerm(d.c, d.b, true),
      steps: [
        <>Der konstante Faktor bleibt beim Ableiten erhalten (Faktorregel).</>,
        <>
          Mit {rule} wird <InlineMath math={power(d.b)} /> zu{' '}
          <InlineMath math={lnTerm(1, d.b, true)} />.
        </>,
      ],
    },
    {
      f: term(d.c, power(d.a), true) + term(d.d, 'e^x') + term(d.k, ''),
      df: lnTerm(d.c, d.a, true) + term(d.d, 'e^x'),
      steps: [
        <>Summenregel: Jeden Summanden einzeln ableiten.</>,
        <>
          Die e-Funktion ist der Sonderfall <InlineMath math="a=e" /> mit{' '}
          <InlineMath math="\ln(e)=1" />: Sie bleibt unverändert.
        </>,
        <>Die Konstante fällt beim Ableiten weg.</>,
      ],
    },
    {
      f: term(d.m, power(d.q), true) + term(d.n, 'x^3'),
      df: lnTerm(d.m, d.q, true) + term(3 * d.n, 'x^2'),
      steps: [
        <>
          Auch für eine Basis zwischen 0 und 1 gilt {rule}. Da{' '}
          <InlineMath math={`\\ln(${pp(d.q)})<0`} /> ist, fällt der Graph von{' '}
          <InlineMath math={power(d.q)} />.
        </>,
        <>Den Potenzterm leiten Sie wie gewohnt mit der Potenzregel ab.</>,
      ],
    },
  ]
}

export const exercise20030: Exercise<DATA> = {
  title: 'Exponentialfunktionen ableiten',
  useCalculator: false,
  duration: 8,
  test: { answer: 'value', input: 'scribble' },
  // Kurze Antwort genügt: die abgeleitete Funktion direkt scribbeln.
  originalData: { a: 2, b: 3, c: 5, d: -2, k: 4, q: 0.5, m: 3, n: -2 },
  generator: rng => ({
    a: rng.randomItemFromArray([2, 3, 5, 10]),
    b: rng.randomItemFromArray([2, 3, 4, 5]),
    c: rng.randomItemFromArray([-4, -3, -2, 2, 3, 4, 5]),
    d: rng.randomItemFromArray([-3, -2, -1, 1, 2, 4]),
    k: rng.randomIntBetween(-7, 7),
    q: rng.randomItemFromArray([0.2, 0.5, 0.8]),
    m: rng.randomItemFromArray([-3, -2, 2, 3, 6]),
    n: rng.randomItemFromArray([-2, -1, 1, 2]),
  }),
  constraint: ({ data: d }) =>
    [d.a, d.b].every(v => Number.isInteger(v) && v >= 2 && v <= 10) &&
    d.a !== d.b &&
    d.q > 0 &&
    d.q < 1 &&
    [d.c, d.d, d.m, d.n].every(v => Number.isInteger(v) && v !== 0) &&
    Number.isInteger(d.k) &&
    d.k !== 0,
  intro: () => <p>Bestimmen Sie jeweils die Ableitung.</p>,
  tasks: [0, 1, 2, 3].map(index => ({
    task: ({ data }) => (
      <p>
        <InlineMath math={`f(x)=${parts(data)[index].f}`} />
      </p>
    ),
    solution: ({ data }) => {
      const p = parts(data)[index]
      return (
        <>
          {p.steps.map((step, i) => (
            <p key={i}>{step}</p>
          ))}
          <p>
            <strong>
              <InlineMath math={`\\boxed{f'(x)=${p.df}}`} />
            </strong>
          </p>
        </>
      )
    },
  })),
}
