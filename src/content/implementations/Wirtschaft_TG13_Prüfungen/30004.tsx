import { Exercise } from '@/data/types'

interface DATA {
  price: number // Nettopreis je Stück in Cent
  qty: number // bestellte Stückzahl
  payDays: number // Zahlung nach … Tagen
  freight: number // Frachtpauschale in Cent
  hkz: number // Handlungskostenzuschlagssatz in %
  gewinn: number // Gewinnzuschlagssatz in %
}

const SKONTO_DAYS = 7

function eur(x: number) {
  return x.toLocaleString('de-DE', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
}

function pct(x: number) {
  return `${x.toLocaleString('de-DE', { maximumFractionDigits: 2 })} %`
}

function round2(x: number) {
  return Math.round(x * 100 + 1e-9) / 100
}

function discount(qty: number) {
  return qty >= 200 ? 5 : qty >= 100 ? 3 : 0
}

function skontoRate(d: DATA) {
  return d.payDays <= SKONTO_DAYS ? 2 : 0
}

function calc(d: DATA) {
  const lep = d.price / 100
  const rabatt = round2((lep * discount(d.qty)) / 100)
  const zep = round2(lep - rabatt)
  const skonto = round2((zep * skontoRate(d)) / 100)
  const bep = round2(zep - skonto)
  const bezug = round2(d.freight / 100 / d.qty)
  const bp = round2(bep + bezug)
  const hk = round2((bp * d.hkz) / 100)
  const sk = round2(bp + hk)
  const g = round2((sk * d.gewinn) / 100)
  const bvp = round2(sk + g)
  return [
    ['Listeneinkaufspreis', lep, ''],
    ['− Liefererrabatt', rabatt, pct(discount(d.qty))],
    ['= Zieleinkaufspreis', zep, ''],
    ['− Liefererskonto', skonto, pct(skontoRate(d))],
    ['= Bareinkaufspreis', bep, ''],
    ['+ Bezugskosten', bezug, ''],
    ['= Bezugspreis (Einstandspreis)', bp, ''],
    ['+ Handlungskosten', hk, pct(d.hkz)],
    ['= Selbstkosten', sk, ''],
    ['+ Gewinn', g, pct(d.gewinn)],
    ['= Barverkaufspreis', bvp, ''],
    ['+ Kundenskonto', 0, ''],
    ['= Zielverkaufspreis', bvp, ''],
    ['+ Kundenrabatt', 0, ''],
    ['= Listenverkaufspreis (netto)', bvp, ''],
  ] as [string, number, string][]
}

function Schema({ data, filled }: { data: DATA; filled?: boolean }) {
  return (
    <div className="my-3 overflow-x-auto">
      <table className="text-sm">
        <tbody>
          <tr className="font-semibold">
            <td className="border px-2 py-1">Kalkulationsschema</td>
            {filled && <td className="border px-2 py-1 text-center">%</td>}
            <td className="border px-2 py-1 text-center">EUR</td>
          </tr>
          {calc(data).map(([label, value, p], i) => (
            <tr
              key={label}
              className={
                filled && i === 14 ? 'bg-green-100 font-bold' : undefined
              }
            >
              <td className="border px-2 py-1">{label}</td>
              {filled && (
                <td className="whitespace-nowrap border px-2 py-1 text-right text-gray-600">
                  {p}
                </td>
              )}
              <td className="min-w-[5rem] border px-2 py-1 text-right">
                {filled ? eur(value) : ''}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export const exercise30004: Exercise<DATA> = {
  title: 'Preiskalkulation',
  source: '2023/2024 NP · BPE Unternehmensgründung',
  useCalculator: true,
  duration: 14,
  test: { answer: 'work', input: 'camera' },
  originalData: {
    price: 650,
    qty: 175,
    payDays: 14,
    freight: 1340,
    hkz: 40,
    gewinn: 30,
  },
  generator: rng => ({
    price: rng.randomIntBetween(490, 990, 10),
    qty: rng.randomIntBetween(60, 260, 5),
    payDays: rng.randomItemFromArray([5, 7, 10, 14, 21]),
    freight: rng.randomIntBetween(980, 2490, 10),
    hkz: rng.randomItemFromArray([30, 35, 40, 45, 50]),
    gewinn: rng.randomItemFromArray([20, 25, 30, 35]),
  }),
  intro: ({ data }) => (
    <>
      <p>
        Neben ihrem Kaffeekonzentrat wollen Noah Becker und Selin Kaya auch
        Thermobecher anbieten, die sie von einem anderen Unternehmen beziehen.
      </p>
      <p>
        Angaben aus dem Angebot des Lieferers: Nettopreis je Stück{' '}
        {eur(data.price / 100)} EUR, 3 % Mengenrabatt bei einer Abnahmemenge von
        mindestens 100 Stück, 5 % Mengenrabatt bei einer Abnahmemenge von
        mindestens 200 Stück, 2 % Skonto bei Bezahlung innerhalb von{' '}
        {SKONTO_DAYS} Tagen ab Rechnungseingang, Frachtpauschale für die
        Gesamtlieferung {eur(data.freight / 100)} € (netto).
      </p>
      <p>
        Für Lagerung, Verwaltung und Verkauf der Thermobecher entstehen Kosten
        von durchschnittlich {pct(data.hkz)} des Einstandspreises
        (Handlungskostenzuschlagssatz). Die beiden kalkulieren mit einem
        Gewinnzuschlagssatz von {pct(data.gewinn)}.
      </p>
    </>
  ),
  tasks: [
    {
      task: ({ data }) => (
        <>
          <p>
            Berechnen Sie den Listenverkaufspreis eines Thermobechers, wenn
            zunächst {data.qty} Becher abgenommen werden und frühestens{' '}
            {data.payDays} Tage nach Rechnungseingang bezahlt werden kann.
          </p>
          <Schema data={data} />
        </>
      ),
      solution: ({ data }) => {
        const r = discount(data.qty)
        const s = skontoRate(data)
        return (
          <>
            <p>Zuerst die Bedingungen des Angebots prüfen:</p>
            <ul className="list-disc pl-6">
              <li>
                <strong>Mengenrabatt:</strong> {data.qty} Stück{' '}
                {r === 0
                  ? 'liegen unter 100 Stück, es gibt keinen Rabatt.'
                  : r === 3
                    ? 'liegen zwischen 100 und 199 Stück: 3 % Rabatt.'
                    : 'sind mindestens 200 Stück: 5 % Rabatt.'}
              </li>
              <li>
                <strong>Skonto:</strong> Zahlung nach {data.payDays} Tagen{' '}
                {s
                  ? `liegt innerhalb der ${SKONTO_DAYS} Tage: 2 % Skonto.`
                  : `liegt außerhalb der ${SKONTO_DAYS} Tage: kein Skonto.`}
              </li>
              <li>
                <strong>Bezugskosten je Stück:</strong>{' '}
                {eur(data.freight / 100)} € : {data.qty} ≈{' '}
                {eur(round2(data.freight / 100 / data.qty))} €
              </li>
              <li>
                Kundenskonto und Kundenrabatt sind nicht vorgesehen, dort steht
                jeweils 0,00 €.
              </li>
            </ul>
            <Schema data={data} filled />
            <p>
              <strong>
                Der Listenverkaufspreis eines Thermobechers beträgt{' '}
                {eur(calc(data)[14][1])} €.
              </strong>
            </p>
          </>
        )
      },
    },
  ],
}
