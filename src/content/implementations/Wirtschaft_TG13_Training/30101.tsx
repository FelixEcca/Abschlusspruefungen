import { Exercise } from '@/data/types'

interface DATA {
  price: number // Nettopreis je Stück in Cent
  small: number // Mindestmenge für den kleinen Mengenrabatt
  big: number // Mindestmenge für den großen Mengenrabatt
  days: number // Skontofrist in Tagen
  freight: number // Frachtpauschale in Cent
  orders: { qty: number; pay: number }[]
}

const RATES = [3, 5]

function eur(x: number) {
  return x.toLocaleString('de-DE', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
}

function round2(x: number) {
  return Math.round(x * 100 + 1e-9) / 100
}

function rabatt(d: DATA, qty: number) {
  return qty >= d.big ? RATES[1] : qty >= d.small ? RATES[0] : 0
}

function calc(d: DATA, o: DATA['orders'][number]) {
  const lep = d.price / 100
  const rp = rabatt(d, o.qty)
  const r = round2((lep * rp) / 100)
  const zep = round2(lep - r)
  const sp = o.pay <= d.days ? 2 : 0
  const s = round2((zep * sp) / 100)
  const bep = round2(zep - s)
  const bk = round2(d.freight / 100 / o.qty)
  return { lep, rp, r, zep, sp, s, bep, bk, bp: round2(bep + bk) }
}

export const exercise30101: Exercise<DATA> = {
  title: 'Bezugspreis mit Mengenrabatt, Skonto und Fracht berechnen',
  useCalculator: true,
  duration: 10,
  test: { answer: 'work', input: 'camera' },
  originalData: {
    price: 650,
    small: 100,
    big: 200,
    days: 7,
    freight: 1340,
    orders: [
      { qty: 175, pay: 14 },
      { qty: 250, pay: 5 },
    ],
  },
  generator: rng => {
    const small = rng.randomItemFromArray([50, 100])
    const big = small * 2
    const days = rng.randomItemFromArray([7, 10, 14])
    return {
      price: rng.randomIntBetween(290, 1490, 10),
      small,
      big,
      days,
      freight: rng.randomIntBetween(890, 2990, 10),
      orders: [
        {
          qty: rng.randomIntBetween(small, big - 5, 5),
          pay: rng.randomItemFromArray([days + 4, days + 7, days * 2]),
        },
        {
          qty: rng.randomIntBetween(big, big + 150, 5),
          pay: rng.randomItemFromArray([days - 2, days]),
        },
      ],
    }
  },
  intro: ({ data }) => (
    <>
      <p>Ein Lieferer bietet Trinkflaschen zu folgenden Bedingungen an:</p>
      <ul className="list-disc pl-6">
        <li>Nettopreis je Stück: {eur(data.price / 100)} €</li>
        <li>
          {RATES[0]} % Mengenrabatt ab {data.small} Stück, {RATES[1]} % ab{' '}
          {data.big} Stück
        </li>
        <li>2 % Skonto bei Zahlung innerhalb von {data.days} Tagen</li>
        <li>
          Frachtpauschale für die gesamte Lieferung: {eur(data.freight / 100)} €
        </li>
      </ul>
      <p>Berechnen Sie jeweils den Bezugspreis (Einstandspreis) je Stück.</p>
    </>
  ),
  tasks: [0, 1].map(index => ({
    task: ({ data }) => {
      const o = data.orders[index]
      return (
        <p>
          Bestellung von {o.qty} Stück, Zahlung {o.pay} Tage nach
          Rechnungseingang.
        </p>
      )
    },
    solution: ({ data }) => {
      const o = data.orders[index]
      const c = calc(data, o)
      return (
        <>
          <ul className="list-disc pl-6">
            <li>
              {o.qty} Stück: {c.rp ? `${c.rp} % Mengenrabatt` : 'kein Rabatt'}
            </li>
            <li>
              Zahlung nach {o.pay} Tagen:{' '}
              {c.sp
                ? `innerhalb der Frist, 2 % Skonto`
                : `nach Ablauf der ${data.days} Tage, kein Skonto`}
            </li>
            <li>
              Fracht je Stück: {eur(data.freight / 100)} € : {o.qty} ≈{' '}
              {eur(c.bk)} €
            </li>
          </ul>
          <table className="my-3 text-sm">
            <tbody>
              {[
                ['Listeneinkaufspreis', c.lep],
                ['− Liefererrabatt', c.r],
                ['= Zieleinkaufspreis', c.zep],
                ['− Liefererskonto', c.s],
                ['= Bareinkaufspreis', c.bep],
                ['+ Bezugskosten', c.bk],
                ['= Bezugspreis (Einstandspreis)', c.bp],
              ].map(([label, value], i) => (
                <tr
                  key={label}
                  className={i === 6 ? 'bg-green-100 font-bold' : ''}
                >
                  <td className="border px-2 py-1">{label}</td>
                  <td className="border px-2 py-1 text-right">
                    {eur(value as number)} €
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )
    },
  })),
}
