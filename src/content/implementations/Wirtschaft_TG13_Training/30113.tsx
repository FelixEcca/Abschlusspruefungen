import { Exercise } from '@/data/types'

interface DATA {
  picks: number[] // zwei Indizes in markets
}

type Check = [boolean, string]

const markets: {
  name: string
  homogen: Check
  praeferenz: Check
  transparenz: Check
}[] = [
  {
    name: 'der Handel mit Euro gegen US-Dollar an der Devisenbörse',
    homogen: [true, 'Ein Euro ist wie der andere.'],
    praeferenz: [
      true,
      'Käufer und Verkäufer kennen sich nicht, es zählt nur der Kurs.',
    ],
    transparenz: [true, 'Alle Kurse und Aufträge sind sofort sichtbar.'],
  },
  {
    name: 'der Handel mit einer bestimmten Aktie an der Börse',
    homogen: [true, 'Jede Aktie desselben Unternehmens ist gleich.'],
    praeferenz: [true, 'Es gibt keine persönlichen oder räumlichen Vorlieben.'],
    transparenz: [true, 'Die Kurse sind für alle in Echtzeit abrufbar.'],
  },
  {
    name: 'der Verkauf von Äpfeln auf einem Wochenmarkt',
    homogen: [false, 'Sorte, Größe und Qualität der Äpfel unterscheiden sich.'],
    praeferenz: [
      false,
      'Viele Kunden kaufen beim vertrauten Stand (persönliche Präferenz).',
    ],
    transparenz: [false, 'Niemand vergleicht alle Stände gleichzeitig.'],
  },
  {
    name: 'der Verkauf von Benzin (Super E10) an Tankstellen',
    homogen: [true, 'Super E10 ist überall gleich.'],
    praeferenz: [
      false,
      'Viele tanken an der nächstgelegenen Tankstelle (räumliche Präferenz).',
    ],
    transparenz: [true, 'Preis-Apps zeigen alle Preise in der Umgebung.'],
  },
  {
    name: 'der Haarschnitt in Friseursalons',
    homogen: [false, 'Jeder Haarschnitt ist eine individuelle Leistung.'],
    praeferenz: [
      false,
      'Kunden bleiben oft bei „ihrer“ Friseurin (persönliche Präferenz).',
    ],
    transparenz: [
      false,
      'Qualität und Preis lassen sich vorab kaum vergleichen.',
    ],
  },
  {
    name: 'der Verkauf eines bestimmten Smartphone-Modells in Online-Shops',
    homogen: [true, 'Das Modell ist bei allen Händlern identisch.'],
    praeferenz: [
      false,
      'Lieferzeit, Service und Vertrauen in den Shop spielen eine Rolle.',
    ],
    transparenz: [true, 'Vergleichsportale zeigen fast alle Preise.'],
  },
]

const labels: ['homogen' | 'praeferenz' | 'transparenz', string][] = [
  ['homogen', 'Homogenität der Güter'],
  ['praeferenz', 'Keine Präferenzen'],
  ['transparenz', 'Vollständige Markttransparenz'],
]

export const exercise30113: Exercise<DATA> = {
  title: 'Voraussetzungen des vollkommenen Marktes prüfen',
  useCalculator: false,
  duration: 8,
  test: { answer: 'explanation', input: 'scribble' },
  originalData: { picks: [0, 2] },
  generator: rng => ({
    picks: rng.shuffleArray(markets.map((_, i) => i)).slice(0, 2),
  }),
  intro: () => (
    <p>
      Ein vollkommener Markt liegt vor, wenn die Güter homogen sind, es keine
      Präferenzen gibt und vollständige Markttransparenz herrscht. Prüfen Sie
      jeweils die drei Voraussetzungen und ziehen Sie ein Fazit.
    </p>
  ),
  tasks: [0, 1].map(index => ({
    task: ({ data }) => {
      const m = markets[data.picks[index]]
      return <p>Markt: {m.name.charAt(0).toUpperCase() + m.name.slice(1)}</p>
    },
    solution: ({ data }) => {
      const m = markets[data.picks[index]]
      const all = labels.every(([k]) => m[k][0])
      return (
        <>
          <ul className="list-disc pl-6">
            {labels.map(([k, label]) => {
              const [ok, why] = m[k]
              return (
                <li key={k}>
                  <strong>{label}:</strong> {ok ? 'gegeben' : 'nicht gegeben'}.{' '}
                  {why}
                </li>
              )
            })}
          </ul>
          <p>
            <strong>
              {all
                ? 'Alle Voraussetzungen sind erfüllt: Es liegt ein vollkommener Markt vor.'
                : 'Mindestens eine Voraussetzung fehlt: Es liegt ein unvollkommener Markt vor.'}
            </strong>
          </p>
        </>
      )
    },
  })),
}
