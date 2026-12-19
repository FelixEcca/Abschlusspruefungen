import { Exercise } from '@/data/types'

interface DATA {
  sum: number
  years: number
  rate: number
}

function eur(x: number) {
  return x.toLocaleString('de-DE', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
}

function percent(x: number) {
  return x.toLocaleString('de-DE', { maximumFractionDigits: 2 })
}

function round2(x: number) {
  return Math.round(x * 100 + 1e-9) / 100
}

function annuity(d: DATA) {
  const q = 1 + d.rate / 100
  return round2((d.sum * q ** d.years * (q - 1)) / (q ** d.years - 1))
}

function plan(d: DATA) {
  const a = annuity(d)
  let start = d.sum
  return Array.from({ length: d.years }, (_, i) => {
    const interest = round2((start * d.rate) / 100)
    const repay = i === d.years - 1 ? start : round2(a - interest)
    const row = {
      year: i + 1,
      start,
      end: round2(start - repay),
      interest,
      repay,
      total: round2(interest + repay),
    }
    start = row.end
    return row
  })
}

const cell = 'border px-1.5 py-1 text-right'
const head = 'border px-1.5 py-1 text-center font-semibold'

function Plan({ data, filled }: { data: DATA; filled?: boolean }) {
  const rows = plan(data)
  const show = (x: number) => (filled ? eur(x) : '')
  return (
    <div className="my-3 overflow-x-auto">
      <table className="text-xs">
        <tbody>
          <tr>
            <td className={head}>Jahr</td>
            <td className={head}>Restschuld Jahresanfang in EUR</td>
            <td className={head}>Zinsen in EUR</td>
            <td className={head}>Tilgung in EUR</td>
            <td className={head}>Annuität in EUR</td>
            <td className={head}>Restschuld Jahresende in EUR</td>
          </tr>
          {rows.map(r => (
            <tr key={r.year}>
              <td className="border px-1.5 py-1 text-center">{r.year}</td>
              <td className={cell}>{show(r.start)}</td>
              <td className={cell}>{show(r.interest)}</td>
              <td className={cell}>{show(r.repay)}</td>
              <td className={cell}>{show(r.total)}</td>
              <td className={cell}>{show(r.end)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export const exercise30106: Exercise<DATA> = {
  title: 'Tilgungsplan für ein Annuitätendarlehen erstellen',
  useCalculator: true,
  duration: 10,
  test: { answer: 'work', input: 'camera' },
  originalData: { sum: 12000, years: 3, rate: 4 },
  generator: rng => ({
    sum: rng.randomIntBetween(4000, 24000, 500),
    years: rng.randomIntBetween(3, 4),
    rate: rng.randomItemFromArray([2.5, 3, 3.5, 4, 4.5, 5, 5.5, 6]),
  }),
  intro: ({ data }) => (
    <p>
      Ein Annuitätendarlehen über {eur(data.sum)} € hat eine Laufzeit von{' '}
      {data.years} Jahren und einen Zinssatz von {percent(data.rate)} % p. a. Im
      ersten Jahr werden {eur(plan(data)[0].repay)} € getilgt.
    </p>
  ),
  tasks: [
    {
      task: () => (
        <p>
          Berechnen Sie die Zinsen im ersten Jahr und die Annuität (jährlich
          gleiche Zahlung aus Zinsen und Tilgung).
        </p>
      ),
      solution: ({ data }) => {
        const r = plan(data)[0]
        return (
          <>
            <p>
              Zinsen = {eur(data.sum)} € · {percent(data.rate)} % ={' '}
              {eur(r.interest)} €
            </p>
            <p>
              <strong>
                Annuität = Zinsen + Tilgung = {eur(r.interest)} € +{' '}
                {eur(r.repay)} € = {eur(annuity(data))} €
              </strong>
            </p>
          </>
        )
      },
    },
    {
      task: ({ data }) => (
        <>
          <p>Vervollständigen Sie den Tilgungsplan.</p>
          <Plan data={data} />
        </>
      ),
      solution: ({ data }) => {
        const rows = plan(data)
        const a = annuity(data)
        const last = rows[rows.length - 1]
        return (
          <>
            <p>
              Die Annuität bleibt gleich. In jedem Jahr gilt: Zinsen von der
              Restschuld berechnen, dann Tilgung = Annuität − Zinsen. Weil die
              Zinsen sinken, steigt die Tilgung.
            </p>
            <Plan data={data} filled />
            {last.total !== a && (
              <p className="text-sm text-gray-600">
                Im letzten Jahr wird genau die Restschuld getilgt. Durch das
                Runden weicht die letzte Annuität deshalb um{' '}
                {eur(Math.abs(round2(a - last.total)))} € ab.
              </p>
            )}
          </>
        )
      },
    },
  ],
}
