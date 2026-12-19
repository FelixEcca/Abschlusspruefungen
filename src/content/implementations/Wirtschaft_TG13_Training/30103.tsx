import { Exercise } from '@/data/types'

interface DATA {
  items: { bvp: number; skonto: number; rabatt: number }[]
}

function eur(x: number) {
  return x.toLocaleString('de-DE', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
}

function share(p: number) {
  return (p / 100).toLocaleString('de-DE', { maximumFractionDigits: 4 })
}

function round2(x: number) {
  return Math.round(x * 100 + 1e-9) / 100
}

function calc({ bvp, skonto, rabatt }: DATA['items'][number]) {
  const value = bvp / 100
  const zvp = round2(value / (1 - skonto / 100))
  const lvp = round2(zvp / (1 - rabatt / 100))
  return { value, zvp, ks: round2(zvp - value), lvp, kr: round2(lvp - zvp) }
}

export const exercise30103: Exercise<DATA> = {
  title: 'Kundenskonto und Kundenrabatt einrechnen',
  useCalculator: true,
  duration: 7,
  test: { answer: 'value', input: 'scribble' },
  originalData: {
    items: [
      { bvp: 7546, skonto: 2, rabatt: 12 },
      { bvp: 4900, skonto: 2, rabatt: 10 },
      { bvp: 18430, skonto: 3, rabatt: 20 },
    ],
  },
  generator: rng => ({
    items: [
      [1000, 5000],
      [5000, 15000],
      [15000, 60000],
    ].map(([lo, hi]) => ({
      bvp: rng.randomIntBetween(lo, hi, 10),
      skonto: rng.randomItemFromArray([2, 3]),
      rabatt: rng.randomItemFromArray([5, 10, 12, 15, 20, 25]),
    })),
  }),
  intro: () => (
    <>
      <p>
        Berechnen Sie jeweils den Zielverkaufspreis und den Listenverkaufspreis.
      </p>
      <p>
        Achtung: Kundenskonto und Kundenrabatt werden vom Kunden später vom
        höheren Preis abgezogen. Der Barverkaufspreis entspricht also nur z. B.
        98 % des Zielverkaufspreises. Deshalb wird hier geteilt und nicht
        multipliziert.
      </p>
    </>
  ),
  tasks: [0, 1, 2].map(index => ({
    task: ({ data }) => {
      const it = data.items[index]
      return (
        <p>
          Barverkaufspreis {eur(it.bvp / 100)} €, Kundenskonto {it.skonto} %,
          Kundenrabatt {it.rabatt} %.
        </p>
      )
    },
    solution: ({ data }) => {
      const it = data.items[index]
      const c = calc(it)
      return (
        <>
          <p>
            Zielverkaufspreis = {eur(c.value)} € : {share(100 - it.skonto)} ={' '}
            {eur(c.zvp)} €
          </p>
          <p>
            Listenverkaufspreis = {eur(c.zvp)} € : {share(100 - it.rabatt)} ={' '}
            {eur(c.lvp)} €
          </p>
          <table className="my-3 text-sm">
            <tbody>
              {[
                ['Barverkaufspreis', c.value],
                [`+ Kundenskonto (${it.skonto} %)`, c.ks],
                ['= Zielverkaufspreis', c.zvp],
                [`+ Kundenrabatt (${it.rabatt} %)`, c.kr],
                ['= Listenverkaufspreis (netto)', c.lvp],
              ].map(([label, value], i) => (
                <tr
                  key={label as string}
                  className={i === 4 ? 'bg-green-100 font-bold' : ''}
                >
                  <td className="border px-2 py-1">{label}</td>
                  <td className="border px-2 py-1 text-right">
                    {eur(value as number)} €
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="text-sm text-gray-600">
            Probe: {eur(c.lvp)} € − {it.rabatt} % ≈ {eur(c.zvp)} €, davon −{' '}
            {it.skonto} % ≈ {eur(c.value)} €.
          </p>
        </>
      )
    },
  })),
}
