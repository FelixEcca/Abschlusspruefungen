import type { Exercise } from '@/data/types'
import { pp } from '@/helper/pretty-print'
import { InlineMath } from 'react-katex'

type Target = 'F' | 'D' | 's'
type Transfer =
  | { kind: 'length'; length: number; change: number; stiffness: number }
  | { kind: 'weigh'; reference: number; scale: number; goal: number }
  | { kind: 'cart'; mass: number; stiffness: number; offset: number }

interface DATA {
  setup: string
  target: Target
  stiffness: number
  offset: number
  inputUnit: 'cm' | 'mm'
  transfer: Transfer
}

const setups = [
  'In der Werkstatt wird eine Feder waagerecht eingespannt.',
  'An einem Prüfstand wird eine waagerecht eingebaute Feder getestet.',
  'Eine Feder in einem Modellstoßdämpfer liegt waagerecht.',
  'Eine waagerechte Feder dient als Rücksteller an einem Schieber.',
]
const labels = {
  F: 'die Federkraft',
  D: 'die Federkonstante',
  s: 'die Auslenkung',
}
const N = '\\mathrm{N}'
const M = '\\mathrm{m}'
const NM = '\\frac{\\mathrm{N}}{\\mathrm{m}}'
const ACC = '\\frac{\\mathrm{m}}{\\mathrm{s}^2}'
const q = (value: number, unit: string) =>
  `${pp(value).replace(',', '{,}')}\\,${unit}`
const line = (math: string) => (
  <p className="max-w-full overflow-x-auto">
    <InlineMath math={math} />
  </p>
)

function practiceSolution({ target, stiffness, offset, inputUnit }: DATA) {
  const s = Math.abs(offset) / 1000
  const f = stiffness * s
  const sInM = q(s, M)
  const d = q(stiffness, NM)
  const fInN = q(f, N)
  const displayedOffset =
    inputUnit === 'cm' ? Math.abs(offset) / 10 : Math.abs(offset)
  return (
    <>
      {target !== 's' &&
        line(`s=${q(displayedOffset, `\\mathrm{${inputUnit}}`)}=${sInM}`)}
      {target === 'F' && (
        <>
          {line(`F=D\\cdot s=${d}\\cdot ${sInM}=${fInN}`)}
          <p>
            Die Federkraft zeigt zurück zur unbelasteten Lage, also nach{' '}
            {offset > 0 ? 'links' : 'rechts'}.
          </p>
        </>
      )}
      {target === 'D' && (
        <>
          {line('F=D\\cdot s\\quad\\Rightarrow\\quad D=\\frac{F}{s}')}
          {line(`D=\\frac{${fInN}}{${sInM}}=${d}`)}
        </>
      )}
      {target === 's' && (
        <>
          {line('F=D\\cdot s\\quad\\Rightarrow\\quad s=\\frac{F}{D}')}
          {line(`s=\\frac{${fInN}}{${d}}=${sInM}`)}
        </>
      )}
    </>
  )
}

function transferTask(transfer: Transfer) {
  switch (transfer.kind) {
    case 'length':
      return (
        <p>
          Eine Feder an einer Prüfvorrichtung ist unbelastet {transfer.length}{' '}
          cm lang. Unter Belastung misst man {transfer.length + transfer.change}{' '}
          cm. Ihre Federkonstante beträgt{' '}
          <InlineMath math={q(transfer.stiffness, NM)} />. Berechne die
          Auslenkung und den Betrag der Federkraft. Gib an, ob die Federkraft
          die Feder verkürzen oder verlängern würde.
        </p>
      )
    case 'weigh':
      return (
        <p>
          Du sollst {transfer.goal} g Mehl ohne Waage abwiegen. Eine
          Referenzmasse von {transfer.reference} g verlängert eine Feder um{' '}
          {pp((transfer.reference * transfer.scale) / 100)} mm, gemessen ab der
          Position mit leerer Aufhängung. Um wie viele Millimeter muss sich
          dieselbe Feder ab dieser Position für das Mehl verlängern? Begründe
          deinen Rechenweg.
        </p>
      )
    case 'cart':
      return (
        <p>
          Ein Wagen mit einer Masse von {pp(transfer.mass)} kg ist auf einer
          waagerechten, reibungsfreien Bahn an einer Feder befestigt. Die Feder
          hat eine Federkonstante von{' '}
          <InlineMath math={q(transfer.stiffness, NM)} />. Der Wagen wird aus
          der Ruhelage um {Math.abs(transfer.offset)} mm nach{' '}
          {transfer.offset > 0 ? 'rechts' : 'links'} verschoben und losgelassen.
          Berechne seine Beschleunigung im Moment des Loslassens und gib die
          Richtung an.
        </p>
      )
  }
}

