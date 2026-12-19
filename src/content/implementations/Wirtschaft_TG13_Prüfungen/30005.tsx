import { Exercise } from '@/data/types'

interface DATA {
  price: number // Kaufpreis des Fahrzeugs in EUR
  down: number // Anzahlung beim Leasing in EUR
  rate: number // monatliche Leasingrate in Cent
  residual: number // Ablösewert in Cent
  interest: number // Kreditzins in % p. a.
}

const YEARS = 3

function eur(x: number) {
  return x.toLocaleString('de-DE', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
}

function round2(x: number) {
  return Math.round(x * 100 + 1e-9) / 100
}

function leasing(d: DATA) {
  const yearly = round2((12 * d.rate) / 100)
  const rows = Array.from({ length: YEARS }, (_, i) =>
    i === 0 ? round2(yearly + d.down) : yearly,
  )
  return { rows, sum: round2(rows.reduce((s, r) => s + r, 0)) }
}

// Ratendarlehen über den Kaufpreis ohne Anzahlung
function credit(d: DATA) {
  const amount = d.price - d.down
  const repay = round2(amount / YEARS)
  const rows = Array.from({ length: YEARS }, (_, i) => {
    const start = round2(amount - i * repay)
    const r = i === YEARS - 1 ? start : repay
    const z = round2((start * d.interest) / 100)
    return { start, repay: r, interest: z, total: round2(r + z) }
  })
  return {
    amount,
    rows,
    interest: round2(rows.reduce((s, r) => s + r.interest, 0)),
    sum: round2(rows.reduce((s, r) => s + r.total, 0)),
  }
}

const cell = 'border px-1.5 py-1 text-right'
const head = 'border px-1.5 py-1 text-center font-semibold'

function Annex({ data }: { data: DATA }) {
  const l = leasing(data)
  const c = credit(data)
  return (
    <>
      <p className="font-semibold">Leasing</p>
      <div className="my-2 overflow-x-auto">
        <table className="text-xs">
          <tbody>
            <tr>
              <td className={head}>Jahr</td>
              <td className={head}>Monatliche Leasingrate in EUR</td>
              <td className={head}>Jährliche Liquiditätsbelastung in EUR</td>
            </tr>
            {l.rows.map((r, i) => (
              <tr key={i}>
                <td className="border px-1.5 py-1 text-center">{i + 1}</td>
                <td className={cell}>{eur(data.rate / 100)}</td>
                <td className={cell}>
                  {eur(r)}
                  {i === 0 && <span className="block">(inkl. Anzahlung)</span>}
                </td>
              </tr>
            ))}
            <tr>
              <td className={`${head} text-right`} colSpan={2}>
                Summe:
              </td>
              <td className={`${cell} font-bold`}>{eur(l.sum)}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p>
        Als Ablösewert am Ende der Leasingdauer werden{' '}
        {eur(data.residual / 100)} EUR vereinbart.
      </p>
      <p className="mt-3 font-semibold">Kreditfinanzierung</p>
      <div className="my-2 overflow-x-auto">
        <table className="text-xs">
          <tbody>
            <tr>
              <td className={head}>Jahr</td>
              <td className={head}>Darlehenssumme am Jahresanfang in EUR</td>
              <td className={head}>Tilgung in EUR</td>
              <td className={head}>Zins in EUR</td>
              <td className={head}>Jährliche Liquiditätsbelastung in EUR</td>
            </tr>
            {c.rows.map((r, i) => (
              <tr key={i}>
                <td className="border px-1.5 py-1 text-center">{i + 1}</td>
                <td className={cell}>{eur(r.start)}</td>
                <td className={cell}>{eur(r.repay)}</td>
                <td className={cell}>{eur(r.interest)}</td>
                <td className={cell}>{eur(r.total)}</td>
              </tr>
            ))}
            <tr>
              <td className={`${head} text-right`} colSpan={2}>
                Summe:
              </td>
              <td className={`${cell} font-bold`}>{eur(c.amount)}</td>
              <td className={`${cell} font-bold`}>{eur(c.interest)}</td>
              <td className={`${cell} font-bold`}>{eur(c.sum)}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </>
  )
}

export const exercise30005: Exercise<DATA> = {
  title: 'Leasing',
  source: '2023/2024 NP · BPE Unternehmensführung und Unternehmensfinanzierung',
  useCalculator: true,
  duration: 18,
  points: 8,
  test: { answer: 'explanation', input: 'camera' },
  originalData: {
    price: 58320,
    down: 9720,
    rate: 75532,
    residual: 2719150,
    interest: 5.8,
  },
  generator: rng => {
    const price = rng.randomIntBetween(36000, 72000, 600)
    return {
      price,
      down: Math.round(
        price * rng.randomItemFromArray([0.1, 0.15, 0.2, 1 / 6]),
      ),
      // Leasingrate etwa 1,15 % bis 1,40 % des Kaufpreises pro Monat
      rate: Math.round((price * rng.randomIntBetween(115, 140)) / 100),
      // Ablösewert etwa 42 % bis 50 % des Kaufpreises
      residual: Math.round((price * rng.randomIntBetween(4200, 5000)) / 100),
      interest: rng.randomItemFromArray([4.5, 5, 5.5, 5.8, 6, 6.5]),
    }
  },
  intro: ({ data }) => (
    <>
      <p>
        Noah Becker und Selin Kaya benötigen für die Auslieferung ihres
        Kaffeekonzentrats ein Elektroauto zum Preis von {eur(data.price)} EUR.
        Sie vergleichen ein Leasingangebot mit einer Kreditfinanzierung:
      </p>
      <Annex data={data} />
    </>
  ),
  tasks: [
    {
      points: 1,
      task: () => <p>Erklären Sie den Begriff Leasing.</p>,
      solution: () => (
        <p>
          Zum Beispiel: Beim Leasing mietet der Leasingnehmer ein Wirtschaftsgut
          (z. B. ein Fahrzeug) für eine vereinbarte Zeit vom Leasinggeber. Dafür
          zahlt er eine regelmäßige Leasingrate. Eigentümer bleibt der
          Leasinggeber.
        </p>
      ),
    },
    {
      points: 4,
      task: () => (
        <p>
          Vergleichen Sie die jährliche Liquiditätsbelastung sowie die
          Gesamtliquiditätsbelastung der beiden Finanzierungsmöglichkeiten.
          Gehen Sie davon aus, dass das Elektroauto nach Ablauf der Leasingzeit
          gekauft werden soll.
        </p>
      ),
      solution: ({ data }) => {
        const l = leasing(data)
        const c = credit(data)
        const leasingTotal = round2(l.sum + data.residual / 100)
        const diff = round2(leasingTotal - c.sum)
        const first = round2(l.rows[0] - c.rows[0].total)
        return (
          <>
            <p>Zum Beispiel:</p>
            <ul className="list-disc pl-6">
              <li>
                Im ersten Jahr ist die Belastung beim Leasing mit{' '}
                {eur(l.rows[0])} EUR{' '}
                {Math.abs(first) < 1500
                  ? 'fast gleich hoch wie'
                  : first > 0
                    ? 'höher als'
                    : 'niedriger als'}{' '}
                beim Kredit ({eur(c.rows[0].total)} EUR).
              </li>
              <li>
                Im zweiten und dritten Jahr ist das Leasing mit je{' '}
                {eur(l.rows[1])} EUR deutlich günstiger als der Kredit (
                {eur(c.rows[1].total)} EUR bzw. {eur(c.rows[2].total)} EUR).
              </li>
              <li>
                Insgesamt kostet das Leasing zusammen mit dem Ablösewert{' '}
                {eur(l.sum)} EUR + {eur(data.residual / 100)} EUR ={' '}
                {eur(leasingTotal)} EUR. Der Kredit kostet {eur(c.sum)} EUR.
                {diff > 0
                  ? ` Das Leasing ist damit um ${eur(diff)} EUR teurer, die Gesamtliquiditätsbelastung ist beim Leasing höher.`
                  : ` Das Leasing ist damit um ${eur(-diff)} EUR günstiger, die Gesamtliquiditätsbelastung ist beim Kredit höher.`}
              </li>
            </ul>
            <p className="text-sm text-gray-600">
              Konkrete Geldbeträge sind möglich, aber nicht zwingend.
            </p>
          </>
        )
      },
    },
    {
      points: 3,
      task: () => (
        <p>
          Neben der Liquiditätsbelastung werden bei der Entscheidung für oder
          gegen ein Leasing weitere Kriterien berücksichtigt. Erläutern Sie zwei
          Vorteile des Leasings.
        </p>
      ),
      solution: () => (
        <>
          <p>Zum Beispiel:</p>
          <ul className="list-disc pl-6">
            <li>
              <strong>Schonung der Liquidität:</strong> Es muss kein hoher
              Kaufpreis auf einmal bezahlt werden. Das Geld steht für andere
              Investitionen zur Verfügung.
            </li>
            <li>
              <strong>Planbare Kosten:</strong> Die Leasingraten sind fest und
              lassen sich gut kalkulieren.
            </li>
            <li>
              <strong>Aktuelle Technik:</strong> Nach Ablauf des Vertrags kann
              ein neues Fahrzeug geleast werden.
            </li>
            <li>
              <strong>Steuerlicher Vorteil:</strong> Die Leasingraten können als
              Betriebsausgaben abgesetzt werden.
            </li>
          </ul>
        </>
      ),
    },
  ],
}
