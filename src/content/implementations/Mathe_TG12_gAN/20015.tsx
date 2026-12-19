import { Exercise } from '@/data/types'
import { InlineMath } from 'react-katex'

interface DATA {
  order: number[]
  variable: string
}
const names = [
  'Lineare Funktion',
  'Quadratische Funktion',
  'Kubische Funktion',
  'Sinusfunktion',
  'Kosinusfunktion',
  'e-Funktion',
  'Kehrwertfunktion',
  'Wurzelfunktion',
]

function entry(kind: number, x: string) {
  return [
    [x, '1', 'Die Ableitung von x ist 1.'],
    [`${x}^2`, `2${x}`, 'Der Exponent wird zum Faktor und um eins vermindert.'],
    [
      `${x}^3`,
      `3${x}^2`,
      'Der Exponent wird zum Faktor und um eins vermindert.',
    ],
    [
      `\\sin(${x})`,
      `\\cos(${x})`,
      'Die Ableitung der Sinusfunktion ist die Kosinusfunktion.',
    ],
    [
      `\\cos(${x})`,
      `-\\sin(${x})`,
      'Die Ableitung der Kosinusfunktion ist die negative Sinusfunktion.',
    ],
    [
      `e^{${x}}`,
      `e^{${x}}`,
      'Die e-Funktion bleibt beim Ableiten unverändert.',
    ],
    [
      `\\frac{1}{${x}}`,
      `-\\frac{1}{${x}^2}`,
      'Schreiben Sie den Kehrwert als Potenz mit Exponent −1.',
    ],
    [
      `\\sqrt{${x}}`,
      `\\frac{1}{2\\sqrt{${x}}}`,
      'Schreiben Sie die Wurzel als Potenz mit Exponent 1/2.',
    ],
  ][kind]
}

export const exercise20015: Exercise<DATA> = {
  title: 'Grundfunktionen ableiten',
  useCalculator: false,
  duration: 7,
  test: { answer: 'value', input: 'scribble' },
  originalData: { order: [0, 1, 2, 3, 4, 5, 6, 7], variable: 'x' },
  generator: rng => ({
    order: rng.shuffleArray([0, 1, 2, 3, 4, 5, 6, 7]),
    variable: rng.randomItemFromArray(['x', 't', 'u']),
  }),
  constraint: ({ data }) =>
    ['x', 't', 'u'].includes(data.variable) &&
    data.order.length === 8 &&
    new Set(data.order).size === 8 &&
    data.order.every(v => Number.isInteger(v) && v >= 0 && v < 8),
  intro: () => null,
  tasks: Array.from({ length: 8 }, (_, index) => ({
    task: ({ data }) => {
      const kind = data.order[index]
      return (
        <>
          <p>
            {names[kind]}: Bestimmen Sie die Ableitung nach{' '}
            <InlineMath math={data.variable} />.
          </p>
          <p>
            <InlineMath
              math={`f(${data.variable})=${entry(kind, data.variable)[0]}`}
            />
          </p>
        </>
      )
    },
    solution: ({ data }) => {
      const kind = data.order[index],
        x = data.variable
      const [, derivative, explanation] = entry(kind, x)
      return (
        <>
          <p>{explanation}</p>
          {kind === 6 && (
            <p>
              <InlineMath
                math={`f(${x})=${x}^{-1}\\quad\\Rightarrow\\quad f'(${x})=-1\\cdot ${x}^{-2}`}
              />
            </p>
          )}
          {kind === 7 && (
            <p>
              <InlineMath
                math={`f(${x})=${x}^{\\frac12}\\quad\\Rightarrow\\quad f'(${x})=\\frac12${x}^{-\\frac12}`}
              />
            </p>
          )}
          <p>
            <strong>
              <InlineMath math={`\\boxed{f'(${x})=${derivative}}`} />
            </strong>
          </p>
          {kind === 6 && (
            <p>
              Die Formel gilt für <InlineMath math={`${x}\\ne0`} />.
            </p>
          )}
          {kind === 7 && (
            <p>
              Die Ableitungsformel gilt für <InlineMath math={`${x}>0`} />. Bei
              null ist die Wurzelfunktion nicht mit einer endlichen Ableitung
              differenzierbar.
            </p>
          )}
        </>
      )
    },
  })),
}