function transferSolution(transfer: Transfer) {
  switch (transfer.kind) {
    case 'length': {
      const { length, change, stiffness } = transfer
      const cm = '\\mathrm{cm}'
      const s = Math.abs(change) / 100
      return (
        <>
          <p>
            Die Auslenkung ist die Längenänderung, nicht die gesamte Federlänge.
          </p>
          {line(
            `s=\\lvert l-l_0\\rvert=\\lvert ${q(length + change, cm)}-${q(length, cm)}\\rvert=${q(Math.abs(change), cm)}`,
          )}
          {line(`s=${q(s, M)}`)}
          {line(
            `F=D\\cdot s=${q(stiffness, NM)}\\cdot ${q(s, M)}=${q(stiffness * s, N)}`,
          )}
          <p>
            Die Federkraft wirkt zurück zur unbelasteten Länge: Sie würde die
            Feder {change > 0 ? 'verkürzen' : 'verlängern'}.
          </p>
        </>
      )
    }
    case 'weigh': {
      const { reference, scale, goal } = transfer
      const mm = '\\mathrm{mm}'
      const g = '\\mathrm{g}'
      return (
        <>
          <p>
            Die zusätzliche Gewichtskraft ist proportional zur angehängten
            Masse. Im Gleichgewicht gleicht die Feder diese zusätzliche Kraft
            aus. Deshalb ändert sich die Auslenkung im gleichen Verhältnis wie
            die Masse.
          </p>
          {line(
            `s_{\\mathrm{Mehl}}=\\frac{m_{\\mathrm{Mehl}}}{m_{\\mathrm{ref}}}\\cdot s_{\\mathrm{ref}}`,
          )}
          {line(
            `s_{\\mathrm{Mehl}}=\\frac{${q(goal, g)}}{${q(reference, g)}}\\cdot ${q((reference * scale) / 100, mm)}=${q((goal * scale) / 100, mm)}`,
          )}
        </>
      )
    }
    case 'cart': {
      const { mass, stiffness, offset } = transfer
      const s = Math.abs(offset) / 1000
      const f = stiffness * s
      const a = f / mass
      const rounded = Math.round(a * 100) / 100
      return (
        <>
          <p>
            Die Federkraft ist hier die einzige waagerechte Kraft. Wir rechnen
            mit ihrem Betrag.
          </p>
          {line(`s=${q(Math.abs(offset), '\\mathrm{mm}')}=${q(s, M)}`)}
          {line(`F=D\\cdot s=${q(stiffness, NM)}\\cdot ${q(s, M)}=${q(f, N)}`)}
          {line(
            `a=\\frac{F}{m}=\\frac{${q(f, N)}}{${q(mass, '\\mathrm{kg}')}}${Math.abs(a - rounded) < 1e-8 ? '=' : '\\approx'}${q(rounded, ACC)}`,
          )}
          <p>
            Der Wagen beschleunigt zurück zur Ruhelage, also nach{' '}
            {offset > 0 ? 'links' : 'rechts'}.
          </p>
        </>
      )
    }
  }
}

export const exercise8037: Exercise<DATA> = {
  title: 'Federkraft berechnen',
  useCalculator: true,
  duration: 10,
  generator(rng) {
    const kind = rng.randomItemFromArray<Transfer['kind']>([
      'length',
      'weigh',
      'cart',
    ])
    let transfer: Transfer
    switch (kind) {
      case 'length':
        transfer = {
          kind,
          length: rng.randomIntBetween(12, 30),
          change: rng.randomIntBetween(2, 8) * (rng.randomBoolean() ? 1 : -1),
          stiffness: rng.randomIntBetween(200, 1500, 50),
        }
        break
      case 'weigh':
        transfer = {
          kind,
          reference: rng.randomItemFromArray([100, 125, 150, 200, 250]),
          scale: rng.randomIntBetween(12, 24, 2),
          goal: rng.randomItemFromArray([115, 137, 160, 180, 225, 275]),
        }
        break
      case 'cart':
        transfer = {
          kind,
          mass: rng.randomItemFromArray([0.75, 1, 1.2, 1.5, 2, 2.5]),
          stiffness: rng.randomIntBetween(80, 320, 20),
          offset:
            rng.randomIntBetween(15, 50, 5) * (rng.randomBoolean() ? 1 : -1),
        }
    }
    const inputUnit = rng.randomItemFromArray<'cm' | 'mm'>(['cm', 'mm'])
    return {
      setup: rng.randomItemFromArray(setups),
      target: rng.randomItemFromArray<Target>(['F', 'D', 's']),
      stiffness: rng.randomIntBetween(80, 600, 20),
      offset: rng.randomIntBetween(10, 70, 5) * (rng.randomBoolean() ? 1 : -1),
      inputUnit,
      transfer,
    }
  },
  intro: () => (
    <p>
      Alle Federn bleiben im Hooke’schen Bereich. Es gilt{' '}
      <InlineMath math="F=D\cdot s" />. Dabei ist <InlineMath math="s" /> der
      Abstand zur unbelasteten Lage und <InlineMath math="F" /> der Betrag der
      Federkraft.
    </p>
  ),
  tasks: [
    {
      task: ({ data }) => {
        const { target, setup, stiffness, offset, inputUnit } = data
        const known = {
          F: q((stiffness * Math.abs(offset)) / 1000, N),
          D: q(stiffness, NM),
          s: q(
            inputUnit === 'cm' ? Math.abs(offset) / 10 : Math.abs(offset),
            `\\mathrm{${inputUnit}}`,
          ),
        }
        const givens = (['D', 's', 'F'] as const)
          .filter(symbol => symbol !== target)
          .map(symbol => `${symbol}=${known[symbol]}`)
          .join(',\\quad ')
        return (
          <>
            <p>
              {setup} Sie ist links befestigt. Das rechte Federende kann sich
              bewegen.{' '}
              {target === 'F' &&
                `Es wurde aus der unbelasteten Lage nach ${offset > 0 ? 'rechts' : 'links'} bewegt.`}
            </p>
            {line(givens)}
            <p>
              Berechne {labels[target]} <InlineMath math={target} />.
              {target === 'F' && ' Gib auch die Kraftrichtung an.'}
              {target === 's' && ' Gib die Auslenkung in Metern an.'}
            </p>
          </>
        )
      },
      solution: ({ data }) => practiceSolution(data),
    },
    {
      task: ({ data }) => transferTask(data.transfer),
      solution: ({ data }) => transferSolution(data.transfer),
    },
  ],
}
