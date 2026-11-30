import { Exercise } from '@/data/types'
import { pp } from '@/helper/pretty-print'
import { InlineMath } from 'react-katex'

type Target = 'w1' | 'w2' | 'm1' | 'm2'
interface DATA {
  context: number
  m1: number
  m2: number
  w2: number
  target: Target
}
const contexts = [
  [
    'Eine Person auf einem Rollbrett hält einen schweren Ball. Nach dem Wurf rollt die Person mit dem Brett entgegen der Wurfrichtung.',
    'Person mit Rollbrett, ohne Ball',
    'Ball',
  ],
  [
    'Zwischen zwei Wagen wird eine gespannte Feder gelöst. Die Wagen rollen auseinander.',
    'Wagen 1',
    'Wagen 2',
  ],
  [
    'Aus einem Boot wird ein Paket waagerecht geworfen. Das Boot bewegt sich in die Gegenrichtung.',
    'Boot mit Person, ohne Paket',
    'Paket',
  ],
  [
    'Eine Raumkapsel stößt ein kleines Modul mithilfe einer Feder aus. Die verbleibende Kapsel bewegt sich entgegengesetzt.',
    'verbleibende Kapsel, ohne Modul',
    'Modul',
  ],
]
const symbols = { m1: 'm_1', m2: 'm_2', w1: 'u_1', w2: 'u_2' }
const M = '\\mathrm{kg}',
  V = '\\frac{\\mathrm m}{\\mathrm s}',
  P = '\\mathrm{kg}\\,\\frac{\\mathrm m}{\\mathrm s}'
function state(d: DATA) {
  return { ...d, w1: (-d.m2 * d.w2) / d.m1 }
}
function valid(d: DATA) {
  return (
    [0, 1, 2, 3].includes(d.context) &&
    Object.keys(symbols).includes(d.target) &&
    [d.m1, d.m2, d.w2].every(Number.isFinite) &&
    d.m1 > 0 &&
    d.m2 > 0 &&
    d.w2 > 0 &&
    Number.isFinite(state(d).w1) &&
    Math.abs(d.m1 * state(d).w1 + d.m2 * d.w2) < 1e-8
  )
}

export const exercise8032: Exercise<DATA> = {
  title: 'Rückstoß berechnen',
  useCalculator: true,
  duration: 6,
  originalData: { context: 0, m1: 75, m2: 3, w2: 5, target: 'w1' },
  generator: rng => {
    const context = rng.randomIntBetween(0, 3)
    const m1 =
      context === 0
        ? rng.randomItemFromArray([60, 72, 84, 96])
        : context === 1
          ? rng.randomIntBetween(1, 4) / 5
          : context === 2
            ? rng.randomItemFromArray([120, 180, 240])
            : rng.randomItemFromArray([200, 300, 400])
    const m2 =
      context === 0
        ? rng.randomItemFromArray([2, 3, 4, 6])
        : context === 1
          ? m1 * rng.randomItemFromArray([0.5, 2])
          : context === 2
            ? rng.randomItemFromArray([10, 15, 20])
            : rng.randomItemFromArray([10, 20, 25, 50])
    const recoil =
      context === 1
        ? rng.randomItemFromArray([0.25, 0.5])
        : rng.randomItemFromArray([0.1, 0.2])
    return {
      context,
      m1,
      m2,
      w2: (m1 * recoil) / m2,
      target: rng.randomItemFromArray<Target>(['w1', 'w2', 'm1', 'm2']),
    }
  },
  constraint: ({ data }) => valid(data),
  task: ({ data: d }) => {
    const s = state(d),
      keys: Target[] = ['m1', 'm2', 'w1', 'w2']
    return (
      <>
        <p>{contexts[d.context][0]}</p>
        <p>
          Vorher ist das gesamte System in Ruhe. Äußere Kraftstöße werden
          vernachlässigt. Alle Geschwindigkeiten beziehen sich auf denselben
          ruhenden Beobachter. Die Bewegungsrichtung von Körper 2 ist positiv.
          Die Geschwindigkeiten nach dem Vorgang heißen{' '}
          <InlineMath math="u_1" /> und <InlineMath math="u_2" />.
        </p>
        <p>
          Körper 1: {contexts[d.context][1]}. Körper 2: {contexts[d.context][2]}
          . Die Massen beziehen sich auf die getrennten Körper nach dem Vorgang.
        </p>
        <ul className="ml-5 list-disc">
          {keys
            .filter(k => k !== d.target)
            .map(k => (
              <li key={k}>
                <InlineMath
                  math={`${symbols[k]}=${pp(s[k])}\\,${k.startsWith('m') ? M : V}`}
                />
              </li>
            ))}
        </ul>
        <p>
          Berechne <InlineMath math={symbols[d.target]} />.
          {!d.target.startsWith('m') && ' Deute das Vorzeichen.'}
        </p>
      </>
    )
  },
  solution: ({ data: d }) => {
    const s = state(d),
      t = d.target,
      isMass = t.startsWith('m')
    const formula =
      t === 'w1'
        ? 'u_1=-\\frac{m_2u_2}{m_1}'
        : t === 'w2'
          ? 'u_2=-\\frac{m_1u_1}{m_2}'
          : t === 'm1'
            ? 'm_1=-\\frac{m_2u_2}{u_1}'
            : 'm_2=-\\frac{m_1u_1}{u_2}'
    const numerator = t === 'w1' || t === 'm1' ? -d.m2 * d.w2 : -d.m1 * s.w1
    const denominator =
      t === 'w1' ? d.m1 : t === 'w2' ? d.m2 : t === 'm1' ? s.w1 : d.w2
    return (
      <>
        <p>Vorher ruhen beide Körper, also ist der Gesamtimpuls null:</p>
        <p>
          <InlineMath math={`p_{\\mathrm{ges,vor}}=0\\,${P}`} />
        </p>
        <p>Die Impulserhaltung liefert:</p>
        <p>
          <InlineMath math={'0=m_1u_1+m_2u_2'} />
        </p>
        <p>
          Nach <InlineMath math={symbols[t]} /> umstellen:
        </p>
        <p>
          <InlineMath math={formula} />
        </p>
        <p>
          <InlineMath
            math={`${symbols[t]}=\\frac{${pp(numerator)}\\,${P}}{${pp(denominator)}\\,${isMass ? V : M}}`}
          />
        </p>
        <p>
          <strong>
            <InlineMath
              math={`\\boxed{${symbols[t]}=${pp(s[t])}\\,${isMass ? M : V}}`}
            />
          </strong>
        </p>
        <p>
          {isMass
            ? 'Die berechnete Masse ist positiv.'
            : s[t] < 0
              ? 'Das negative Vorzeichen zeigt den Rückstoß entgegen der positiven Richtung von Körper 2.'
              : 'Körper 2 bewegt sich in positiver Richtung; Körper 1 bewegt sich entgegengesetzt.'}
        </p>
        <p>
          Die beiden Impulse sind gleich groß und entgegengesetzt.
          Unterschiedliche Massen führen deshalb zu unterschiedlichen
          Geschwindigkeitsbeträgen.
        </p>
      </>
    )
  },
}
