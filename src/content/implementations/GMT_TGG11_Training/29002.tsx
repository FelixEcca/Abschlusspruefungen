import { Exercise } from '@/data/types'
import { pp } from '@/helper/pretty-print'
import { BlockMath, InlineMath } from 'react-katex'

interface DATA {
  values: number[]
}

const digits = '0123456789ABCDEF'

function hex(n: number) {
  return n.toString(16).toUpperCase()
}

// LaTeX-Zahl: Tausender mit schmalem Leerzeichen, Dezimalkomma ohne Abstand
function num(n: number) {
  const s = Math.abs(n).toLocaleString('de-DE', { maximumFractionDigits: 7 })
  return (n < 0 ? '−' : '') + s.replace(/,/g, '{,}').replace(/\./g, '\\,')
}

function HexTable({ value }: { value: number }) {
  const h = hex(value)
  const powers = h.split('').map((_, i) => h.length - 1 - i)
  return (
    <table className="my-3 text-sm">
      <tbody>
        <tr>
          {powers.map(p => (
            <td key={p} className="border px-3 py-1 text-center">
              <InlineMath math={`16^${p}`} />
            </td>
          ))}
        </tr>
        <tr>
          {powers.map(p => (
            <td key={p} className="border px-3 py-1 text-center">
              {pp(16 ** p)}
            </td>
          ))}
        </tr>
        <tr>
          {h.split('').map((d, i) => (
            <td key={i} className="border px-3 py-1 text-center font-bold">
              {d}
              {digits.indexOf(d) > 9 && (
                <span className="font-normal text-gray-600">
                  {' '}
                  ({digits.indexOf(d)})
                </span>
              )}
            </td>
          ))}
        </tr>
      </tbody>
    </table>
  )
}

export const exercise29002: Exercise<DATA> = {
  title: 'Hexadezimalzahlen in Dezimalzahlen umwandeln',
  useCalculator: true,
  duration: 7,
  test: { answer: 'value', input: 'scribble' },
  originalData: { values: [0x2c, 0x3b7, 0x1af8] },
  generator: rng => ({
    values: [
      rng.randomIntBetween(0x10, 0xff),
      rng.randomIntBetween(0x100, 0xfff),
      rng.randomIntBetween(0x1000, 0xffff),
    ],
  }),
  // Mindestens eine Ziffer A bis F, damit die Buchstaben geübt werden.
  constraint: ({ data }) => data.values.every(v => /[A-F]/.test(hex(v))),
  intro: () => (
    <>
      <p>Wandeln Sie die Hexadezimalzahlen jeweils in eine Dezimalzahl um.</p>
      <p>Zur Erinnerung: A = 10, B = 11, C = 12, D = 13, E = 14, F = 15.</p>
    </>
  ),
  tasks: [0, 1, 2].map(index => ({
    task: ({ data }) => (
      <BlockMath math={`\\text{${hex(data.values[index])}}_{\\text{hex}}`} />
    ),
    solution: ({ data }) => {
      const v = data.values[index]
      const h = hex(v)
      const terms = h
        .split('')
        .map(
          (d, i) =>
            `${digits.indexOf(d)}\\cdot ${num(16 ** (h.length - 1 - i))}`,
        )
      return (
        <>
          <p>
            Die Stellenwerte sind Potenzen von 16. Schreiben Sie jede Ziffer
            unter ihren Stellenwert, Buchstaben als Zahl:
          </p>
          <HexTable value={v} />
          <p>
            Multiplizieren Sie jede Ziffer mit ihrem Stellenwert und addieren
            Sie:
          </p>
          <BlockMath
            math={`${terms.join('+')}=\\boxed{${num(v)}_{\\text{dez}}}`}
          />
        </>
      )
    },
  })),
}
