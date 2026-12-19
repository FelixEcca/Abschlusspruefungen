import { Exercise } from '@/data/types'

interface DATA {
  items: { lep: number; rabatt: number; skonto: number }[]
}

const goods = ['Rucksack', 'Kaffeemühle', 'Bürostuhl']

function eur(x: number) {
  return x.toLocaleString('de-DE', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
}

function round2(x: number) {
  return Math.round(x * 100 + 1e-9) / 100
}

function calc({ lep, rabatt, skonto }: DATA['items'][number]) {
  const r = round2((lep * rabatt) / 100)
  const zep = round2(lep - r)
  const s = round2((zep * skonto) / 100)
  return { r, zep, s, bep: round2(zep - s) }
}

export const exercise30100: Exercise<DATA> = {
  title: 'Liefererrabatt und Liefererskonto abziehen',
  useCalculator: true,
  duration: 6,
  test: { answer: 'value', input: 'scribble' },
  originalData: {
    items: [
      { lep: 50, rabatt: 30, skonto: 2 },
      { lep: 84, rabatt: 15, skonto: 3 },
      { lep: 249, rabatt: 20, skonto: 2 },
    ],
  },
  generator: rng => ({
    items: [
      [20, 99],
      [40, 160],
      [150, 480],
    ].map(([lo, hi]) => ({
      lep: rng.randomIntBetween(lo, hi),
      rabatt: rng.randomItemFromArray([5, 10, 12, 15, 20, 25, 30]),
      skonto: rng.randomItemFromArray([2, 3]),
    })),
  }),
  intro: () => (
    <p>
      Berechnen Sie jeweils den Zieleinkaufspreis und den Bareinkaufspreis.
      Rabatt wird vom Listeneinkaufspreis abgezogen, Skonto vom
      Zieleinkaufspreis.
    </p>
  ),
  tasks: [0, 1, 2].map(index => ({
    task: ({ data }) => {
      const it = data.items[index]
      return (
        <p>
          {goods[index]}: Listeneinkaufspreis {eur(it.lep)} €, Liefererrabatt{' '}
          {it.rabatt} %, Liefererskonto {it.skonto} %.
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
              ['Listeneinkaufspreis', eur(it.lep), ''],
              [
                '− Liefererrabatt',
                eur(c.r),
                `${eur(it.lep)} € · ${it.rabatt} %`,
              ],
              ['= Zieleinkaufspreis', eur(c.zep), ''],
              [
                '− Liefererskonto',
                eur(c.s),
                `${eur(c.zep)} € · ${it.skonto} %`,
              ],
              ['= Bareinkaufspreis', eur(c.bep), ''],
            ].map(([label, value, how], i) => (
              <tr
                key={label}
                className={i % 2 === 0 && i > 0 ? 'font-bold' : ''}
              >
                <td className="border px-2 py-1">{label}</td>
                <td className="border px-2 py-1 text-right">{value} €</td>
                <td className="px-2 py-1 text-xs text-gray-600">{how}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )
    },
  })),
}
