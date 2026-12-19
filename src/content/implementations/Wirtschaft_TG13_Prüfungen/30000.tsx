import { Exercise } from '@/data/types'

interface DATA {
  sum: number // Darlehenssumme in EUR
  years: number
  rate: number // Zinssatz in % p. a.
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

type Row = { year: number; start: number; repay: number; interest: number }

function installment(d: DATA): Row[] {
  const repay = round2(d.sum / d.years)
  return Array.from({ length: d.years }, (_, i) => {
    const start = round2(d.sum - i * repay)
    return {
      year: i + 1,
      start,
      repay: i === d.years - 1 ? start : repay,
      interest: round2((start * d.rate) / 100),
    }
  })
}

function bullet(d: DATA): Row[] {
  return Array.from({ length: d.years }, (_, i) => ({
    year: i + 1,
    start: d.sum,
    repay: i === d.years - 1 ? d.sum : 0,
    interest: round2((d.sum * d.rate) / 100),
  }))
}

function total(rows: Row[], key: 'repay' | 'interest') {
  return round2(rows.reduce((s, r) => s + r[key], 0))
}

const cell = 'border px-1.5 py-1 text-right'
const head = 'border px-1.5 py-1 text-center font-semibold'

function Plan({ rows, empty }: { rows: Row[]; empty?: boolean }) {
  const show = (x: number) => (empty ? '' : eur(x))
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
              <td className={cell}>{show(round2(r.repay + r.interest))}</td>
            </tr>
          ))}
          <tr>
            <td className={`${head} text-right`} colSpan={2}>
              Summe
            </td>
            <td className={`${cell} font-bold`}>
              {show(total(rows, 'repay'))}
            </td>
            <td className={`${cell} font-bold`}>
              {show(total(rows, 'interest'))}
            </td>
            <td className={`${cell} font-bold`}>
              {show(round2(total(rows, 'repay') + total(rows, 'interest')))}
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  )
}

function Offer({ data }: { data: DATA }) {
  return (
    <div className="my-3 overflow-x-auto">
      <table className="text-sm">
        <tbody>
          <tr>
            <td className={head}>Ratendarlehen (Abzahlungsdarlehen)</td>
            <td className={head}>Fälligkeitsdarlehen (Festdarlehen)</td>
          </tr>
          <tr>
            {[0, 1].map(i => (
              <td key={i} className="border px-2 py-1 align-top">
                Darlehenssumme: {eur(data.sum)} EUR
                <br />
                Laufzeit: {data.years} Jahre
                <br />
                Zins: {percent(data.rate)} % p. a.
                <br />
                Auszahlung: 100 %
              </td>
            ))}
          </tr>
        </tbody>
      </table>
    </div>
  )
}

