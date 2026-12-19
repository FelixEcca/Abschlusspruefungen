import { Exercise } from '@/data/types'

interface DATA {
  lep: number // Listeneinkaufspreis netto
  rabatt: number // Liefererrabatt in %
  skonto: number // Liefererskonto in %
  bezug: number // Bezugskosten je Stück
  hkz: number // Handlungskostenzuschlagssatz in %
  gewinn: number // in %
  kSkonto: number // Kundenskonto in %
  kRabatt: number // Kundenrabatt in %
}

function eur(x: number) {
  return x.toLocaleString('de-DE', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
}

function pct(x: number) {
  return `${x.toLocaleString('de-DE', { maximumFractionDigits: 2 })} %`
}

// Prozentsatz als Dezimalzahl, z. B. 12 → 0,12
function share(p: number) {
  return (p / 100).toLocaleString('de-DE', { maximumFractionDigits: 4 })
}

function round2(x: number) {
  return Math.round(x * 100 + 1e-9) / 100
}

// Handelskalkulation (Vorwärtskalkulation), auf Cent gerundet
function calc(d: DATA) {
  const rabatt = round2((d.lep * d.rabatt) / 100)
  const zep = round2(d.lep - rabatt)
  const skonto = round2((zep * d.skonto) / 100)
  const bep = round2(zep - skonto)
  const bp = round2(bep + d.bezug)
  const hk = round2((bp * d.hkz) / 100)
  const sk = round2(bp + hk)
  const g = round2((sk * d.gewinn) / 100)
  const bvp = round2(sk + g)
  const zvp = round2(bvp / (1 - d.kSkonto / 100))
  const lvp = round2(zvp / (1 - d.kRabatt / 100))
  return [
    ['Listeneinkaufspreis', d.lep, ''],
    ['− Liefererrabatt', rabatt, pct(d.rabatt)],
    ['= Zieleinkaufspreis', zep, ''],
    ['− Liefererskonto', skonto, pct(d.skonto)],
    ['= Bareinkaufspreis', bep, ''],
    ['+ Bezugskosten', d.bezug, ''],
    ['= Bezugspreis (Einstandspreis)', bp, ''],
    ['+ Handlungskosten', hk, pct(d.hkz)],
    ['= Selbstkosten', sk, ''],
    ['+ Gewinn', g, pct(d.gewinn)],
    ['= Barverkaufspreis', bvp, ''],
    ['+ Kundenskonto', round2(zvp - bvp), pct(d.kSkonto)],
    ['= Zielverkaufspreis', zvp, ''],
    ['+ Kundenrabatt', round2(lvp - zvp), pct(d.kRabatt)],
    ['= Listenverkaufspreis (netto)', lvp, ''],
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

export const exercise30003: Exercise<DATA> = {
  title: 'Preiskalkulation',
  source: '2023/2024 · BPE Unternehmensgründung',
  useCalculator: true,
  duration: 12,
  test: { answer: 'work', input: 'camera' },
  originalData: {
    lep: 50,
    rabatt: 30,
    skonto: 2,
    bezug: 5,
    hkz: 60,
    gewinn: 20,
    kSkonto: 2,
    kRabatt: 12,
  },
  generator: rng => ({
    lep: rng.randomIntBetween(20, 120, 5),
    rabatt: rng.randomItemFromArray([10, 15, 20, 25, 30]),
    skonto: rng.randomItemFromArray([2, 3]),
    bezug: rng.randomItemFromArray([2, 3, 4, 5, 6, 8]),
    hkz: rng.randomItemFromArray([40, 50, 60, 70]),
    gewinn: rng.randomItemFromArray([10, 15, 20, 25]),
    kSkonto: rng.randomItemFromArray([2, 3]),
    kRabatt: rng.randomItemFromArray([5, 10, 12, 15, 20]),
  }),
  intro: () => (
    <p>
      Zusätzlich zu den selbst gebackenen Motivtorten möchte Lena Hoffmann in
      ihrer Tortenmanufaktur eine hochwertige Backbox anbieten. Sie bezieht die
      Box von einem bekannten Hersteller. Die Box enthält alle Zutaten und das
      Rezept für eine Torte.
    </p>
  ),
  tasks: [
    {
      task: ({ data }) => (
        <>
          <p>
            Berechnen Sie mit Hilfe der Angaben den Listenverkaufspreis einer
            Backbox.
          </p>
          <div className="my-3 overflow-x-auto">
            <table className="text-sm">
              <tbody>
                {[
                  [
                    'Listeneinkaufspreis netto',
                    `${eur(data.lep)} € je Backbox`,
                  ],
                  ['Liefererrabatt', pct(data.rabatt)],
                  ['Liefererskonto', pct(data.skonto)],
                  ['Bezugskosten', `${eur(data.bezug)} € je Backbox`],
                  [
                    'Handlungskostenzuschlagssatz (Gemeinkostenzuschlagssatz)',
                    pct(data.hkz),
                  ],
                  ['Gewinn', pct(data.gewinn)],
                  ['Kundenskonto', pct(data.kSkonto)],
                  ['Kundenrabatt', pct(data.kRabatt)],
                ].map(([k, v]) => (
                  <tr key={k}>
                    <td className="py-0.5 pr-4">{k}:</td>
                    <td className="whitespace-nowrap py-0.5 text-right">{v}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Schema data={data} />
        </>
      ),
      solution: ({ data }) => (
        <>
          <p>
            Rabatt, Skonto, Handlungskosten und Gewinn werden vom jeweils
            darüberstehenden Wert berechnet. Kundenskonto und Kundenrabatt
            beziehen sich dagegen auf den höheren Wert darunter. Deshalb wird
            hier geteilt:
          </p>
          <ul className="list-disc pl-6 text-sm">
            <li>
              Zielverkaufspreis = Barverkaufspreis : (1 − {share(data.kSkonto)})
              = {eur(calc(data)[10][1])} € : {share(100 - data.kSkonto)}
            </li>
            <li>
              Listenverkaufspreis = Zielverkaufspreis : (1 −{' '}
              {share(data.kRabatt)}) = {eur(calc(data)[12][1])} € :{' '}
              {share(100 - data.kRabatt)}
            </li>
          </ul>
          <Schema data={data} filled />
          <p>
            <strong>
              Der Listenverkaufspreis einer Backbox beträgt{' '}
              {eur(calc(data)[14][1])} €.
            </strong>
          </p>
        </>
      ),
    },
  ],
}
