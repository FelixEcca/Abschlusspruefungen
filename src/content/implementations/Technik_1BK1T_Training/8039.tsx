import type { Exercise } from '@/data/types'
import { pp } from '@/helper/pretty-print'
import { InlineMath } from 'react-katex'

type Target = 'F_R' | 'F_N' | 'mu'
type Transfer =
  | { kind: 'load'; mass: number; addedMass: number; mu: number }
  | { kind: 'pull'; mass: number; mu: number; pull: number }
  | { kind: 'floor'; mass: number; muA: number; muB: number; limit: number }

interface DATA {
  situation: string
  target: Target
  normal: number
  mu: number
  transfer: Transfer
}

const situations = [
  'Eine Transportkiste gleitet bei einem Versuch über den Werkstattboden.',
  'Ein Versuchsschlitten gleitet über eine beschichtete Testbahn.',
  'Eine beladene Kunststoffwanne gleitet über den Boden einer Halle.',
  'Ein Holzklotz gleitet über eine waagerechte Prüfplatte.',
]
const labels = {
  F_R: 'die Gleitreibungskraft',
  F_N: 'die Normalkraft',
  mu: 'den Gleitreibungskoeffizienten',
}
const symbols = { F_R: 'F_R', F_N: 'F_N', mu: '\\mu_G' }
const G = 9.81
const N = '\\mathrm{N}'
const KG = '\\mathrm{kg}'
const ACC = '\\frac{\\mathrm{m}}{\\mathrm{s}^2}'
const n = (value: number) => pp(value).replace(',', '{,}')
const q = (value: number, unit: string) => `${n(value)}\\,${unit}`
const line = (math: string) => (
  <p className="max-w-full overflow-x-auto">
    <InlineMath math={math} />
  </p>
)
const result = (value: number, unit: string) => {
  const rounded = Math.round(value * 100) / 100
  return `${Math.abs(value - rounded) < 1e-8 ? '=' : '\\approx'}${q(rounded, unit)}`
}

function practiceSolution({ target, normal, mu }: DATA) {
  const friction = mu * normal
  switch (target) {
    case 'F_R':
      return line(
        `F_R=\\mu_G\\cdot F_N=${n(mu)}\\cdot ${q(normal, N)}=${q(friction, N)}`,
      )
    case 'F_N':
      return (
        <>
          {line(
            'F_R=\\mu_G\\cdot F_N\\quad\\Rightarrow\\quad F_N=\\frac{F_R}{\\mu_G}',
          )}
          {line(`F_N=\\frac{${q(friction, N)}}{${n(mu)}}=${q(normal, N)}`)}
        </>
      )
    case 'mu':
      return (
        <>
          {line(
            `\\mu_G=\\frac{F_R}{F_N}=\\frac{${q(friction, N)}}{${q(normal, N)}}=${n(mu)}`,
          )}
          <p>
            Der Gleitreibungskoeffizient hat keine Einheit: Newton kürzt sich
            heraus.
          </p>
        </>
      )
  }
}

function transferTask(transfer: Transfer) {
  switch (transfer.kind) {
    case 'load':
      return (
        <p>
          Eine Kiste mit einer Masse von {transfer.mass} kg wird waagerecht mit
          gleichbleibender Geschwindigkeit über den Hallenboden gezogen. Nun
          kommen {transfer.addedMass} kg dazu. Der Gleitreibungskoeffizient
          beträgt weiterhin <InlineMath math={`\\mu_G=${n(transfer.mu)}`} />.
          Berechne die neue Zugkraft für das gleichförmige Weiterziehen. Um wie
          viele Newton nimmt die nötige Zugkraft zu?
        </p>
      )
    case 'pull':
      return (
        <p>
          Ein Schlitten mit einer Gesamtmasse von {transfer.mass} kg gleitet
          nach rechts über ebenen Schnee. Er wird mit {transfer.pull} N
          waagerecht nach rechts gezogen. Für die Gleitreibung gilt{' '}
          <InlineMath math={`\\mu_G=${n(transfer.mu)}`} />. Berechne die
          Beschleunigung. Wird der Schlitten schneller oder langsamer?
        </p>
      )
    case 'floor':
      return (
        <p>
          Eine Kiste mit einer Masse von {transfer.mass} kg gleitet über einen
          waagerechten Boden. Für Boden A gilt{' '}
          <InlineMath math={`\\mu_G=${n(transfer.muA)}`} />, für Boden B{' '}
          <InlineMath math={`\\mu_G=${n(transfer.muB)}`} />. Du kannst höchstens
          mit {transfer.limit} N waagerecht ziehen. Auf welchem Boden kannst du
          die bereits gleitende Kiste gleichförmig weiterziehen? Begründe
          rechnerisch.
        </p>
      )
  }
}

