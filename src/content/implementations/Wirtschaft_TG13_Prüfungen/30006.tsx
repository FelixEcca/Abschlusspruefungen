import { Exercise } from '@/data/types'

interface DATA {
  sum: number // Darlehenssumme in EUR
  years: number
  rate: number // Nominalzinssatz in % p. a.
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

// Tilgungsplan: gleichbleibende Annuität, im letzten Jahr wird die Restschuld getilgt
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

function firstRepay(d: DATA) {
  return plan(d)[0].repay
}

const cell = 'border px-1.5 py-1 text-right'
const head = 'border px-1.5 py-1 text-center font-semibold'

function Plan({ data, filled }: { data: DATA; filled?: boolean }) {
  const rows = plan(data)
  const show = (x: number) => (filled ? eur(x) : '')
  const total = (k: 'interest' | 'repay' | 'total') =>
    round2(rows.reduce((s, r) => s + r[k], 0))
  return (
    <div className="my-3 overflow-x-auto">
      <table className="text-xs">
        <tbody>
          <tr>
            <td className={head}>Jahr</td>
            <td className={head}>Darlehenssumme Jahresanfang in EUR</td>
            <td className={head}>Darlehenssumme am Jahresende in EUR</td>
            <td className={head}>Zinsen in EUR</td>
            <td className={head}>Tilgung in EUR</td>
            <td className={head}>Liquiditäts&shy;belastung in EUR</td>
          </tr>
          {rows.map(r => (
            <tr key={r.year}>
              <td className="border px-1.5 py-1 text-center">{r.year}</td>
              <td className={cell}>{show(r.start)}</td>
              <td className={cell}>{show(r.end)}</td>
              <td className={cell}>{show(r.interest)}</td>
              <td className={cell}>{show(r.repay)}</td>
              <td className={cell}>{show(r.total)}</td>
            </tr>
          ))}
          <tr>
            <td className={`${head} text-right`} colSpan={3}>
              Summe
            </td>
            <td className={`${cell} font-bold`}>{show(total('interest'))}</td>
            <td className={`${cell} font-bold`}>{show(total('repay'))}</td>
            <td className={`${cell} font-bold`}>{show(total('total'))}</td>
          </tr>
        </tbody>
      </table>
    </div>
  )
}

export const exercise30006: Exercise<DATA> = {
  title: 'Finanzierung',
  source: '2023/2024 NP · BPE Unternehmensführung und Unternehmensfinanzierung',
  useCalculator: true,
  duration: 12,
  test: { answer: 'work', input: 'camera' },
  originalData: { sum: 9000, years: 3, rate: 3.5 },
  generator: rng => ({
    sum: rng.randomIntBetween(5000, 20000, 500),
    years: rng.randomIntBetween(3, 4),
    rate: rng.randomItemFromArray([2.5, 3, 3.5, 4, 4.5, 5, 5.5, 6]),
  }),
  intro: ({ data }) => (
    <p>
      Die Hausbank macht Paula Wendt und Emil Roth ein Finanzierungsangebot in
      Höhe von {eur(data.sum)} EUR. Die Laufzeit des Annuitätendarlehens beträgt{' '}
      {data.years} Jahre zu einem Nominalzinssatz von {percent(data.rate)} % p.
      a. Im ersten Jahr sollen {eur(firstRepay(data))} EUR des Kredits getilgt
      werden.
    </p>
  ),
  tasks: [
    {
      task: ({ data }) => (
        <>
          <p>Berechnen Sie die Werte im Tilgungsplan.</p>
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
              <strong>Jahr 1:</strong> Zinsen = {eur(data.sum)} EUR ·{' '}
              {percent(data.rate)} % = {eur(rows[0].interest)} EUR. Zusammen mit
              der Tilgung ergibt sich die Annuität: {eur(rows[0].interest)} EUR
              + {eur(rows[0].repay)} EUR = {eur(a)} EUR.
            </p>
            <p>
              <strong>Folgejahre:</strong> Die Annuität (Liquiditätsbelastung)
              bleibt gleich. Die Zinsen werden von der Restschuld berechnet, die
              Tilgung ist der Rest: Tilgung = Annuität − Zinsen.
            </p>
            <Plan data={data} filled />
            {last.total !== a && (
              <p className="text-sm text-gray-600">
                Durch das Runden auf Cent weicht die letzte Rate um{' '}
                {eur(Math.abs(round2(a - last.total)))} EUR ab, damit die
                Restschuld genau 0,00 EUR wird. Auch eine Rechnung mit der
                vollen Annuität von {eur(a)} EUR im letzten Jahr ist richtig.
              </p>
            )}
          </>
        )
      },
    },
  ],
}
