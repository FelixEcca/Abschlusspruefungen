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

function plan(d: DATA) {
  const z = round2((d.sum * d.rate) / 100)
  return Array.from({ length: d.years }, (_, i) => {
    const repay = i === d.years - 1 ? d.sum : 0
    return {
      year: i + 1,
      start: d.sum,
      repay,
      interest: z,
      total: round2(repay + z),
    }
  })
}

const cell = 'border px-1.5 py-1 text-right'
const head = 'border px-1.5 py-1 text-center font-semibold'

function Plan({ data, filled }: { data: DATA; filled?: boolean }) {
  const rows = plan(data)
  const show = (x: number) => (filled ? eur(x) : '')
  const sum = (k: 'repay' | 'interest' | 'total') =>
    round2(rows.reduce((s, r) => s + r[k], 0))
  return (
    <div className="my-3 overflow-x-auto">
      <table className="text-xs">
        <tbody>
          <tr>
            <td className={head}>Jahr</td>
            <td className={head}>Darlehenssumme am Jahresanfang in EUR</td>
            <td className={head}>Tilgung in EUR</td>
            <td className={head}>Zinsen in EUR</td>
            <td className={head}>Liquiditäts&shy;belastung in EUR</td>
          </tr>
          {rows.map(r => (
            <tr key={r.year}>
              <td className="border px-1.5 py-1 text-center">{r.year}</td>
              <td className={cell}>{show(r.start)}</td>
              <td className={cell}>{show(r.repay)}</td>
              <td className={cell}>{show(r.interest)}</td>
              <td className={cell}>{show(r.total)}</td>
            </tr>
          ))}
          <tr>
            <td className={`${head} text-right`} colSpan={2}>
              Summe
            </td>
            <td className={`${cell} font-bold`}>{show(sum('repay'))}</td>
            <td className={`${cell} font-bold`}>{show(sum('interest'))}</td>
            <td className={`${cell} font-bold`}>{show(sum('total'))}</td>
          </tr>
        </tbody>
      </table>
    </div>
  )
}

export const exercise30105: Exercise<DATA> = {
  title: 'Tilgungsplan für ein Fälligkeitsdarlehen erstellen',
  useCalculator: true,
  duration: 6,
  test: { answer: 'work', input: 'camera' },
  originalData: { sum: 80000, years: 4, rate: 4.5 },
  generator: rng => ({
    sum: rng.randomIntBetween(10, 50) * 5000,
    years: rng.randomIntBetween(3, 5),
    rate: rng.randomItemFromArray([2.5, 3, 3.5, 4, 4.5, 5, 5.5, 6, 6.5]),
  }),
  intro: ({ data }) => (
    <p>
      Ein Unternehmen nimmt ein Fälligkeitsdarlehen (Festdarlehen) über{' '}
      {eur(data.sum)} € auf. Laufzeit: {data.years} Jahre, Zinssatz:{' '}
      {percent(data.rate)} % p. a., Auszahlung 100 %.
    </p>
  ),
  tasks: [
    {
      task: ({ data }) => (
        <>
          <p>Erstellen Sie den Tilgungsplan.</p>
          <Plan data={data} />
        </>
      ),
      solution: ({ data }) => (
        <>
          <ul className="list-disc pl-6">
            <li>
              Getilgt wird erst am Ende der Laufzeit, in einer Summe. Bis dahin
              ist die Tilgung 0,00 €.
            </li>
            <li>
              Die Zinsen bleiben gleich, weil die Schuld nicht sinkt:{' '}
              {eur(data.sum)} € · {percent(data.rate)} % ={' '}
              {eur(plan(data)[0].interest)} €
            </li>
          </ul>
          <Plan data={data} filled />
          <p className="text-sm text-gray-600">
            Im letzten Jahr ist die Liquiditätsbelastung sehr hoch, weil die
            ganze Darlehenssumme auf einmal fällig wird.
          </p>
        </>
      ),
    },
  ],
}
