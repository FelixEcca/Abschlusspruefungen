import { Exercise } from '@/data/types'
import { pp } from '@/helper/pretty-print'
import { InlineMath } from 'react-katex'

type Target = 'u1' | 'u2' | 'm1' | 'm2' | 'v1' | 'v2'
interface DATA {
  context: number
  m1: number
  m2: number
  v1: number
  v2: number
  target: Target
}
const contexts = [
  'Zwei Messwagen stoßen auf einer Luftkissenbahn zusammen.',
  'Zwei Pucks stoßen auf einem Luftkissentisch zusammen.',
  'Zwei Modellfahrzeuge stoßen mit idealen Federpuffern zusammen.',
  'Zwei Kugeln stoßen in einer geraden Führungsrinne zusammen.',
]
const symbols = {
  m1: 'm_1',
  m2: 'm_2',
  v1: 'v_1',
  v2: 'v_2',
  u1: 'u_1',
  u2: 'u_2',
}
const M = '\\mathrm{kg}'
const V = '\\frac{\\mathrm m}{\\mathrm s}'
const P = '\\mathrm{kg}\\,\\frac{\\mathrm m}{\\mathrm s}'

function state(d: DATA) {
  const sum = d.m1 + d.m2
  return {
    ...d,
    u1: ((d.m1 - d.m2) * d.v1 + 2 * d.m2 * d.v2) / sum,
    u2: (2 * d.m1 * d.v1 + (d.m2 - d.m1) * d.v2) / sum,
  }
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
  const s = state(d)
  return (
    [s.u1, s.u2].every(Number.isFinite) &&
    Math.abs(d.v1 - s.u1) > 1e-7 &&
    Math.abs(s.u2 - d.v2) > 1e-7 &&
    Math.abs(d.m1 * d.v1 + d.m2 * d.v2 - d.m1 * s.u1 - d.m2 * s.u2) < 1e-8 &&
    Math.abs(
      d.m1 * d.v1 ** 2 + d.m2 * d.v2 ** 2 - d.m1 * s.u1 ** 2 - d.m2 * s.u2 ** 2,
    ) < 1e-8
  )
}

export const exercise6070: Exercise<DATA> = {
  title: 'Elastischer Stoß mit Impulserhaltung',
  useCalculator: true,
  duration: 6,
  originalData: { context: 0, m1: 0.4, m2: 0.6, v1: 1, v2: 0, target: 'u1' },
  generator: rng => {
    const [a, b] = rng.shuffleArray([1, 2, 3, 4, 5])
    const v2 = rng.randomIntBetween(-2, 2) / 5
    const step = rng.randomItemFromArray([0.1, 0.2])
    return {
      context: rng.randomIntBetween(0, 3),
      m1: a / 5,
      m2: b / 5,
      v1: v2 + (a + b) * step,
      v2,
      target: rng.randomItemFromArray<Target>([
        'u1',
        'u2',
        'm1',
        'm2',
        'v1',
        'v2',
      ]),
    }
  },
  constraint: ({ data }) => valid(data),
  task: ({ data: d }) => {
    const s = state(d)
    const keys: Target[] = ['m1', 'm2', 'v1', 'v2', 'u1', 'u2']
    return (
      <>
        <p>
          {contexts[d.context]} Der Stoß ist zentral, geradlinig und ideal
          elastisch. Äußere Kraftstöße werden vernachlässigt. Nach rechts ist
          positiv. <InlineMath math="v_1,v_2" /> bezeichnen die
          Geschwindigkeiten vor dem Stoß, <InlineMath math="u_1,u_2" />{' '}
          diejenigen nach dem Stoß.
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
          Berechne <InlineMath math={symbols[d.target]} /> mithilfe der
          Impulserhaltung.
          {!d.target.startsWith('m') && ' Gib auch die Bewegungsrichtung an.'}
        </p>
      </>
    )
  },
  solution: ({ data: d }) => {
    const s = state(d),
      t = d.target
    const formula =
      t === 'u1'
        ? 'u_1=\\frac{m_1v_1+m_2v_2-m_2u_2}{m_1}'
        : t === 'u2'
          ? 'u_2=\\frac{m_1v_1+m_2v_2-m_1u_1}{m_2}'
          : t === 'm1'
            ? 'm_1=\\frac{m_2(u_2-v_2)}{v_1-u_1}'
            : t === 'm2'
              ? 'm_2=\\frac{m_1(v_1-u_1)}{u_2-v_2}'
              : t === 'v1'
                ? 'v_1=\\frac{m_1u_1+m_2u_2-m_2v_2}{m_1}'
                : 'v_2=\\frac{m_1u_1+m_2u_2-m_1v_1}{m_2}'
    const rearranged =
      t === 'u1'
        ? 'm_1u_1=m_1v_1+m_2v_2-m_2u_2'
        : t === 'u2'
          ? 'm_2u_2=m_1v_1+m_2v_2-m_1u_1'
          : t === 'm1'
            ? 'm_1(v_1-u_1)=m_2(u_2-v_2)'
            : t === 'm2'
              ? 'm_2(u_2-v_2)=m_1(v_1-u_1)'
              : t === 'v1'
                ? 'm_1v_1=m_1u_1+m_2u_2-m_2v_2'
                : 'm_2v_2=m_1u_1+m_2u_2-m_1v_1'
    const numerator =
      t === 'u1'
        ? d.m1 * d.v1 + d.m2 * d.v2 - d.m2 * s.u2
        : t === 'u2'
          ? d.m1 * d.v1 + d.m2 * d.v2 - d.m1 * s.u1
          : t === 'm1'
            ? d.m2 * (s.u2 - d.v2)
            : t === 'm2'
              ? d.m1 * (d.v1 - s.u1)
              : t === 'v1'
                ? d.m1 * s.u1 + d.m2 * s.u2 - d.m2 * d.v2
                : d.m1 * s.u1 + d.m2 * s.u2 - d.m1 * d.v1
    const denominator =
      t === 'm1'
        ? d.v1 - s.u1
        : t === 'm2'
          ? s.u2 - d.v2
          : t === 'u1' || t === 'v1'
            ? d.m1
            : d.m2
    const isMass = t.startsWith('m')
    return (
      <>
        <p>Der Gesamtimpuls vor und nach dem Stoß ist gleich:</p>
        <p>
          <InlineMath math={'m_1v_1+m_2v_2=m_1u_1+m_2u_2'} />
        </p>
        <p>Die Terme mit der gesuchten Größe zusammenfassen:</p>
        <p>
          <InlineMath math={rearranged} />
        </p>
        <p>Durch den zugehörigen Faktor teilen:</p>
        <p>
          <InlineMath math={formula} />
        </p>
        <p>Die gegebenen Werte in SI-Einheiten einsetzen und ausrechnen:</p>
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
              ? 'Der Körper ruht.'
              : `Der Körper bewegt sich nach ${s[t] > 0 ? 'rechts' : 'links'}.`}
          </p>
        )}
      </>
    )
  },
}
