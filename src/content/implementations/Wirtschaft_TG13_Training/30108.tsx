import { Exercise } from '@/data/types'

interface DATA {
  item: number // Index in items
  price: number // Kaufpreis in EUR
  down: number // Anzahlung in EUR
  rate: number // Monatsrate in Cent
  years: number
  residual: number // Ablösewert in EUR
  credit: number // Gesamtbelastung der Kreditfinanzierung in EUR
}

const items = [
  ['einen Lieferwagen', 'den Lieferwagen'],
  ['eine Kaffeeröstmaschine', 'die Maschine'],
  ['ein Elektroauto', 'das Elektroauto'],
]

function eur(x: number) {
  return x.toLocaleString('de-DE', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
}

function round2(x: number) {
  return Math.round(x * 100 + 1e-9) / 100
}

function rows(d: DATA) {
  const yearly = round2((12 * d.rate) / 100)
  return Array.from({ length: d.years }, (_, i) =>
    i === 0 ? round2(yearly + d.down) : yearly,
  )
}

function total(d: DATA) {
  return round2(rows(d).reduce((s, r) => s + r, 0))
}

export const exercise30108: Exercise<DATA> = {
  title: 'Liquiditätsbelastung beim Leasing berechnen',
  useCalculator: true,
  duration: 9,
  test: { answer: 'work', input: 'camera' },
  originalData: {
    item: 2,
    price: 58320,
    down: 9720,
    rate: 75532,
    years: 3,
    residual: 27191.5,
    credit: 54237.6,
  },
  generator: rng => {
    const price = rng.randomIntBetween(24000, 72000, 600)
    const down = Math.round(price * rng.randomItemFromArray([0.1, 0.15, 0.2]))
    const years = rng.randomIntBetween(2, 4)
    const credit = round2((price * rng.randomIntBetween(105, 112)) / 100 - down)
    return {
      item: rng.randomIntBetween(0, items.length - 1),
      price,
      down,
      rate: Math.round((price * rng.randomIntBetween(110, 160)) / 100),
      years,
      residual: round2((price * rng.randomIntBetween(35, 55)) / 100),
      credit,
    }
  },
  intro: ({ data }) => (
    <p>
      Ein Unternehmen least {items[data.item][0]} (Kaufpreis {eur(data.price)}{' '}
      €). Vereinbart sind eine Anzahlung von {eur(data.down)} € zu Beginn, eine
      monatliche Leasingrate von {eur(data.rate / 100)} € und eine Laufzeit von{' '}
      {data.years} Jahren. Danach kann das Unternehmen {items[data.item][1]} zum
      Ablösewert von {eur(data.residual)} € kaufen.
    </p>
  ),
  tasks: [
    {
      task: () => (
        <p>
          Berechnen Sie die jährliche Liquiditätsbelastung für jedes Jahr der
          Laufzeit und die Summe.
        </p>
      ),
      solution: ({ data }) => {
        const r = rows(data)
        return (
          <>
            <p>
              Jährliche Leasingraten: 12 · {eur(data.rate / 100)} € ={' '}
              {eur(r[1])} €. Im ersten Jahr kommt die Anzahlung dazu.
            </p>
            <table className="my-3 text-sm">
              <tbody>
                {r.map((v, i) => (
                  <tr key={i}>
                    <td className="border px-2 py-1">Jahr {i + 1}</td>
                    <td className="border px-2 py-1 text-right">
                      {eur(v)} €
                      {i === 0 && (
                        <span className="block text-xs text-gray-600">
                          {eur(r[1])} € + {eur(data.down)} €
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
                <tr className="font-bold">
                  <td className="border px-2 py-1">Summe</td>
                  <td className="border px-2 py-1 text-right">
                    {eur(total(data))} €
                  </td>
                </tr>
              </tbody>
            </table>
          </>
        )
      },
    },
    {
      task: ({ data }) => (
        <p>
          Bei einer Kreditfinanzierung beträgt die gesamte Liquiditätsbelastung{' '}
          {eur(data.credit)} €. Vergleichen Sie mit dem Leasing, wenn nach
          Ablauf der Leasingzeit gekauft werden soll.
        </p>
      ),
      solution: ({ data }) => {
        const leasing = round2(total(data) + data.residual)
        const diff = round2(leasing - data.credit)
        return (
          <>
            <p>
              Leasing mit Kauf: {eur(total(data))} € + {eur(data.residual)} € ={' '}
              {eur(leasing)} €
            </p>
            <p>
              <strong>
                {diff > 0
                  ? `Das Leasing ist um ${eur(diff)} € teurer als der Kredit.`
                  : `Das Leasing ist um ${eur(-diff)} € günstiger als der Kredit.`}
              </strong>{' '}
              Dafür ist die Liquiditätsbelastung während der Laufzeit beim
              Leasing meist niedriger, weil der größte Teil erst am Ende mit dem
              Ablösewert gezahlt wird.
            </p>
          </>
        )
      },
    },
  ],
}
