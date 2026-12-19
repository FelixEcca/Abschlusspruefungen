import { Exercise } from '@/data/types'

interface DATA {
  weights: number[]
  a: number[] // Bewertungen Bewerber 1
  b: number[] // Bewertungen Bewerber 2
}

const criteria = [
  'Formalien, Rechtschreibung',
  'Überzeugungskraft, Angabe von Motivation',
  'Chronologischer, lückenloser Lebenslauf',
  'Arbeitszeugnisse',
  'Schulzeugnis',
  'Berufsausbildung',
  'Berufserfahrung',
]

function sum(values: number[]) {
  return values.reduce((s, v) => s + v, 0)
}

function weighted(d: DATA, ratings: number[]) {
  return ratings.map((r, i) => r * d.weights[i])
}

function topCriteria(d: DATA) {
  const max = Math.max(...d.weights)
  return criteria.filter((_, i) => d.weights[i] === max)
}

const cell = 'border px-1.5 py-1 text-center'

function Table({ data, filled }: { data: DATA; filled?: boolean }) {
  const wa = weighted(data, data.a)
  const wb = weighted(data, data.b)
  const winner = sum(wa) > sum(wb) ? 1 : 2
  return (
    <div className="my-3 overflow-x-auto">
      <table className="text-xs">
        <tbody>
          <tr>
            <td className={cell} colSpan={2}></td>
            <td className={`${cell} font-semibold`} colSpan={2}>
              Bewerber 1
            </td>
            <td className={`${cell} font-semibold`} colSpan={2}>
              Bewerber 2
            </td>
          </tr>
          <tr className="font-semibold">
            <td className={cell}>Kriterien</td>
            <td className={cell}>Gewichtung</td>
            <td className={cell}>Bewertung</td>
            <td className={cell}>gewichtete Bewertung</td>
            <td className={cell}>Bewertung</td>
            <td className={cell}>gewichtete Bewertung</td>
          </tr>
          {criteria.map((c, i) => (
            <tr key={c}>
              <td className="border px-1.5 py-1">{c}</td>
              <td className={cell}>{data.weights[i]}</td>
              <td className={cell}>{data.a[i]}</td>
              <td className={cell}>{filled ? wa[i] : ''}</td>
              <td className={cell}>{data.b[i]}</td>
              <td className={cell}>{filled ? wb[i] : ''}</td>
            </tr>
          ))}
          <tr>
            <td className="border px-1.5 py-1">Gesamtergebnis</td>
            <td className={cell}>{sum(data.weights)}</td>
            <td className={cell}></td>
            <td
              className={`${cell} font-bold ${filled && winner === 1 ? 'bg-green-100' : ''}`}
            >
              {filled ? sum(wa) : ''}
            </td>
            <td className={cell}></td>
            <td
              className={`${cell} font-bold ${filled && winner === 2 ? 'bg-green-100' : ''}`}
            >
              {filled ? sum(wb) : ''}
            </td>
          </tr>
          <tr>
            <td className="border px-1.5 py-1" colSpan={6}>
              Bewertung der Kriterien: 5 = sehr gut, 4 = gut, 3 = befriedigend,
              2 = ausreichend, 1 = mangelhaft
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  )
}

export const exercise30001: Exercise<DATA> = {
  title: 'Nutzwertanalyse - Personalauswahl',
  source: '2023/2024 · BPE Unternehmensführung und Unternehmensfinanzierung',
  useCalculator: true,
  duration: 10,
  points: 4,
  test: { answer: 'work', input: 'camera' },
  originalData: {
    weights: [8, 20, 16, 16, 8, 20, 12],
    a: [3, 2, 5, 4, 3, 3, 4],
    b: [4, 5, 5, 3, 4, 4, 3],
  },
  generator: rng => ({
    weights: rng.shuffleArray([8, 20, 16, 16, 8, 20, 12]),
    a: criteria.map(() => rng.randomIntBetween(2, 5)),
    b: criteria.map(() => rng.randomIntBetween(2, 5)),
  }),
  // Ein klarer Unterschied, damit die Entscheidung eindeutig ist
  constraint: ({ data }) =>
    Math.abs(sum(weighted(data, data.a)) - sum(weighted(data, data.b))) >= 20,
  intro: ({ data }) => (
    <>
      <p>
        Das Fahrradgeschäft „RADWERK“ hat eine Stelle für einen
        Zweirad-Mechatroniker (w/m/d) ausgeschrieben. Zwei Bewerbungen sind
        eingegangen. Für die Bewertung wurden Kriterien festgelegt und
        gewichtet:
      </p>
      <Table data={data} />
    </>
  ),
  tasks: [
    {
      points: 1,
      test: { answer: 'explanation', input: 'camera' },
      task: () => (
        <p>
          Nennen Sie die Kriterien, die dem Unternehmen am wichtigsten sind.
        </p>
      ),
      solution: ({ data }) => (
        <>
          <p>
            Am wichtigsten sind die Kriterien mit der höchsten Gewichtung (
            {Math.max(...data.weights)}):
          </p>
          <ul className="list-disc pl-6">
            {topCriteria(data).map(c => (
              <li key={c}>
                <strong>{c}</strong>
              </li>
            ))}
          </ul>
        </>
      ),
    },
    {
      points: 3,
      task: () => (
        <p>
          Ermitteln Sie mit Hilfe der Tabelle den Bewerber, der zum
          Vorstellungsgespräch eingeladen werden soll.
        </p>
      ),
      solution: ({ data }) => {
        const sa = sum(weighted(data, data.a))
        const sb = sum(weighted(data, data.b))
        return (
          <>
            <p>
              Gewichtete Bewertung = Gewichtung · Bewertung. Die Werte jeder
              Spalte werden zum Gesamtergebnis addiert.
            </p>
            <Table data={data} filled />
            <p>
              <strong>
                Bewerber {sa > sb ? 1 : 2} wird eingeladen, weil er mit{' '}
                {Math.max(sa, sb)} Punkten das höhere Gesamtergebnis hat
                (Bewerber {sa > sb ? 2 : 1}: {Math.min(sa, sb)} Punkte).
              </strong>
            </p>
          </>
        )
      },
    },
  ],
}
