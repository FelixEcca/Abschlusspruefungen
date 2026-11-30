import { Exercise } from '@/data/types'
import { pp } from '@/helper/pretty-print'
import { InlineMath } from 'react-katex'

type Target = 'w1' | 'w2' | 'm1' | 'm2' | 'v1' | 'v2'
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
  w1: 'u_1',
  w2: 'u_2',
}
const V = '\\frac{\\mathrm m}{\\mathrm s}'
const M = '\\mathrm{kg}'
const P = '\\mathrm{kg}\\,\\frac{\\mathrm m}{\\mathrm s}'
function state(d: DATA) {
  const sum = d.m1 + d.m2
  const twiceCenterVelocity = (2 * (d.m1 * d.v1 + d.m2 * d.v2)) / sum
  const w1 = twiceCenterVelocity - d.v1
  const w2 = twiceCenterVelocity - d.v2
  return { ...d, w1, w2 }
}
function valid(d: DATA) {
  if (
    ![0, 1, 2, 3].includes(d.context) ||
    !Object.keys(symbols).includes(d.target) ||
    ![d.m1, d.m2, d.v1, d.v2].every(Number.isFinite) ||
    d.m1 <= 0 ||
    d.m2 <= 0 ||
    Math.abs(d.m1 - d.m2) < 1e-7 ||
    d.v1 <= d.v2
  )
    return false
  const s = state(d)
  const before = d.m1 * d.v1 + d.m2 * d.v2,
    after = d.m1 * s.w1 + d.m2 * s.w2
  const energy = d.m1 * d.v1 * d.v1 + d.m2 * d.v2 * d.v2
  return (
    [s.w1, s.w2].every(Number.isFinite) &&
    Math.abs(before - after) < 1e-8 &&
    Math.abs(energy - d.m1 * s.w1 * s.w1 - d.m2 * s.w2 * s.w2) < 1e-8 &&
    Math.abs(d.v1 - s.w1) > 1e-7 &&
    Math.abs(s.w2 - d.v2) > 1e-7
  )
}

