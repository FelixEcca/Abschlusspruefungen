import { Exercise } from '@/data/types'

interface DATA {
  picks: number[] // Indizes in statements, in Anzeigereihenfolge
}

type Kind = 'würdigkeit' | 'fähigkeit' | 'keins'

const statements: { text: string; kind: Kind; why: string }[] = [
  {
    text: 'Die Bank begutachtet den Businessplan des Unternehmens.',
    kind: 'würdigkeit',
    why: 'zeigt, ob das Geschäftsmodell tragfähig ist',
  },
  {
    text: 'Die Bank prüft die Haftungsverhältnisse (Rechtsform) des Unternehmens.',
    kind: 'würdigkeit',
    why: 'zeigt, wer mit welchem Vermögen haftet',
  },
  {
    text: 'Die Bank prüft, welche Sicherheiten (z. B. ein Grundstück) angeboten werden.',
    kind: 'würdigkeit',
    why: 'Sicherheiten senken das Ausfallrisiko',
  },
  {
    text: 'Die Bank holt eine Auskunft über das bisherige Zahlungsverhalten ein (z. B. SCHUFA).',
    kind: 'würdigkeit',
    why: 'zeigt die persönliche Zuverlässigkeit',
  },
  {
    text: 'Die Bank prüft die Einkommens- und Vermögensverhältnisse der Gründer.',
    kind: 'würdigkeit',
    why: 'zeigt, ob Zins und Tilgung gezahlt werden können',
  },
  {
    text: 'Die Bank prüft die Volljährigkeit der Gründer.',
    kind: 'fähigkeit',
    why: 'gehört zur Kreditfähigkeit (Geschäftsfähigkeit), nicht zur Kreditwürdigkeit',
  },
  {
    text: 'Die Bank prüft, ob das Unternehmen im Handelsregister eingetragen ist.',
    kind: 'fähigkeit',
    why: 'gehört zur Kreditfähigkeit (rechtliche Fähigkeit, Verträge zu schließen)',
  },
  {
    text: 'Die Bank prüft, ob die Gründer einen Führerschein besitzen.',
    kind: 'keins',
    why: 'hat mit der Rückzahlung nichts zu tun',
  },
  {
    text: 'Die Bank fragt nach den Hobbys der Gründer.',
    kind: 'keins',
    why: 'hat mit der Rückzahlung nichts zu tun',
  },
]

const letters = ['a', 'b', 'c', 'd', 'e']

export const exercise30109: Exercise<DATA> = {
  title: 'Kreditwürdigkeit und Kreditfähigkeit unterscheiden',
  useCalculator: false,
  duration: 4,
  test: { answer: 'value', input: 'scribble' },
  originalData: { picks: [5, 1, 0, 7] },
  generator: rng => {
    const yes = rng
      .shuffleArray([0, 1, 2, 3, 4])
      .slice(0, rng.randomIntBetween(2, 3))
    const no = rng.shuffleArray([5, 6, 7, 8]).slice(0, 5 - yes.length - 1)
    return { picks: rng.shuffleArray([...yes, ...no]) }
  },
  intro: () => (
    <p>
      Vor der Vergabe eines Kredits prüft die Bank die Kreditfähigkeit (darf die
      Person rechtlich einen Kredit aufnehmen?) und die Kreditwürdigkeit (wird
      sie den Kredit voraussichtlich zurückzahlen?).
    </p>
  ),
  tasks: [
    {
      task: ({ data }) => (
        <>
          <p>Welche Aussagen gehören zur Kreditwürdigkeitsprüfung?</p>
          <ol className="list-[lower-alpha] pl-6">
            {data.picks.map(i => (
              <li key={i}>{statements[i].text}</li>
            ))}
          </ol>
        </>
      ),
      solution: ({ data }) => {
        const right = data.picks
          .map((i, n) =>
            statements[i].kind === 'würdigkeit' ? letters[n] : '',
          )
          .filter(Boolean)
        return (
          <>
            <p>
              <strong>{right.map(l => `${l})`).join(', ')}</strong>
            </p>
            <ul className="list-disc pl-6">
              {data.picks.map((i, n) => (
                <li key={i}>
                  {letters[n]}){' '}
                  {statements[i].kind === 'würdigkeit' ? 'Ja' : 'Nein'}:{' '}
                  {statements[i].why}.
                </li>
              ))}
            </ul>
          </>
        )
      },
    },
  ],
}
