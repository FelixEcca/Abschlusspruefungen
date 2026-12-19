import { Exercise } from '@/data/types'

interface DATA {
  context: number
  weights: number[]
  a: number[]
  b: number[]
}

const contexts = [
  {
    intro: 'Für eine Ausbildungsstelle werden zwei Bewerbungen verglichen.',
    options: ['Bewerberin A', 'Bewerber B'],
    criteria: [
      'Schulzeugnis',
      'Motivation',
      'Praktika',
      'Vorstellungsgespräch',
    ],
    goal: 'zum Vorstellungsgespräch eingeladen',
  },
  {
    intro:
      'Ein Café sucht einen neuen Standort und vergleicht zwei Ladenlokale.',
    options: ['Standort Altstadt', 'Standort Bahnhof'],
    criteria: ['Laufkundschaft', 'Miete', 'Parkplätze', 'Konkurrenz'],
    goal: 'gewählt',
  },
  {
    intro: 'Ein Fahrradladen vergleicht zwei Lieferer für Ersatzteile.',
    options: ['Lieferer Nord', 'Lieferer Süd'],
    criteria: ['Preis', 'Lieferzeit', 'Qualität', 'Service'],
    goal: 'gewählt',
  },
]

const patterns = [
  [40, 30, 20, 10],
  [35, 25, 25, 15],
  [30, 30, 25, 15],
  [50, 20, 20, 10],
]

function sum(v: number[]) {
  return v.reduce((s, x) => s + x, 0)
}

function scores(d: DATA, r: number[]) {
  return r.map((x, i) => x * d.weights[i])
}

const cell = 'border px-1.5 py-1 text-center'

function Table({ data, filled }: { data: DATA; filled?: boolean }) {
  const c = contexts[data.context]
  const wa = scores(data, data.a)
  const wb = scores(data, data.b)
  return (
    <div className="my-3 overflow-x-auto">
      <table className="text-xs">
        <tbody>
          <tr className="font-semibold">
            <td className={cell}>Kriterium</td>
            <td className={cell}>Gewichtung</td>
            <td className={cell} colSpan={2}>
              {c.options[0]}
            </td>
            <td className={cell} colSpan={2}>
              {c.options[1]}
            </td>
          </tr>
          <tr className="text-gray-600">
            <td className={cell}></td>
            <td className={cell}></td>
            <td className={cell}>Note</td>
            <td className={cell}>gewichtet</td>
            <td className={cell}>Note</td>
            <td className={cell}>gewichtet</td>
          </tr>
          {c.criteria.map((k, i) => (
            <tr key={k}>
              <td className="border px-1.5 py-1">{k}</td>
              <td className={cell}>{data.weights[i]}</td>
              <td className={cell}>{data.a[i]}</td>
              <td className={cell}>{filled ? wa[i] : ''}</td>
              <td className={cell}>{data.b[i]}</td>
              <td className={cell}>{filled ? wb[i] : ''}</td>
            </tr>
          ))}
          <tr className="font-bold">
            <td className="border px-1.5 py-1">Summe</td>
            <td className={cell}>100</td>
            <td className={cell}></td>
            <td className={cell}>{filled ? sum(wa) : ''}</td>
            <td className={cell}></td>
            <td className={cell}>{filled ? sum(wb) : ''}</td>
          </tr>
        </tbody>
      </table>
    </div>
  )
}

export const exercise30110: Exercise<DATA> = {
  title: 'Nutzwertanalyse durchführen',
  useCalculator: true,
  duration: 6,
  test: { answer: 'value', input: 'scribble' },
  originalData: {
    context: 0,
    weights: [20, 40, 10, 30],
    a: [4, 3, 5, 3],
    b: [3, 4, 2, 5],
  },
  generator: rng => ({
    context: rng.randomIntBetween(0, contexts.length - 1),
    weights: rng.shuffleArray(rng.randomItemFromArray(patterns)),
    a: [0, 1, 2, 3].map(() => rng.randomIntBetween(1, 5)),
    b: [0, 1, 2, 3].map(() => rng.randomIntBetween(1, 5)),
  }),
  constraint: ({ data }) =>
    sum(scores(data, data.a)) !== sum(scores(data, data.b)),
  intro: ({ data }) => (
    <>
      <p>
        {contexts[data.context].intro} Bewertet wird mit Noten von 5 (sehr gut)
        bis 1 (mangelhaft).
      </p>
      <Table data={data} />
    </>
  ),
  tasks: [
    {
      task: () => (
        <p>Welches Kriterium ist am wichtigsten? Woran erkennen Sie das?</p>
      ),
      solution: ({ data }) => {
        const max = Math.max(...data.weights)
        return (
          <p>
            <strong>
              {contexts[data.context].criteria[data.weights.indexOf(max)]}
            </strong>
            , denn es hat mit {max} die höchste Gewichtung.
          </p>
        )
      },
    },
    {
      task: ({ data }) => (
        <p>
          Berechnen Sie die gewichteten Bewertungen und entscheiden Sie, wer
          bzw. was {contexts[data.context].goal} wird.
        </p>
      ),
      solution: ({ data }) => {
        const c = contexts[data.context]
        const sa = sum(scores(data, data.a))
        const sb = sum(scores(data, data.b))
        return (
          <>
            <p>Gewichtete Bewertung = Gewichtung · Note, danach addieren.</p>
            <Table data={data} filled />
            <p>
              <strong>
                {c.options[sa > sb ? 0 : 1]} wird {c.goal} ({Math.max(sa, sb)}{' '}
                gegenüber {Math.min(sa, sb)} Punkten).
              </strong>
            </p>
          </>
        )
      },
    },
  ],
}
