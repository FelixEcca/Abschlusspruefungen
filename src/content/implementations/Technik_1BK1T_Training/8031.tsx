import { Exercise } from '@/data/types'
import { pp } from '@/helper/pretty-print'
import { InlineMath } from 'react-katex'

type Target = 'u' | 'm1' | 'm2' | 'v1' | 'v2'
interface DATA {
  context: number
  m1: number
  m2: number
  v1: number
  v2: number
  target: Target
}
const contexts = [
  'Zwei Messwagen mit Klettkupplungen stoßen zusammen und bleiben verbunden.',
  'Zwei Knetkörper bewegen sich auf einer waagerechten Unterlage und bleiben beim Zusammenstoß aneinander haften.',
  'Zwei Güterwagen stoßen beim Rangieren zusammen. Ihre Kupplungen rasten ein.',
  'Zwei Transportwagen stoßen zusammen und werden durch einen Fangmechanismus fest miteinander verbunden.',
]
const symbols = { m1: 'm_1', m2: 'm_2', v1: 'v_1', v2: 'v_2', u: 'u' }
const M = '\\mathrm{kg}',
  V = '\\frac{\\mathrm m}{\\mathrm s}'
function state(d: DATA) {
  return { ...d, u: (d.m1 * d.v1 + d.m2 * d.v2) / (d.m1 + d.m2) }
}
function valid(d: DATA) {
  if (
    ![0, 1, 2, 3].includes(d.context) ||
    !Object.keys(symbols).includes(d.target) ||
    ![d.m1, d.m2, d.v1, d.v2].every(Number.isFinite) ||
    d.m1 <= 0 ||
    d.m2 <= 0 ||
    d.v1 <= d.v2
  )
    return false
  const { u } = state(d)
  return (
    Number.isFinite(u) &&
    Math.abs(d.v1 - u) > 1e-8 &&
    Math.abs(u - d.v2) > 1e-8 &&
    Math.abs(d.m1 * d.v1 + d.m2 * d.v2 - (d.m1 + d.m2) * u) < 1e-7 &&
    (d.m1 + d.m2) * u * u <= d.m1 * d.v1 * d.v1 + d.m2 * d.v2 * d.v2 + 1e-7
  )
}

export const exercise8031: Exercise<DATA> = {
  title: 'Vollständig unelastischen Stoß berechnen',
  useCalculator: true,
  duration: 6,
  originalData: { context: 0, m1: 2, m2: 3, v1: 4, v2: 0, target: 'u' },
  generator: rng => {
    const context = rng.randomIntBetween(0, 3),
      scale = [0.2, 0.1, 1000, 20][context]
    const a = rng.randomIntBetween(1, 5),
      b = rng.randomIntBetween(1, 5)
    const v2 = rng.randomIntBetween(-2, 2) / 5
    return {
      context,
      m1: a * scale,
      m2: b * scale,
      v1: v2 + (a + b) / 5,
      v2,
      target: rng.randomItemFromArray<Target>(['u', 'm1', 'm2', 'v1', 'v2']),
    }
  },
  constraint: ({ data }) => valid(data),
  task: ({ data: d }) => {
    const s = state(d),
      keys: Target[] = ['m1', 'm2', 'v1', 'v2', 'u']
    return (
      <>
        <p>
          {contexts[d.context]} Der Stoß ist geradlinig und vollständig
          unelastisch. Äußere Kraftstöße werden vernachlässigt. Nach rechts ist
          positiv.
        </p>
        <p>
          <InlineMath math="u" /> bezeichnet die gemeinsame Geschwindigkeit nach
          dem Stoß,
          <InlineMath math="v_1" /> und <InlineMath math="v_2" /> die
          Geschwindigkeiten davor.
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
          {!d.target.startsWith('m') && ' Gib auch die Bewegungsrichtung an.'}
        </p>
      </>
    )
  },
  solution: ({ data: d }) => {
    const s = state(d),
      t = d.target
    const formula =
      t === 'u'
        ? 'u=\\frac{m_1v_1+m_2v_2}{m_1+m_2}'
        : t === 'm1'
          ? 'm_1=\\frac{m_2(u-v_2)}{v_1-u}'
          : t === 'm2'
            ? 'm_2=\\frac{m_1(v_1-u)}{u-v_2}'
            : t === 'v1'
              ? 'v_1=\\frac{(m_1+m_2)u-m_2v_2}{m_1}'
              : 'v_2=\\frac{(m_1+m_2)u-m_1v_1}{m_2}'
    const numerator =
      t === 'u'
        ? d.m1 * d.v1 + d.m2 * d.v2
        : t === 'm1'
          ? d.m2 * (s.u - d.v2)
          : t === 'm2'
            ? d.m1 * (d.v1 - s.u)
            : t === 'v1'
              ? (d.m1 + d.m2) * s.u - d.m2 * d.v2
              : (d.m1 + d.m2) * s.u - d.m1 * d.v1
    const denominator =
      t === 'u'
        ? d.m1 + d.m2
        : t === 'm1'
          ? d.v1 - s.u
          : t === 'm2'
            ? s.u - d.v2
            : t === 'v1'
              ? d.m1
              : d.m2
    const isMass = t.startsWith('m'),
      P = '\\mathrm{kg}\\,\\frac{\\mathrm m}{\\mathrm s}'
    return (
      <>
        <p>Nach dem Stoß bewegen sich beide Körper gemeinsam. Daher gilt:</p>
        <p>
          <InlineMath math="m_1v_1+m_2v_2=(m_1+m_2)u" />
        </p>
        <p>
          Nach <InlineMath math={symbols[t]} /> umstellen:
        </p>
        <p>
          <InlineMath math={formula} />
        </p>
        <p>
          Die Werte in SI-Einheiten einsetzen und Zähler sowie Nenner berechnen:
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
        {!isMass && (
          <p>
            {Math.abs(s[t]) < 1e-9
              ? 'Die gesuchte Geschwindigkeit ist null.'
              : `Das Vorzeichen zeigt eine Bewegung nach ${s[t] > 0 ? 'rechts' : 'links'} an.`}
          </p>
        )}
        <p>
          Die Impulserhaltung gilt auch hier. Die gesamte Bewegungsenergie
          bleibt dagegen nicht erhalten.
        </p>
      </>
    )
  },
}
