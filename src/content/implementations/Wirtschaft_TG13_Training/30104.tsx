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
  const repay = round2(d.sum / d.years)
  return Array.from({ length: d.years }, (_, i) => {
    const start = round2(d.sum - i * repay)
    const r = i === d.years - 1 ? start : repay
    const z = round2((start * d.rate) / 100)
    return { year: i + 1, start, repay: r, interest: z, total: round2(r + z) }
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
            <td className={head}>Restschuld am Jahresanfang in EUR</td>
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

export const exercise30104: Exercise<DATA> = {
  title: 'Tilgungsplan für ein Ratendarlehen erstellen',
  useCalculator: true,
  duration: 8,
  test: { answer: 'work', input: 'camera' },
  originalData: { sum: 60000, years: 4, rate: 4 },
  generator: rng => ({
    sum: rng.randomIntBetween(12, 60) * 2500,
    years: rng.randomIntBetween(3, 5),
    rate: rng.randomItemFromArray([2.5, 3, 3.5, 4, 4.5, 5, 5.5, 6, 6.5]),
  }),
  intro: ({ data }) => (
    <p>
      Ein Unternehmen nimmt ein Ratendarlehen (Abzahlungsdarlehen) über{' '}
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
      solution: ({ data }) => {
        const rows = plan(data)
        return (
          <>
            <ul className="list-disc pl-6">
              <li>
                Tilgung jedes Jahr gleich: {eur(data.sum)} € : {data.years} ={' '}
                {eur(rows[0].repay)} €
              </li>
              <li>
                Zinsen = Restschuld am Jahresanfang · {percent(data.rate)} %, z.
                B. im 2. Jahr: {eur(rows[1].start)} € · {percent(data.rate)} % ={' '}
                {eur(rows[1].interest)} €
              </li>
              <li>Liquiditätsbelastung = Tilgung + Zinsen</li>
            </ul>
            <Plan data={data} filled />
            <p className="text-sm text-gray-600">
              Weil die Restschuld sinkt, sinken auch Zinsen und
              Liquiditätsbelastung von Jahr zu Jahr.
            </p>
          </>
        )
      },
    },
  ],
}
