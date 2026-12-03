import { ValueTable } from '@/components/exercise-view/ValueTable'
import type { Exercise } from '@/data/types'
import { pp } from '@/helper/pretty-print'
import { BlockMath } from 'react-katex'

const traglastKg = {
  87: 545,
  88: 560,
  91: 615,
  92: 630,
  94: 670,
  95: 690,
  96: 710,
  98: 750,
  99: 775,
  100: 800,
  104: 900,
}

const hoechstgeschwindigkeit = { T: 190, H: 210, V: 240, W: 270 }

type Lastindex = keyof typeof traglastKg
type Geschwindigkeitsindex = keyof typeof hoechstgeschwindigkeit
type Betriebskennung = [lastindex: Lastindex, tempoindex: Geschwindigkeitsindex]

interface DATA {
  kontext: string
  breite: number
  querschnitt: number
  felge: number
  lastindex: Lastindex
  tempoindex: Geschwindigkeitsindex
}

// Last- und Tempoindex nur als belegte Paare zur jeweiligen Größe ziehen.
const reifengroessen: [
  breite: number,
  querschnitt: number,
  felge: number,
  kennungen: Betriebskennung[],
][] = [
  [
    185,
    65,
    15,
    [
      [88, 'T'],
      [88, 'H'],
      [92, 'T'],
      [92, 'H'],
    ],
  ],
  [
    195,
    65,
    15,
    [
      [91, 'H'],
      [91, 'V'],
      [95, 'T'],
      [95, 'H'],
    ],
  ],
  [
    195,
    55,
    16,
    [
      [87, 'H'],
      [91, 'T'],
      [91, 'H'],
      [91, 'V'],
    ],
  ],
  [
    205,
    55,
    16,
    [
      [91, 'V'],
      [91, 'W'],
      [94, 'T'],
      [94, 'H'],
      [94, 'W'],
    ],
  ],
  [
    205,
    60,
    16,
    [
      [92, 'H'],
      [92, 'W'],
      [96, 'T'],
      [96, 'H'],
      [96, 'V'],
    ],
  ],
  [
    215,
    60,
    16,
    [
      [95, 'H'],
      [95, 'V'],
      [99, 'T'],
      [99, 'V'],
    ],
  ],
  [
    225,
    45,
    17,
    [
      [91, 'W'],
      [94, 'T'],
      [94, 'H'],
      [94, 'V'],
    ],
  ],
  [
    225,
    50,
    17,
    [
      [94, 'V'],
      [94, 'W'],
      [98, 'T'],
      [98, 'H'],
      [98, 'V'],
    ],
  ],
  [
    235,
    55,
    18,
    [
      [100, 'V'],
      [104, 'V'],
    ],
  ],
]

const kontexte = [
  'Auf der Flanke eines Reifens steht:',
  'Auf einem Werkstattauftrag steht diese Reifenbezeichnung:',
  'Im Reifenlager ist ein Reifen so beschriftet:',
  'Auf einem Lieferetikett steht diese Reifenbezeichnung:',
]

const zollInMm = 25.4
const mathZahl = (zahl: number) => pp(zahl).replace(',', '{,}')
const spalten = ['Zeichen', 'Bedeutung und Wert']

function zeichen({ breite, querschnitt, felge, lastindex, tempoindex }: DATA) {
  return [breite, querschnitt, 'R', felge, lastindex, tempoindex]
}

export const exercise28000: Exercise<DATA> = {
  title: 'Entschlüsselung einer Reifenbezeichnung',
  source: '[Grundlagen]',
  useCalculator: true,
  duration: 15,
  points: 6,
  generator(rng) {
    const [breite, querschnitt, felge, kennungen] =
      rng.randomItemFromArray(reifengroessen)
    const [lastindex, tempoindex] = rng.randomItemFromArray(kennungen)
    return {
      kontext: rng.randomItemFromArray(kontexte),
      breite,
      querschnitt,
      felge,
      lastindex,
      tempoindex,
    }
  },
  task({ data }) {
    const { kontext, breite, querschnitt, felge, lastindex, tempoindex } = data
    return (
      <>
        <p>
          {kontext}{' '}
          <strong>
            {breite}/{querschnitt} R{felge} {lastindex}
            {tempoindex}
          </strong>
        </p>
        <p>
          Erkläre jedes Zeichen. Gib den zugehörigen Wert mit Einheit an, wenn
          es eine gibt. Nutze dein Tabellenbuch.
        </p>
        <p>
          Berechne die Höhe der Reifenflanke in Millimetern. Rechne auch den
          Nenndurchmesser der Felge von Zoll in Millimeter um.
        </p>
        <ValueTable
          headers={spalten}
          rows={zeichen(data).map(teil => [teil, ''])}
        />
      </>
    )
  },
  solution({ data }) {
    const { breite, querschnitt, felge, lastindex, tempoindex } = data
    const flankeMm = (breite * querschnitt) / 100
    const felgeMm = felge * zollInMm
    return (
      <>
        <ValueTable
          headers={spalten}
          rows={[
            [breite, `Reifenbreite: ${breite} mm`],
            [
              querschnitt,
              `Querschnittsverhältnis: Die Flankenhöhe beträgt ${querschnitt} % der Reifenbreite.`,
            ],
            ['R', 'Radiale Bauart (Radialreifen)'],
            [felge, `Felgen-Nenndurchmesser: ${felge} Zoll`],
            [
              lastindex,
              `Tragfähigkeitsindex: ${traglastKg[lastindex]} kg pro Reifen (Tabellenwert)`,
            ],
            [
              tempoindex,
              `Geschwindigkeitsindex: bis ${hoechstgeschwindigkeit[tempoindex]} km/h (Tabellenwert)`,
            ],
          ]}
        />
        <p>
          <strong>Höhe der Reifenflanke</strong>
        </p>
        <BlockMath
          math={String.raw`${breite}\,\mathrm{mm}\cdot\frac{${querschnitt}}{100}=${mathZahl(flankeMm)}\,\mathrm{mm}`}
        />
        <p>
          <strong>Felgen-Nenndurchmesser</strong>
        </p>
        <BlockMath
          math={String.raw`${felge}\,\mathrm{Zoll}\cdot${mathZahl(zollInMm)}\,\frac{\mathrm{mm}}{\mathrm{Zoll}}=${mathZahl(felgeMm)}\,\mathrm{mm}`}
        />
      </>
    )
  },
}
