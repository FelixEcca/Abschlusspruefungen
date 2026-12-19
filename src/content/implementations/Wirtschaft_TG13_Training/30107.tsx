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

function installmentInterest(d: DATA) {
  const repay = d.sum / d.years
  let total = 0
  for (let i = 0; i < d.years; i++)
    total += round2(((d.sum - i * repay) * d.rate) / 100)
  return round2(total)
}

export const exercise30107: Exercise<DATA> = {
  title: 'Ratendarlehen und Fälligkeitsdarlehen vergleichen',
  useCalculator: true,
  duration: 9,
  test: { answer: 'work', input: 'camera' },
  originalData: { sum: 40000, years: 4, rate: 5 },
  generator: rng => ({
    sum: rng.randomIntBetween(4, 24) * 5000,
    years: rng.randomItemFromArray([4, 5]),
    rate: rng.randomItemFromArray([3, 4, 5, 6]),
  }),
  intro: ({ data }) => (
    <p>
      Eine Gründerin braucht {eur(data.sum)} €. Die Bank bietet ein
      Ratendarlehen und ein Fälligkeitsdarlehen an, jeweils mit {data.years}{' '}
      Jahren Laufzeit und {percent(data.rate)} % Zinsen p. a.
    </p>
  ),
  tasks: [
    {
      task: () => (
        <p>
          Berechnen Sie für beide Darlehensarten die Liquiditätsbelastung im
          ersten Jahr.
        </p>
      ),
      solution: ({ data }) => {
        const z = round2((data.sum * data.rate) / 100)
        const t = round2(data.sum / data.years)
        return (
          <>
            <p>
              Zinsen im 1. Jahr (bei beiden gleich): {eur(data.sum)} € ·{' '}
              {percent(data.rate)} % = {eur(z)} €
            </p>
            <ul className="list-disc pl-6">
              <li>
                <strong>Ratendarlehen:</strong> Tilgung {eur(t)} € + Zinsen{' '}
                {eur(z)} € = {eur(round2(t + z))} €
              </li>
              <li>
                <strong>Fälligkeitsdarlehen:</strong> keine Tilgung, nur Zinsen:{' '}
                {eur(z)} €
              </li>
            </ul>
          </>
        )
      },
    },
    {
      task: () => (
        <p>
          Berechnen Sie für beide Darlehensarten die Zinsen über die gesamte
          Laufzeit.
        </p>
      ),
      solution: ({ data }) => {
        const bullet = round2(((data.sum * data.rate) / 100) * data.years)
        const inst = installmentInterest(data)
        return (
          <>
            <ul className="list-disc pl-6">
              <li>
                <strong>Fälligkeitsdarlehen:</strong> jedes Jahr gleiche Zinsen:{' '}
                {eur(round2((data.sum * data.rate) / 100))} € · {data.years} ={' '}
                {eur(bullet)} €
              </li>
              <li>
                <strong>Ratendarlehen:</strong> Zinsen jedes Jahr von der
                sinkenden Restschuld, zusammen {eur(inst)} €
              </li>
            </ul>
            <p>
              <strong>
                Das Ratendarlehen kostet {eur(round2(bullet - inst))} € weniger
                Zinsen.
              </strong>
            </p>
          </>
        )
      },
    },
    {
      test: { answer: 'explanation', input: 'scribble' },
      task: () => (
        <p>
          Die Gründerin erwartet in den ersten Jahren nur geringe Einnahmen.
          Welche Darlehensart passt besser? Begründen Sie.
        </p>
      ),
      solution: () => (
        <>
          <p>
            Zum Beispiel das <strong>Fälligkeitsdarlehen</strong>: In den ersten
            Jahren fallen nur Zinsen an, die Liquiditätsbelastung ist gering.
            Das schont die Liquidität, solange die Einnahmen noch niedrig sind.
          </p>
          <p>
            Nachteil: Insgesamt fallen mehr Zinsen an, und am Ende muss die
            ganze Summe auf einmal zurückgezahlt werden. Dafür muss rechtzeitig
            Geld zurückgelegt werden.
          </p>
        </>
      ),
    },
  ],
}