export const exercise30000: Exercise<DATA> = {
  title: 'Darlehensrechnung',
  source: '2023/2024 · BPE Unternehmensführung und Unternehmensfinanzierung',
  useCalculator: true,
  duration: 20,
  points: 11,
  test: { answer: 'work', input: 'camera' },
  originalData: { sum: 100000, years: 4, rate: 5 },
  generator: rng => ({
    sum: rng.randomIntBetween(6, 20) * 10000,
    years: rng.randomIntBetween(3, 5),
    rate: rng.randomItemFromArray([3, 3.5, 4, 4.5, 5, 5.5, 6]),
  }),
  intro: ({ data }) => (
    <>
      <p>
        Mara Keller und Jonas Brandt gründen das Fahrradgeschäft „RADWERK“. Ihr
        Kapitalbedarf beträgt {eur(data.sum)} EUR. Die Hausbank bietet ihnen
        zwei Darlehensarten an:
      </p>
      <Offer data={data} />
    </>
  ),
  tasks: [
    {
      points: 1,
      test: { answer: 'explanation', input: 'camera' },
      task: () => (
        <>
          <p>
            Nennen Sie aus den folgenden Möglichkeiten diejenigen, die Teil der
            Kreditwürdigkeitsprüfung des Unternehmens „RADWERK“ sind:
          </p>
          <ol className="list-[lower-alpha] pl-6">
            <li>Die Bank prüft die Volljährigkeit der beiden Gründer.</li>
            <li>
              Die Bank prüft die Haftungsverhältnisse des Unternehmens
              „RADWERK“.
            </li>
            <li>
              Die Bank begutachtet den Businessplan des Unternehmens „RADWERK“.
            </li>
            <li>
              Die Bank überprüft, ob die beiden Gründer einen Führerschein
              besitzen.
            </li>
          </ol>
        </>
      ),
      solution: () => (
        <>
          <p>
            <strong>b) und c)</strong>
          </p>
          <p>
            Bei der Kreditwürdigkeit geht es um die wirtschaftliche Lage des
            Unternehmens: Wer haftet (Rechtsform) und ob das Geschäftsmodell
            tragfähig ist (Businessplan). Volljährigkeit gehört zur
            Kreditfähigkeit, ein Führerschein spielt keine Rolle.
          </p>
        </>
      ),
    },
    {
      points: 6,
      task: ({ data }) => (
        <>
          <p>
            Berechnen Sie die Werte in den Tilgungsplänen für beide
            Darlehensarten.
          </p>
          <p className="font-semibold">Ratendarlehen:</p>
          <Plan rows={installment(data)} empty />
          <p className="font-semibold">Fälligkeitsdarlehen:</p>
          <Plan rows={bullet(data)} empty />
        </>
      ),
      solution: ({ data }) => (
        <>
          <p>
            <strong>Ratendarlehen:</strong> Die Tilgung ist jedes Jahr gleich
            hoch: {eur(data.sum)} EUR : {data.years} ={' '}
            {eur(installment(data)[0].repay)} EUR. Die Zinsen werden von der
            Restschuld am Jahresanfang berechnet und sinken deshalb.
          </p>
          <Plan rows={installment(data)} />
          <p>
            <strong>Fälligkeitsdarlehen:</strong> Getilgt wird erst am Ende der
            Laufzeit in einer Summe. Die Zinsen werden jedes Jahr von der vollen
            Darlehenssumme berechnet: {eur(data.sum)} EUR · {percent(data.rate)}{' '}
            % = {eur(bullet(data)[0].interest)} EUR.
          </p>
          <Plan rows={bullet(data)} />
          <p className="text-sm text-gray-600">
            Liquiditätsbelastung = Tilgung + Zinsen.
          </p>
        </>
      ),
    },
    {
      points: 4,
      test: { answer: 'explanation', input: 'camera' },
      task: () => (
        <p>Vergleichen Sie beide Darlehensarten anhand von zwei Merkmalen.</p>
      ),
      solution: ({ data }) => {
        const a = installment(data)
        const b = bullet(data)
        return (
          <>
            <p>Zum Beispiel:</p>
            <ul className="list-disc pl-6">
              <li>
                <strong>Zinskosten:</strong> Beim Ratendarlehen zahlen die
                Gründer insgesamt {eur(total(a, 'interest'))} EUR Zinsen, beim
                Fälligkeitsdarlehen {eur(total(b, 'interest'))} EUR. Das
                Ratendarlehen ist um{' '}
                {eur(round2(total(b, 'interest') - total(a, 'interest')))} EUR
                günstiger, weil die Restschuld jedes Jahr sinkt.
              </li>
              <li>
                <strong>Liquiditätsbelastung:</strong> Beim Ratendarlehen ist
                die Belastung am Anfang hoch (
                {eur(round2(a[0].repay + a[0].interest))} EUR) und sinkt dann.
                Beim Fälligkeitsdarlehen ist sie in den ersten Jahren gering (
                {eur(b[0].interest)} EUR), im letzten Jahr aber sehr hoch (
                {eur(data.sum + b[0].interest)} EUR).
              </li>
              <li>
                <strong>Tilgung:</strong> Laufend in gleichen Raten gegenüber
                einer Rückzahlung in einer Summe am Ende der Laufzeit.
              </li>
            </ul>
          </>
        )
      },
    },
  ],
}