export const exercise8030: Exercise<DATA> = {
  title: 'Elastischen Stoß berechnen',
  useCalculator: true,
  duration: 7,
  originalData: { context: 0, m1: 0.4, m2: 0.6, v1: 1, v2: 0, target: 'w1' },
  generator: rng => {
    const [a, b] = rng.shuffleArray([1, 2, 3, 4, 5])
    const v2 = rng.randomIntBetween(-2, 2) / 5,
      step = rng.randomItemFromArray([0.1, 0.2])
    return {
      context: rng.randomIntBetween(0, 3),
      m1: a / 5,
      m2: b / 5,
      v1: v2 + (a + b) * step,
      v2,
      target: rng.randomItemFromArray<Target>([
        'w1',
        'w2',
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
    const keys: Target[] =
      d.target === 'w1' || d.target === 'w2'
        ? ['m1', 'm2', 'v1', 'v2']
        : ['m1', 'm2', 'v1', 'v2', 'w1', 'w2']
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
          Berechne <InlineMath math={symbols[d.target]} />.
          {d.target.startsWith('m')
            ? ''
            : ' Gib auch die Bewegungsrichtung an.'}
        </p>
      </>
    )
  },
  solution: ({ data: d }) => {
    const s = state(d),
      target = d.target,
      speed = target === 'w1' || target === 'w2'
    const formula =
      target === 'w1'
        ? 'u_1=2\\cdot\\frac{m_1v_1+m_2v_2}{m_1+m_2}-v_1'
        : target === 'w2'
          ? 'u_2=2\\cdot\\frac{m_1v_1+m_2v_2}{m_1+m_2}-v_2'
          : target === 'm1'
            ? 'm_1=\\frac{m_2(u_2-v_2)}{v_1-u_1}'
            : target === 'm2'
              ? 'm_2=\\frac{m_1(v_1-u_1)}{u_2-v_2}'
              : target === 'v1'
                ? 'v_1=\\frac{m_1u_1+m_2u_2-m_2v_2}{m_1}'
                : 'v_2=\\frac{m_1u_1+m_2u_2-m_1v_1}{m_2}'
    let numerator: number, denominator: number
    if (target === 'w1') {
      numerator = (d.m1 - d.m2) * d.v1 + 2 * d.m2 * d.v2
      denominator = d.m1 + d.m2
    } else if (target === 'w2') {
      numerator = 2 * d.m1 * d.v1 + (d.m2 - d.m1) * d.v2
      denominator = d.m1 + d.m2
    } else if (target === 'm1') {
      numerator = d.m2 * (s.w2 - d.v2)
      denominator = d.v1 - s.w1
    } else if (target === 'm2') {
      numerator = d.m1 * (d.v1 - s.w1)
      denominator = s.w2 - d.v2
    } else if (target === 'v1') {
      numerator = d.m1 * s.w1 + d.m2 * s.w2 - d.m2 * d.v2
      denominator = d.m1
    } else {
      numerator = d.m1 * s.w1 + d.m2 * s.w2 - d.m1 * d.v1
      denominator = d.m2
    }
    const isMass = target.startsWith('m')
    return (
      <>
        <p>Für das abgeschlossene System gilt die Impulserhaltung:</p>
        <p>
          <InlineMath math={'m_1v_1+m_2v_2=m_1u_1+m_2u_2'} />
        </p>
        {speed ? (
          <p>
            Für die gesuchte Endgeschwindigkeit verwenden wir die kompakte
            Formel für den vollständig elastischen Stoß:
          </p>
        ) : (
          <p>
            Da die beiden Endgeschwindigkeiten gegeben sind, genügt es, die
            Impulsgleichung nach der gesuchten Größe umzustellen:
          </p>
        )}
        <p>
          <InlineMath math={formula} />
        </p>
        {speed ? (
          <>
            <p>Zunächst Gesamtimpuls und Gesamtmasse berechnen:</p>
            <p>
              <InlineMath math={'p_{\\mathrm{ges}}=m_1v_1+m_2v_2'} />
            </p>
            <p>
              <InlineMath
                math={`p_{\\mathrm{ges}}=${pp(d.m1 * d.v1 + d.m2 * d.v2)}\\,${P}`}
              />
            </p>
            <p>
              <InlineMath
                math={`m_{\\mathrm{ges}}=m_1+m_2=${pp(d.m1 + d.m2)}\\,${M}`}
              />
            </p>
            <p>In die Stoßformel einsetzen:</p>
            <p>
              <InlineMath
                math={`${symbols[target]}=2\\cdot\\frac{${pp(d.m1 * d.v1 + d.m2 * d.v2)}\\,${P}}{${pp(d.m1 + d.m2)}\\,${M}}-\\left(${pp(target === 'w1' ? d.v1 : d.v2)}\\,${V}\\right)`}
              />
            </p>
          </>
        ) : (
          <>
            <p>
              Die gegebenen Werte in SI-Einheiten in Zähler und Nenner
              einsetzen:
            </p>
            <p>
              <InlineMath math={`N=${pp(numerator)}\\,${P}`} />
            </p>
            <p>
              <InlineMath math={`D=${pp(denominator)}\\,${isMass ? V : M}`} />
            </p>
            <p>
              <InlineMath
                math={`${symbols[target]}=\\frac{N}{D}=\\frac{${pp(numerator)}\\,${P}}{${pp(denominator)}\\,${isMass ? V : M}}`}
              />
            </p>
          </>
        )}
        <p>
          <strong>
            <InlineMath
              math={`\\boxed{${symbols[target]}=${pp(s[target])}\\,${isMass ? M : V}}`}
            />
          </strong>
        </p>
        {!isMass && (
          <p>
            {Math.abs(s[target]) < 1e-9
              ? 'Der Körper ruht.'
              : `Der Körper bewegt sich nach ${s[target] > 0 ? 'rechts' : 'links'}.`}
          </p>
        )}
      </>
    )
  },
}
