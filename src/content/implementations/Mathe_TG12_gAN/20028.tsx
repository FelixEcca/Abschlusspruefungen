import type { Exercise } from '@/data/types'
import { BlockMath, InlineMath } from 'react-katex'

interface DATA {
  form: 'parabel' | 'kubisch' | 'exponential'
  a: number
  b: number
  c: number
  x0: number
}

const signed = (n: number) => (n === 0 ? '' : n > 0 ? `+${n}` : String(n))
const coefficient = (n: number) => (n === 1 ? '' : n === -1 ? '-' : String(n))

function terms(data: DATA) {
  const { form, a, b, c, x0 } = data
  const potenz = form === 'kubisch' ? 3 : 2
  const grundterm = form === 'exponential' ? 'e^x' : `x^${potenz}`
  const grundableitung =
    form === 'exponential'
      ? `${coefficient(a)}e^x`
      : potenz === 3
        ? `${3 * a}x^2`
        : `${2 * a}x`
  const linear = b ? `${b > 0 ? '+' : '-'}${coefficient(Math.abs(b))}x` : ''
  return {
    f: `${coefficient(a)}${grundterm}${linear}${signed(c)}`,
    df: `${grundableitung}${signed(b)}`,
    y0: (form === 'exponential' ? a : a * x0 ** potenz) + b * x0 + c,
    slope: (form === 'exponential' ? a : a * potenz * x0 ** (potenz - 1)) + b,
    shift: x0 === 0 ? 'x' : `(x${signed(-x0)})`,
  }
}

export const exercise20028: Exercise<DATA> = {
  title: 'Tangente und Normale an einer Stelle bestimmen',
  useCalculator: false,
  duration: 8,
  test: { answer: 'work', input: 'camera' },
  generator(rng) {
    const form = rng.randomItemFromArray<DATA['form']>([
      'parabel',
      'kubisch',
      'exponential',
    ])
    const a = rng.randomItemFromArray([-2, -1, 1, 2])
    const x0 = form === 'exponential' ? 0 : rng.randomIntBetween(-2, 2)
    const slope = rng.randomIntBetween(-5, 5)
    const grundsteigung =
      form === 'exponential'
        ? a
        : form === 'kubisch'
          ? 3 * a * x0 ** 2
          : 2 * a * x0
    return {
      form,
      a,
      b: slope - grundsteigung,
      c: rng.randomIntBetween(-3, 3),
      x0,
    }
  },
  intro: ({ data }) => (
    <p>
      Gegeben ist <InlineMath math={`f(x)=${terms(data).f}`} />. Betrachtet wird
      die Stelle <InlineMath math={`x_0=${data.x0}`} />.
    </p>
  ),
  tasks: [
    {
      task: () => (
        <p>
          Bestimmen Sie die Gleichung der Tangente <InlineMath math="g_t" /> an
          den Graphen von <InlineMath math="f" /> an dieser Stelle.
        </p>
      ),
      solution({ data }) {
        const { df, y0, slope, shift } = terms(data)
        const tangent =
          slope === 0
            ? String(y0)
            : `${coefficient(slope)}${shift}${signed(y0)}`
        return (
          <>
            <p>
              Sie brauchen den Funktionswert und die Ableitung an der Stelle:
            </p>
            <BlockMath
              math={String.raw`\begin{aligned}
                f(${data.x0})&=${y0}\\
                f'(x)&=${df}\\
                f'(${data.x0})&=${slope}
              \end{aligned}`}
            />
            <p>Setzen Sie beides in die Tangentenformel ein:</p>
            <BlockMath
              math={String.raw`\begin{aligned}
                g_t(x)&=f'(x_0)\cdot(x-x_0)+f(x_0)\\
                g_t(x)&=${slope}\cdot ${shift}${signed(y0)}\\
                g_t(x)&=\boxed{${tangent}}
              \end{aligned}`}
            />
          </>
        )
      },
    },
    {
      task: () => (
        <p>
          Bestimmen Sie die Gleichung der Normalen <InlineMath math="g_n" /> an
          derselben Stelle.
        </p>
      ),
      solution({ data }) {
        const { slope, shift, y0 } = terms(data)
        if (slope === 0) {
          return (
            <>
              <p>
                Die Tangente ist waagerecht. Die Normale steht senkrecht darauf
                und verläuft durch{' '}
                <InlineMath math={`P(${data.x0}\\mid ${y0})`} />.
              </p>
              <BlockMath math={String.raw`\boxed{x=${data.x0}}`} />
            </>
          )
        }
        const normal =
          Math.abs(slope) === 1
            ? String(-slope)
            : String.raw`${slope > 0 ? '-' : ''}\frac{1}{${Math.abs(slope)}}`
        const normalTerm = Math.abs(slope) === 1 ? coefficient(-slope) : normal
        return (
          <>
            <p>
              Die Normale steht senkrecht zur Tangente. Mit{' '}
              <InlineMath math={`f(${data.x0})=${y0}`} /> und{' '}
              <InlineMath math={`f'(${data.x0})=${slope}`} /> aus a) setzen Sie
              in die Normalenformel ein:
            </p>
            <BlockMath
              math={String.raw`\begin{aligned}
                g_n(x)&=-\frac{1}{f'(x_0)}\cdot(x-x_0)+f(x_0)\\
                g_n(x)&=-\frac{1}{${slope < 0 ? `(${slope})` : slope}}\cdot ${shift}${signed(y0)}\\
                g_n(x)&=\boxed{${normalTerm}${shift}${signed(y0)}}
              \end{aligned}`}
            />
          </>
        )
      },
    },
  ],
}
