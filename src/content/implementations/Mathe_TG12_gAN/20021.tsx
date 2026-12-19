import { Exercise } from '@/data/types'
import { pp } from '@/helper/pretty-print'
import { InlineMath } from 'react-katex'

interface DATA {
  readKind: number
  composeKind: number
  a: number
  b: number
  c: number
  d: number
  n: number
}
function linear(a: number, b: number) {
  return `${a === 1 ? '' : a === -1 ? '-' : pp(a)}x${b > 0 ? '+' : ''}${pp(b)}`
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
function domain(k: number, u: string) {
  return k === 4 ? `${u}\\ge0` : k === 5 ? `${u}\\ne0` : null
}

export const exercise20021: Exercise<DATA> = {
  title: 'Innere, äußere und verkettete Funktionen',
  useCalculator: false,
  duration: 7,
  test: { answer: 'value', input: 'scribble' },
  originalData: { readKind: 0, composeKind: 1, a: 2, b: -3, c: -2, d: 1, n: 4 },
  generator: rng => ({
    readKind: rng.randomIntBetween(0, 5),
    composeKind: rng.randomIntBetween(0, 5),
    a: rng.randomItemFromArray([-3, -2, 2, 3]),
    b: rng.randomItemFromArray([-4, -1, 1, 3]),
    c: rng.randomItemFromArray([-2, -1, 2, 4]),
    d: rng.randomItemFromArray([-3, -1, 1, 2]),
    n: rng.randomIntBetween(2, 5),
  }),
  constraint: ({ data: d }) =>
    [d.readKind, d.composeKind].every(
      k => Number.isInteger(k) && k >= 0 && k < 6,
    ) &&
    [d.a, d.b, d.c, d.d].every(
      v => Number.isFinite(v) && v !== 0 && Math.abs(v) <= 4,
    ) &&
    Number.isInteger(d.n) &&
    d.n >= 2 &&
    d.n <= 5,
  intro: () => null,
  tasks: [
    {
      task: ({ data }) => (
        <>
          <p>
            Geben Sie eine innere Funktion <InlineMath math="u" /> und eine
            äußere Funktion <InlineMath math="v" /> an, sodass{' '}
            <InlineMath math="f(x)=v(u(x))" /> gilt.
          </p>
          <p>
            <InlineMath
              math={`f(x)=${outer(data.readKind, linear(data.a, data.b), data.n)}`}
            />
          </p>
        </>
      ),
      solution: ({ data }) => (
        <>
          <p>Zuerst wird der innere Ausdruck berechnet:</p>
          <p>
            <InlineMath math={`u(x)=${linear(data.a, data.b)}`} />
          </p>
          <p>Auf dessen Ergebnis wird die äußere Funktion angewendet:</p>
          <p>
            <InlineMath math={`v(z)=${outer(data.readKind, 'z', data.n)}`} />
          </p>
          <p>
            <strong>
              <InlineMath
                math={`\\boxed{v(u(x))=${outer(data.readKind, linear(data.a, data.b), data.n)}}`}
              />
            </strong>
          </p>
          {domain(data.readKind, linear(data.a, data.b)) && (
            <p>
              Definitionsbedingung:{' '}
              <InlineMath
                math={domain(data.readKind, linear(data.a, data.b))!}
              />
              .
            </p>
          )}
        </>
      ),
    },
    {
      task: ({ data }) => (
        <>
          <p>Gegeben sind die Funktionen</p>
          <p>
            <InlineMath
              math={`g(x)=${outer(data.composeKind, 'x', data.n)},\\qquad h(x)=${linear(data.c, data.d)}`}
            />
            .
          </p>
          <p>
            Bilden Sie <InlineMath math="g(h(x))" /> und{' '}
            <InlineMath math="h(g(x))" />.
          </p>
        </>
      ),
      solution: ({ data }) => (
        <>
          <p>
            Für <InlineMath math="g(h(x))" /> wird jedes x in g durch den
            vollständigen Term von h ersetzt:
          </p>
          <p>
            <strong>
              <InlineMath
                math={`\\boxed{g(h(x))=${outer(data.composeKind, linear(data.c, data.d), data.n)}}`}
              />
            </strong>
          </p>
          <p>
            Für <InlineMath math="h(g(x))" /> wird x in h durch den
            vollständigen Term von g ersetzt:
          </p>
          <p>
            <strong>
              <InlineMath
                math={`\\boxed{h(g(x))=${pp(data.c)}\\cdot ${outer(data.composeKind, 'x', data.n)}${data.d > 0 ? '+' : ''}${pp(data.d)}}`}
              />
            </strong>
          </p>
          {domain(data.composeKind, linear(data.c, data.d)) && (
            <p>
              Bei <InlineMath math="g(h(x))" /> muss{' '}
              <InlineMath
                math={domain(data.composeKind, linear(data.c, data.d))!}
              />{' '}
              gelten, bei <InlineMath math="h(g(x))" /> entsprechend{' '}
              <InlineMath math={domain(data.composeKind, 'x')!} />.
            </p>
          )}
          <p>
            Die Reihenfolge der Verkettung ist im Allgemeinen nicht
            vertauschbar.
          </p>
        </>
      ),
    },
  ],
}
