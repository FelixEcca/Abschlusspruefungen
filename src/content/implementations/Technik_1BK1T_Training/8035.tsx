import { Exercise } from '@/data/types'
import { pp } from '@/helper/pretty-print'
import { InlineMath } from 'react-katex'

type Target = 'force' | 'mass' | 'acceleration'
interface Basic {
  context: number
  mass: number
  acceleration: number
  target: Target
}
type DATA =
  | {
      kind: 'compare'
      context: number
      light: number
      heavy: number
      force: number
    }
  | { kind: 'basic'; first: Basic; second: Basic }
  | {
      kind: 'drive'
      context: number
      mass: number
      drive: number
      resistance: number
    }
  | {
      kind: 'loaded'
      context: number
      base: number
      people: number
      personMass: number
      boxes: number
      boxMass: number
      force: number
      time: number
    }
  | { kind: 'lift'; context: number; mass: number; pull: number }
  | { kind: 'fall'; context: number; mass: number; resistance: number }

const G = 9.81
const M = '\\mathrm{kg}',
  N = '\\mathrm N',
  A = '\\frac{\\mathrm m}{\\mathrm s^2}',
  V = '\\frac{\\mathrm m}{\\mathrm s}'
const compareContexts = [
  'Zwei Einkaufswagen',
  'Zwei Transportwagen',
  'Zwei Messwagen',
  'Zwei Rollcontainer',
]
const driveContexts = [
  'Ein E-Bike mit Fahrer',
  'Ein Fahrrad mit Fahrer',
  'Ein Motorroller mit Fahrer',
  'Ein elektrischer Transportwagen mit Ladung',
]
const loadedContexts = [
  'Ein Auto',
  'Ein Kleintransporter',
  'Ein Kleinbus',
  'Ein Lieferwagen',
]
const liftContexts = [
  'Ein Baukran hebt eine Last.',
  'Eine Seilwinde hebt einen Motor.',
  'Ein Lastenaufzug hebt eine beladene Plattform.',
  'Eine Hubvorrichtung hebt ein Maschinenteil.',
]
const fallContexts = [
  'Ein Fallschirmspringer mit Ausrüstung',
  'Ein Versorgungspaket mit Fallschirm',
  'Eine Messkapsel mit Fallschirm',
  'Eine Übungspuppe mit Fallschirm',
]
const basicContexts = [
  {
    text: 'Ein Tennisball wird beim Schlag beschleunigt.',
    unit: '\\mathrm g',
    factor: 1000,
  },
  { text: 'Ein Förderwagen wird geradlinig beschleunigt.', unit: M, factor: 1 },
  {
    text: 'Ein Gabelstapler wird geradlinig beschleunigt.',
    unit: M,
    factor: 1,
  },
  {
    text: 'Ein Lkw wird auf gerader Strecke beschleunigt.',
    unit: '\\mathrm t',
    factor: 0.001,
  },
]

function Line({ math }: { math: string }) {
  return (
    <p className="max-w-full overflow-x-auto">
      <InlineMath math={math} />
    </p>
  )
}
function Result({
  symbol,
  value,
  unit,
}: {
  symbol: string
  value: number
  unit: string
}) {
  return <Line math={`\\boxed{${symbol}=${pp(value)}\\,${unit}}`} />
}

