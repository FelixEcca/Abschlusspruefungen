import { Exercise } from '@/data/types'

interface DATA {
  items: { bp: number; hkz: number; gewinn: number }[]
}

function eur(x: number) {
  return x.toLocaleString('de-DE', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
}

function round2(x: number) {
  return Math.round(x * 100 + 1e-9) / 100
}

function calc({ bp, hkz, gewinn }: DATA['items'][number]) {
  const value = bp / 100
  const hk = round2((value * hkz) / 100)
  const sk = round2(value + hk)
  const g = round2((sk * gewinn) / 100)
  return { value, hk, sk, g, bvp: round2(sk + g) }
}

export const exercise30102: Exercise<DATA> = {
  title: 'Handlungskosten und Gewinn aufschlagen',
  useCalculator: true,
  duration: 6,
  test: { answer: 'value', input: 'scribble' },
  originalData: {
    items: [
      { bp: 3930, hkz: 60, gewinn: 20 },
      { bp: 638, hkz: 40, gewinn: 30 },
      { bp: 12475, hkz: 35, gewinn: 15 },
    ],
  },
  generator: rng => ({
    items: [
      [500, 2000],
      [2000, 8000],
      [8000, 30000],
    ].map(([lo, hi]) => ({
      bp: rng.randomIntBetween(lo, hi, 5),
      hkz: rng.randomItemFromArray([25, 30, 35, 40, 50, 60, 70]),
      gewinn: rng.randomItemFromArray([10, 15, 20, 25, 30]),
    })),
  }),
  intro: () => (
    <p>
      Berechnen Sie jeweils die Selbstkosten und den Barverkaufspreis. Die
      Handlungskosten werden vom Bezugspreis berechnet, der Gewinn von den
      Selbstkosten.
    </p>
  ),
  tasks: [0, 1, 2].map(index => ({
    task: ({ data }) => {
      const it = data.items[index]
      return (
        <p>
          Bezugspreis {eur(it.bp / 100)} €, Handlungskostenzuschlagssatz{' '}
          {it.hkz} %, Gewinnzuschlagssatz {it.gewinn} %.
        </p>
      )
    },
    solution: ({ data }) => {
      const it = data.items[index]
      const c = calc(it)
      return (
        <table className="my-3 text-sm">
          <tbody>
            {[
              ['Bezugspreis', c.value, ''],
              ['+ Handlungskosten', c.hk, `${eur(c.value)} € · ${it.hkz} %`],
              ['= Selbstkosten', c.sk, ''],
              ['+ Gewinn', c.g, `${eur(c.sk)} € · ${it.gewinn} %`],
              ['= Barverkaufspreis', c.bvp, ''],
            ].map(([label, value, how], i) => (
              <tr
                key={label as string}
                className={i === 2 || i === 4 ? 'font-bold' : ''}
              >
                <td className="border px-2 py-1">{label}</td>
                <td className="border px-2 py-1 text-right">
                  {eur(value as number)} €
                </td>
                <td className="px-2 py-1 text-xs text-gray-600">{how}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )
    },
  })),
}