function transferSolution(transfer: Transfer) {
  switch (transfer.kind) {
    case 'load': {
      const { mass, addedMass, mu } = transfer
      const normal = (mass + addedMass) * G
      return (
        <>
          <p>
            Auf dem waagerechten Boden gleicht die Normalkraft die Gewichtskraft
            aus:
          </p>
          {line(
            `F_N=(${q(mass, KG)}+${q(addedMass, KG)})\\cdot g=${q(normal, N)}`,
          )}
          <p>
            Beim gleichförmigen Weiterziehen sind Zugkraft und
            Gleitreibungskraft gleich groß.
          </p>
          {line(
            `F_Z=F_R=\\mu_G\\cdot F_N=${n(mu)}\\cdot ${q(normal, N)}${result(mu * normal, N)}`,
          )}
          <p>Für die Zunahme zählt nur die zusätzliche Masse:</p>
          {line(
            `\\Delta F_Z=\\mu_G\\cdot\\Delta m\\cdot g=${n(mu)}\\cdot ${q(addedMass, KG)}\\cdot g${result(mu * addedMass * G, N)}`,
          )}
        </>
      )
    }
    case 'pull': {
      const { mass, mu, pull } = transfer
      const friction = mu * mass * G
      const net = pull - friction
      return (
        <>
          <p>
            Wir rechnen nach rechts positiv. Die Gleitreibung wirkt nach links.
          </p>
          {line(`F_N=m\\cdot g=${q(mass, KG)}\\cdot g=${q(mass * G, N)}`)}
          {line(
            `F_R=\\mu_G\\cdot F_N=${n(mu)}\\cdot ${q(mass * G, N)}=${q(friction, N)}`,
          )}
          {line(
            `F_{\\mathrm{res}}=F_Z-F_R=${q(pull, N)}-${q(friction, N)}=${q(net, N)}`,
          )}
          {line(
            `a=\\frac{F_{\\mathrm{res}}}{m}=\\frac{${q(net, N)}}{${q(mass, KG)}}${result(net / mass, ACC)}`,
          )}
          <p>
            Der Schlitten wird{' '}
            {net > 0
              ? 'schneller, weil die Beschleunigung in Bewegungsrichtung zeigt'
              : 'langsamer, weil die Beschleunigung entgegen der Bewegungsrichtung zeigt'}
            .
          </p>
        </>
      )
    }
    case 'floor': {
      const { mass, muA, muB, limit } = transfer
      const normal = mass * G
      const a = muA * normal
      const b = muB * normal
      return (
        <>
          {line(`F_N=m\\cdot g=${q(mass, KG)}\\cdot g=${q(normal, N)}`)}
          <p>
            Die Zugkraft muss beim gleichförmigen Weiterziehen gerade die
            Gleitreibung ausgleichen.
          </p>
          {line(
            `F_{R,\\mathrm{A}}=${n(muA)}\\cdot ${q(normal, N)}${result(a, N)}`,
          )}
          {line(
            `F_{R,\\mathrm{B}}=${n(muB)}\\cdot ${q(normal, N)}${result(b, N)}`,
          )}
          <p>
            Nur auf Boden {a < b ? 'A' : 'B'} reichen die verfügbaren {limit} N
            aus.
          </p>
        </>
      )
    }
  }
}

export const exercise8039: Exercise<DATA> = {
  title: 'Reibungskraft berechnen',
  useCalculator: true,
  duration: 10,
  generator(rng) {
    const kind = rng.randomItemFromArray<Transfer['kind']>([
      'load',
      'pull',
      'floor',
    ])
    let transfer: Transfer
    switch (kind) {
      case 'load':
        transfer = {
          kind,
          mass: rng.randomIntBetween(10, 30),
          addedMass: rng.randomIntBetween(3, 18),
          mu: rng.randomIntBetween(20, 45, 5) / 100,
        }
        break
      case 'pull': {
        const mass = rng.randomIntBetween(20, 65)
        const mu = rng.randomIntBetween(8, 24, 2) / 100
        const friction = mu * mass * G
        const delta = rng.randomIntBetween(
          4,
          Math.min(20, Math.floor(friction / 2)),
        )
        transfer = {
          kind,
          mass,
          mu,
          pull: Math.round(friction) + (rng.randomBoolean() ? delta : -delta),
        }
        break
      }
      case 'floor': {
        const mass = rng.randomIntBetween(15, 40)
        const lower = rng.randomIntBetween(15, 30, 5) / 100
        const higher = lower + rng.randomIntBetween(10, 25, 5) / 100
        const [muA, muB] = rng.shuffleArray([lower, higher])
        transfer = {
          kind,
          mass,
          muA,
          muB,
          limit: Math.round(((lower + higher) / 2) * mass * G),
        }
      }
    }
    return {
      situation: rng.randomItemFromArray(situations),
      target: rng.randomItemFromArray<Target>(['F_R', 'F_N', 'mu']),
      normal: rng.randomIntBetween(40, 350, 10),
      mu: rng.randomIntBetween(8, 50, 2) / 100,
      transfer,
    }
  },
  intro: () => (
    <p>
      Die Böden sind waagerecht. Verwende{' '}
      <InlineMath math="g=9{,}81\,\mathrm{N/kg}" /> und vernachlässige den
      Luftwiderstand.
    </p>
  ),
  tasks: [
    {
      task: ({ data }) => {
        const { situation, target, normal, mu } = data
        const known = { F_R: q(mu * normal, N), F_N: q(normal, N), mu: n(mu) }
        const givens = (['F_N', 'mu', 'F_R'] as const)
          .filter(key => key !== target)
          .map(key => `${symbols[key]}=${known[key]}`)
          .join(',\\quad ')
        return (
          <>
            <p>{situation}</p>
            {line(givens)}
            <p>
              Berechne {labels[target]} <InlineMath math={symbols[target]} />.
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