function ForceSketch({
  vertical,
  positive,
  negative,
  labels,
  upPositive = true,
}: {
  vertical: boolean
  positive: number
  negative: number
  labels: [string, string]
  upPositive?: boolean
}) {
  const max = Math.max(positive, negative)
  const p = 25 + (55 * positive) / max,
    n = 25 + (55 * negative) / max
  return (
    <svg
      viewBox="0 0 360 240"
      className="my-3 w-full"
      role="img"
      aria-label={
        vertical
          ? `Kräfteskizze: eine Kraft nach oben und eine nach unten; positiv ist nach ${upPositive ? 'oben' : 'unten'}`
          : 'Kräfteskizze: Antriebskraft nach rechts und Widerstandskraft nach links'
      }
    >
      <rect
        x="150"
        y="100"
        width="60"
        height="40"
        rx="3"
        fill="#e2e8f0"
        stroke="#475569"
      />
      <text x="180" y="125" textAnchor="middle" fontSize="14">
        Körper
      </text>
      {vertical ? (
        <>
          <path
            d={`M180,100V${100 - p}l-5,8m5,-8l5,8`}
            fill="none"
            stroke="#2563eb"
            strokeWidth="3"
          />
          <path
            d={`M180,140V${140 + n}l-5,-8m5,8l5,-8`}
            fill="none"
            stroke="#c2410c"
            strokeWidth="3"
          />
          <text x="200" y={105 - p / 2} fontSize="16">
            F
            <tspan baselineShift="sub" fontSize="12">
              {labels[0]}
            </tspan>
          </text>
          <text x="200" y={145 + n / 2} fontSize="16">
            F
            <tspan baselineShift="sub" fontSize="12">
              {labels[1]}
            </tspan>
          </text>
          <path
            d={
              upPositive
                ? 'M320,90V30l-4,7m4,-7l4,7'
                : 'M320,30V90l-4,-7m4,7l4,-7'
            }
            fill="none"
            stroke="#64748b"
          />
          <text x="320" y="110" textAnchor="middle" fontSize="13">
            positiv
          </text>
        </>
      ) : (
        <>
          <path
            d={`M210,120H${210 + p}l-8,-5m8,5l-8,5`}
            fill="none"
            stroke="#2563eb"
            strokeWidth="3"
          />
          <path
            d={`M150,120H${150 - n}l8,-5m-8,5l8,5`}
            fill="none"
            stroke="#c2410c"
            strokeWidth="3"
          />
          <text x={210 + p / 2} y="98" textAnchor="middle" fontSize="16">
            F
            <tspan baselineShift="sub" fontSize="12">
              {labels[0]}
            </tspan>
          </text>
          <text x={150 - n / 2} y="98" textAnchor="middle" fontSize="16">
            F
            <tspan baselineShift="sub" fontSize="12">
              {labels[1]}
            </tspan>
          </text>
          <path d="M230,190H310l-7,-4m7,4l-7,4" fill="none" stroke="#64748b" />
          <text x="270" y="212" textAnchor="middle" fontSize="13">
            positiv
          </text>
        </>
      )}
    </svg>
  )
}

function basicTask(d: Basic) {
  const context = basicContexts[d.context]
  return (
    <>
      <p>{context.text} Die angegebene Kraft ist die resultierende Kraft.</p>
      {d.target !== 'mass' && (
        <Line math={`m=${pp(d.mass * context.factor)}\\,${context.unit}`} />
      )}
      {d.target !== 'force' && (
        <Line
          math={`F_{\\mathrm{res}}=${pp(d.mass * d.acceleration)}\\,${N}`}
        />
      )}
      {d.target !== 'acceleration' && (
        <Line math={`a=${pp(d.acceleration)}\\,${A}`} />
      )}
      <p>
        Berechne{' '}
        {d.target === 'force'
          ? 'die resultierende Kraft in Newton'
          : d.target === 'mass'
            ? 'die Masse in Kilogramm'
            : 'die Beschleunigung'}
        .
      </p>
    </>
  )
}
function basicSolution(d: Basic) {
  const context = basicContexts[d.context],
    force = d.mass * d.acceleration
  return (
    <>
      {d.target !== 'mass' && context.factor !== 1 && (
        <Line
          math={`m=${pp(d.mass * context.factor)}\\,${context.unit}=${pp(d.mass)}\\,${M}`}
        />
      )}
      <Line math={'F_{\\mathrm{res}}=m\\cdot a'} />
      {d.target === 'force' ? (
        <>
          <Line
            math={`F_{\\mathrm{res}}=${pp(d.mass)}\\,${M}\\cdot${pp(d.acceleration)}\\,${A}`}
          />
          <Result symbol={'F_{\\mathrm{res}}'} value={force} unit={N} />
        </>
      ) : d.target === 'mass' ? (
        <>
          <Line math={'m=\\frac{F_{\\mathrm{res}}}{a}'} />
          <Line
            math={`m=\\frac{${pp(force)}\\,${N}}{${pp(d.acceleration)}\\,${A}}`}
          />
          <Result symbol="m" value={d.mass} unit={M} />
        </>
      ) : (
        <>
          <Line math={'a=\\frac{F_{\\mathrm{res}}}{m}'} />
          <Line math={`a=\\frac{${pp(force)}\\,${N}}{${pp(d.mass)}\\,${M}}`} />
          <Result symbol="a" value={d.acceleration} unit={A} />
        </>
      )}
    </>
  )
}
function positive(...values: number[]) {
  return values.every(x => Number.isFinite(x) && x > 0 && x < 1e8)
}
function validBasic(d: Basic) {
  return (
    [0, 1, 2, 3].includes(d.context) &&
    positive(d.mass, d.acceleration) &&
    ['force', 'mass', 'acceleration'].includes(d.target)
  )
}

