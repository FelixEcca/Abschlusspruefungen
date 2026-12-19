import { Exercise } from '@/data/types'

interface DATA {
  good: number
  base: number // niedrigster Preis in Cent
  step: number // Preisabstand in Cent
  supply: number[] // Menge zum Mindestpreis prices[i]
  demand: number[] // Menge zum Höchstpreis prices[i]
}

const goods = [
  { name: 'Weizen', unit: 'Tonnen', per: 'je Tonne', step: 10 },
  { name: 'Orangensaftkonzentrat', unit: 'Tonnen', per: 'je Tonne', step: 20 },
  { name: 'Kakao', unit: 'Tonnen', per: 'je Tonne', step: 50 },
]

function euro(x: number) {
  return x.toLocaleString('de-DE', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
}

function prices(d: DATA) {
  return [0, 1, 2, 3].map(i => (d.base + d.step * i) / 100)
}

function market(d: DATA) {
  return prices(d).map((p, k) => {
    const s = d.supply.slice(0, k + 1).reduce((a, b) => a + b, 0)
    const n = d.demand.slice(k).reduce((a, b) => a + b, 0)
    return { p, s, n, u: Math.min(s, n) }
  })
}

function best(d: DATA) {
  const rows = market(d)
  const max = Math.max(...rows.map(r => r.u))
  return { rows, max, index: rows.findIndex(r => r.u === max) }
}

const cell = 'border px-1.5 py-1 text-center'

export const exercise30111: Exercise<DATA> = {
  title: 'Gesamtangebot, Gesamtnachfrage und Gleichgewicht bestimmen',
  useCalculator: false,
  duration: 7,
  test: { answer: 'value', input: 'scribble' },
  originalData: {
    good: 0,
    base: 21000,
    step: 1000,
    supply: [20, 30, 20, 10],
    demand: [10, 30, 20, 10],
  },
  generator: rng => {
    const good = rng.randomIntBetween(0, goods.length - 1)
    const q = () => rng.randomIntBetween(1, 6) * 10
    return {
      good,
      base: rng.randomIntBetween(150, 400, 10) * 100,
      step: goods[good].step * 100,
      supply: [q(), q(), q(), q()],
      demand: [q(), q(), q(), q()],
    }
  },
  constraint: ({ data }) => {
    const { rows, max, index } = best(data)
    return (
      rows.filter(r => r.u === max).length === 1 && index >= 1 && index <= 2
    )
  },
  intro: ({ data }) => {
    const g = goods[data.good]
    const p = prices(data)
    return (
      <>
        <p>
          An einer Warenbörse liegen für {g.name} folgende Aufträge vor (Mengen
          in {g.unit}):
        </p>
        <div className="my-3 overflow-x-auto">
          <table className="text-xs">
            <tbody>
              <tr className="font-semibold">
                <td className={cell}>Verkäufer</td>
                <td className={cell}>Mindestpreis {g.per} in €</td>
                <td className={cell}>Menge</td>
                <td className="w-3"></td>
                <td className={cell}>Käufer</td>
                <td className={cell}>Höchstpreis {g.per} in €</td>
                <td className={cell}>Menge</td>
              </tr>
              {[0, 1, 2, 3].map(i => (
                <tr key={i}>
                  <td className={cell}>V{i + 1}</td>
                  <td className={cell}>{euro(p[i])}</td>
                  <td className={cell}>{data.supply[i]}</td>
                  <td></td>
                  <td className={cell}>K{i + 1}</td>
                  <td className={cell}>{euro(p[3 - i])}</td>
                  <td className={cell}>{data.demand[3 - i]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </>
    )
  },
  tasks: [
    {
      task: () => (
        <p>
          Bestimmen Sie für jeden Preis das Gesamtangebot, die Gesamtnachfrage
          und die umsetzbare Menge.
        </p>
      ),
      solution: ({ data }) => {
        const { rows } = best(data)
        return (
          <>
            <ul className="list-disc pl-6 text-sm">
              <li>
                Gesamtangebot: alle Verkäufer, deren Mindestpreis höchstens so
                hoch ist wie der Preis (von oben nach unten aufaddieren).
              </li>
              <li>
                Gesamtnachfrage: alle Käufer, deren Höchstpreis mindestens so
                hoch ist wie der Preis.
              </li>
              <li>Umsetzbar ist die kleinere der beiden Mengen.</li>
            </ul>
            <div className="my-3 overflow-x-auto">
              <table className="text-xs">
                <tbody>
                  <tr className="font-semibold">
                    <td className={cell}>Preis in €</td>
                    <td className={cell}>Gesamtangebot</td>
                    <td className={cell}>Gesamtnachfrage</td>
                    <td className={cell}>umsetzbar</td>
                  </tr>
                  {rows.map(r => (
                    <tr key={r.p}>
                      <td className={cell}>{euro(r.p)}</td>
                      <td className={cell}>{r.s}</td>
                      <td className={cell}>{r.n}</td>
                      <td className={cell}>{r.u}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )
      },
    },
    {
      task: () => (
        <p>Geben Sie den Gleichgewichtspreis und die Gleichgewichtsmenge an.</p>
      ),
      solution: ({ data }) => {
        const { rows, index } = best(data)
        const g = goods[data.good]
        return (
          <p>
            Beim Gleichgewichtspreis wird die größte Menge umgesetzt:{' '}
            <strong>
              {euro(rows[index].p)} € {g.per}, {rows[index].u} {g.unit}.
            </strong>
          </p>
        )
      },
    },
  ],
}