export const exercise8035: Exercise<DATA> = {
  title: 'Kraft, Masse und Beschleunigung',
  useCalculator: true,
  duration: 8,
  originalData: {
    kind: 'compare',
    context: 0,
    light: 25,
    heavy: 125,
    force: 100,
  },
  generator: rng => {
    const kind = rng.randomItemFromArray<DATA['kind']>([
      'compare',
      'basic',
      'drive',
      'loaded',
      'lift',
      'fall',
    ])
    const context = rng.randomIntBetween(0, 3)
    if (kind === 'compare') {
      const light = [
        rng.randomIntBetween(4, 8) * 5,
        rng.randomIntBetween(4, 10) * 10,
        rng.randomIntBetween(2, 8) / 10,
        rng.randomIntBetween(2, 6) * 5,
      ][context]
      return {
        kind,
        context,
        light,
        heavy: light * rng.randomIntBetween(2, 5),
        force: light * rng.randomIntBetween(1, 4),
      }
    }
    if (kind === 'basic') {
      const make = (context: number): Basic => ({
        context,
        mass: [
          rng.randomIntBetween(4, 8) / 100,
          rng.randomIntBetween(2, 10) * 50,
          rng.randomIntBetween(15, 35) * 100,
          rng.randomIntBetween(5, 15) * 1000,
        ][context],
        acceleration:
          context === 0
            ? rng.randomIntBetween(4, 12) * 25
            : rng.randomIntBetween(2, 12) / 10,
        target: rng.randomItemFromArray<Target>([
          'force',
          'mass',
          'acceleration',
        ]),
      })
      const [a, b] = rng.shuffleArray([0, 1, 2, 3])
      return { kind, first: make(a), second: make(b) }
    }
    if (kind === 'drive') {
      const mass = rng.randomIntBetween(8, 15) * (context === 3 ? 20 : 10)
      const resistance = rng.randomIntBetween(2, 6) * 10
      return {
        kind,
        context,
        mass,
        resistance,
        drive: resistance + (mass * rng.randomIntBetween(2, 12)) / 10,
      }
    }
    if (kind === 'loaded') {
      const base =
        (context === 0 ? 1100 : 1800) + rng.randomIntBetween(0, 6) * 100
      const people = rng.randomIntBetween(1, 4),
        personMass = rng.randomIntBetween(12, 18) * 5
      const boxes = rng.randomIntBetween(2, 8),
        boxMass = rng.randomIntBetween(2, 5) * 5
      const mass = base + people * personMass + boxes * boxMass
      return {
        kind,
        context,
        base,
        people,
        personMass,
        boxes,
        boxMass,
        force: (mass * rng.randomIntBetween(4, 12)) / 5,
        time: rng.randomIntBetween(3, 8),
      }
    }
    if (kind === 'lift') {
      const mass = rng.randomIntBetween(1, 8) * 100
      return {
        kind,
        context,
        mass,
        pull: mass * (G + rng.randomIntBetween(2, 12) / 10),
      }
    }
    const mass = [
      rng.randomIntBetween(6, 10) * 10,
      rng.randomIntBetween(3, 20),
      rng.randomIntBetween(1, 5),
      rng.randomIntBetween(6, 10) * 10,
    ][context]
    return {
      kind: 'fall',
      context,
      mass,
      resistance: mass * (G + rng.randomItemFromArray([0.5, 1, 2, 4])),
    }
  },
  constraint: ({ data: d }) => {
    if (d.kind === 'basic')
      return (
        validBasic(d.first) &&
        validBasic(d.second) &&
        d.first.context !== d.second.context
      )
    if (![0, 1, 2, 3].includes(d.context)) return false
    switch (d.kind) {
      case 'compare':
        return positive(d.light, d.heavy, d.force) && d.heavy > d.light
      case 'drive':
        return positive(d.mass, d.drive, d.resistance) && d.drive > d.resistance
      case 'loaded':
        return (
          positive(
            d.base,
            d.people,
            d.personMass,
            d.boxes,
            d.boxMass,
            d.force,
            d.time,
          ) &&
          Number.isInteger(d.people) &&
          Number.isInteger(d.boxes)
        )
      case 'lift':
        return positive(d.mass, d.pull) && d.pull > d.mass * G
      case 'fall':
        return positive(d.mass, d.resistance) && d.resistance > d.mass * G
      default:
        return false
    }
  },
  intro: ({ data: d }) => {
    switch (d.kind) {
      case 'basic':
        return null
      case 'compare':
        return (
          <>
            <p>
              {compareContexts[d.context]} werden aus der Ruhe angeschoben. Bei
              beiden wirkt dieselbe konstante resultierende Kraft.
            </p>
            <Line
              math={`m_A=${pp(d.light)}\\,${M},\\qquad m_B=${pp(d.heavy)}\\,${M}`}
            />
            <Line math={`F_{\\mathrm{res}}=${pp(d.force)}\\,${N}`} />
          </>
        )
      case 'drive':
        return (
          <>
            <p>
              {driveContexts[d.context]} fährt auf gerader, ebener Strecke nach
              rechts. Betrachte nur die horizontalen Kräfte; nach rechts ist
              positiv.
            </p>
            <Line math={`m=${pp(d.mass)}\\,${M}`} />
            <Line
              math={`F_A=${pp(d.drive)}\\,${N},\\qquad F_W=${pp(d.resistance)}\\,${N}`}
            />
            <p>
              Die Antriebskraft wirkt nach rechts, die Widerstandskraft nach
              links.
            </p>
          </>
        )
      case 'loaded':
        return (
          <>
            <p>
              {loadedContexts[d.context]} hat einschließlich Fahrer die Masse{' '}
              <InlineMath math={`${pp(d.base)}\\,${M}`} />. Dazu kommen{' '}
              {pp(d.people)} Personen mit jeweils{' '}
              <InlineMath math={`${pp(d.personMass)}\\,${M}`} /> und{' '}
              {pp(d.boxes)} Kisten mit jeweils{' '}
              <InlineMath math={`${pp(d.boxMass)}\\,${M}`} />.
            </p>
            <p>
              Die konstante resultierende Kraft beträgt{' '}
              <InlineMath math={`F_{\\mathrm{res}}=${pp(d.force)}\\,${N}`} />.
              Das Fahrzeug startet aus der Ruhe.
            </p>
          </>
        )
      case 'lift':
        return (
          <>
            <p>
              {liftContexts[d.context]} Die Gesamtmasse des angehobenen Körpers
              beträgt <InlineMath math={`m=${pp(d.mass)}\\,${M}`} />. Beim
              Anfahren nach oben wirkt die Seilkraft{' '}
              <InlineMath math={`F_Z=${pp(d.pull)}\\,${N}`} />.
            </p>
            <p>
              Nach oben ist positiv. Berücksichtige Seilkraft und Gewichtskraft,
              weitere Kräfte werden vernachlässigt. Verwende{' '}
              <InlineMath math={`g=${pp(G)}\\,${A}`} />.
            </p>
          </>
        )
      case 'fall':
        return (
          <>
            <p>
              {fallContexts[d.context]} hat die Masse{' '}
              <InlineMath math={`m=${pp(d.mass)}\\,${M}`} /> und bewegt sich
              nach unten. Beim Öffnen des Schirms wirkt die Luftwiderstandskraft{' '}
              <InlineMath math={`F_L=${pp(d.resistance)}\\,${N}`} /> nach oben.
            </p>
            <p>
              Nach unten ist positiv. Berücksichtige Gewichtskraft und
              Luftwiderstandskraft. Verwende{' '}
              <InlineMath math={`g=${pp(G)}\\,${A}`} />.
            </p>
          </>
        )
    }
  },
  tasks: [
    {
      task: ({ data: d }) => {
        switch (d.kind) {
          case 'basic':
            return basicTask(d.first)
          case 'compare':
            return (
              <p>
                Begründe zunächst ohne Rechnung, welcher Wagen stärker
                beschleunigt wird. Berechne anschließend die Beschleunigung
                beider Wagen.
              </p>
            )
          case 'drive':
            return (
              <p>
                Skizziere die horizontalen Kräfte. Berechne die resultierende
                Kraft und die Beschleunigung.
              </p>
            )
          case 'loaded':
            return (
              <p>Bestimme die Gesamtmasse und berechne die Beschleunigung.</p>
            )
          case 'lift':
            return (
              <p>
                Berechne die Gewichtskraft und skizziere die Kräfte. Bestimme
                anschließend die resultierende Kraft und die Beschleunigung.
              </p>
            )
          case 'fall':
            return (
              <p>
                Skizziere die Kräfte. Berechne Gewichtskraft, resultierende
                Kraft und Beschleunigung unmittelbar nach der Schirmöffnung.
              </p>
            )
        }
      },
      solution: ({ data: d }) => {
        if (d.kind === 'basic') return basicSolution(d.first)
        if (d.kind === 'compare')
          return (
            <>
              <p>
                Wagen A hat die kleinere Masse. Bei gleicher resultierender
                Kraft beschleunigt er stärker.
              </p>
              <Line math={'a=\\frac{F_{\\mathrm{res}}}{m}'} />
              <Line
                math={`a_A=\\frac{${pp(d.force)}\\,${N}}{${pp(d.light)}\\,${M}}`}
              />
              <Result symbol="a_A" value={d.force / d.light} unit={A} />
              <Line
                math={`a_B=\\frac{${pp(d.force)}\\,${N}}{${pp(d.heavy)}\\,${M}}`}
              />
              <Result symbol="a_B" value={d.force / d.heavy} unit={A} />
            </>
          )
        if (d.kind === 'loaded') {
          const mass = d.base + d.people * d.personMass + d.boxes * d.boxMass
          return (
            <>
              <Line math={'m_{\\mathrm{ges}}=m_0+n_Pm_P+n_Km_K'} />
              <Line
                math={`m_{\\mathrm{ges}}=(${pp(d.base)}+${pp(d.people)}\\cdot${pp(d.personMass)}+${pp(d.boxes)}\\cdot${pp(d.boxMass)})\\,${M}`}
              />
              <Result symbol={'m_{\\mathrm{ges}}'} value={mass} unit={M} />
              <Line
                math={`a=\\frac{F_{\\mathrm{res}}}{m_{\\mathrm{ges}}}=\\frac{${pp(d.force)}\\,${N}}{${pp(mass)}\\,${M}}`}
              />
              <Result symbol="a" value={d.force / mass} unit={A} />
            </>
          )
        }
        const weight = d.mass * G
        const force =
          d.kind === 'drive'
            ? d.drive - d.resistance
            : d.kind === 'lift'
              ? d.pull - weight
              : weight - d.resistance
        return (
          <>
            {d.kind === 'drive' ? (
              <>
                <ForceSketch
                  vertical={false}
                  positive={d.drive}
                  negative={d.resistance}
                  labels={['A', 'W']}
                />
                <Line math={'F_{\\mathrm{res}}=F_A-F_W'} />
                <Line
                  math={`F_{\\mathrm{res}}=(${pp(d.drive)}-${pp(d.resistance)})\\,${N}`}
                />
              </>
            ) : (
              <>
                <ForceSketch
                  vertical
                  upPositive={d.kind === 'lift'}
                  positive={d.kind === 'lift' ? d.pull : d.resistance}
                  negative={weight}
                  labels={d.kind === 'lift' ? ['Z', 'G'] : ['L', 'G']}
                />
                {d.kind === 'fall' && (
                  <p>
                    Die Skizze zeigt die Kräfte nach oben und unten. Für die
                    Rechnung ist hier nach unten positiv.
                  </p>
                )}
                <Line
                  math={`F_G=m\\cdot g=${pp(d.mass)}\\,${M}\\cdot${pp(G)}\\,${A}`}
                />
                <Result symbol="F_G" value={weight} unit={N} />
                <Line
                  math={
                    d.kind === 'lift'
                      ? 'F_{\\mathrm{res}}=F_Z-F_G'
                      : 'F_{\\mathrm{res}}=F_G-F_L'
                  }
                />
                <Line
                  math={`F_{\\mathrm{res}}=(${pp(d.kind === 'lift' ? d.pull : weight)}-${pp(d.kind === 'lift' ? weight : d.resistance)})\\,${N}`}
                />
              </>
            )}
            <Result symbol={'F_{\\mathrm{res}}'} value={force} unit={N} />
            <Line
              math={`a=\\frac{F_{\\mathrm{res}}}{m}=\\frac{${pp(force)}\\,${N}}{${pp(d.mass)}\\,${M}}`}
            />
            <Result symbol="a" value={force / d.mass} unit={A} />
          </>
        )
      },
    },
    {
      task: ({ data: d }) => {
        switch (d.kind) {
          case 'basic':
            return basicTask(d.second)
          case 'compare':
            return (
              <p>
                Welche resultierende Kraft müsste auf Wagen B wirken, damit er
                dieselbe Beschleunigung wie Wagen A aus dem ersten Teil
                erreicht?
              </p>
            )
          case 'drive':
            return (
              <p>
                Wie groß muss die Antriebskraft bei unverändertem Widerstand
                sein, damit die Beschleunigung null ist? Beschreibe die weitere
                Bewegung des bereits fahrenden Fahrzeugs.
              </p>
            )
          case 'loaded':
            return (
              <p>
                Berechne die Geschwindigkeit nach{' '}
                <InlineMath math={`t=${pp(d.time)}\\,\\mathrm s`} />. Welche
                resultierende Kraft wäre bei gleicher Gesamtmasse für die
                doppelte Beschleunigung erforderlich?
              </p>
            )
          case 'lift':
            return (
              <p>
                Wie groß muss die Seilkraft sein, wenn sich die Last
                gleichförmig nach oben bewegt? Begründe.
              </p>
            )
          case 'fall':
            return (
              <p>
                Deute das Vorzeichen der Beschleunigung und beschreibe die
                Geschwindigkeitsänderung unmittelbar nach der Schirmöffnung. Wie
                groß müsste die Luftwiderstandskraft für gleichförmiges Sinken
                sein?
              </p>
            )
        }
      },
      solution: ({ data: d }) => {
        switch (d.kind) {
          case 'basic':
            return basicSolution(d.second)
          case 'compare':
            return (
              <>
                <Line math={'F_{B,\\mathrm{neu}}=m_B\\cdot a_A'} />
                <Line
                  math={`F_{B,\\mathrm{neu}}=${pp(d.heavy)}\\,${M}\\cdot${pp(d.force / d.light)}\\,${A}`}
                />
                <Result
                  symbol={'F_{B,\\mathrm{neu}}'}
                  value={(d.heavy * d.force) / d.light}
                  unit={N}
                />
              </>
            )
          case 'drive':
            return (
              <>
                <p>Ohne Beschleunigung ist die resultierende Kraft null:</p>
                <Line math={'F_A-F_W=0\\quad\\Rightarrow\\quad F_A=F_W'} />
                <Result symbol="F_A" value={d.resistance} unit={N} />
                <p>
                  Das bereits fahrende Fahrzeug bewegt sich geradlinig mit
                  konstanter Geschwindigkeit weiter.
                </p>
              </>
            )
          case 'loaded': {
            const mass = d.base + d.people * d.personMass + d.boxes * d.boxMass,
              a = d.force / mass
            return (
              <>
                <Line math={'v=v_0+a\\cdot t,\\qquad v_0=0'} />
                <Line
                  math={`v=${pp(a)}\\,${A}\\cdot${pp(d.time)}\\,\\mathrm s`}
                />
                <Result symbol="v" value={a * d.time} unit={V} />
                <p>
                  Bei gleicher Masse verlangt die doppelte Beschleunigung die
                  doppelte resultierende Kraft:
                </p>
                <Line
                  math={
                    'F_{\\mathrm{neu}}=m_{\\mathrm{ges}}\\cdot(2a)=2F_{\\mathrm{res}}'
                  }
                />
                <Result
                  symbol={'F_{\\mathrm{neu}}'}
                  value={2 * d.force}
                  unit={N}
                />
              </>
            )
          }
          case 'lift':
            return (
              <>
                <p>
                  Gleichförmige Bewegung bedeutet <InlineMath math="a=0" />.
                  Deshalb gleichen sich Seil- und Gewichtskraft aus:
                </p>
                <Line
                  math={'F_Z-F_G=0\\quad\\Rightarrow\\quad F_Z=F_G=m\\cdot g'}
                />
                <Result symbol="F_Z" value={d.mass * G} unit={N} />
              </>
            )
          case 'fall':
            return (
              <>
                <p>
                  Die Beschleunigung ist negativ und zeigt nach oben, entgegen
                  der festgelegten positiven Richtung. Der Körper bewegt sich
                  zunächst weiter nach unten, wird dabei aber langsamer. Eine
                  negative Beschleunigung kehrt die Bewegungsrichtung nicht
                  sofort um.
                </p>
                <p>Für gleichförmiges Sinken ist die Beschleunigung null:</p>
                <Line
                  math={'F_G-F_L=0\\quad\\Rightarrow\\quad F_L=F_G=m\\cdot g'}
                />
                <Result symbol="F_L" value={d.mass * G} unit={N} />
              </>
            )
        }
      },
    },
  ],
}
