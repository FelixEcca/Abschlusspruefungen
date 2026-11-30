import { Exercise } from '@/data/types'
import { pp } from '@/helper/pretty-print'
import { InlineMath } from 'react-katex'

interface DATA {
  m: number
  v: number
  p: number
  target: 'p' | 'm' | 'v'
  context: number
  grams: boolean
  speedUnit: 'ms' | 'kmh' | 'cms'
}
const contexts = [
  'Ein Transportwagen bewegt sich geradlinig.',
  'Ein beladenes Lastenrad fährt auf einer geraden Strecke.',
  'Ein Ball bewegt sich nach einem Wurf waagerecht.',
  'Ein Modellfahrzeug bewegt sich auf einer geraden Fahrbahn.',
]
const M = '\\mathrm{kg}'
const V = '\\frac{\\mathrm m}{\\mathrm s}'
const P = '\\mathrm{kg}\\,\\frac{\\mathrm m}{\\mathrm s}'
function speed(d: DATA) {
  return {
    value:
      d.v * (d.speedUnit === 'kmh' ? 3.6 : d.speedUnit === 'cms' ? 100 : 1),
    unit:
      d.speedUnit === 'kmh'
        ? '\\frac{\\mathrm{km}}{\\mathrm h}'
        : d.speedUnit === 'cms'
          ? '\\frac{\\mathrm{cm}}{\\mathrm s}'
          : V,
  }
}
function valid(d: DATA) {
  return (
    [d.m, d.v, d.p].every(Number.isFinite) &&
    d.m > 0 &&
    d.v !== 0 &&
    Math.abs(d.p - d.m * d.v) < 1e-8 * (1 + Math.abs(d.p)) &&
    ['p', 'm', 'v'].includes(d.target) &&
    [0, 1, 2, 3].includes(d.context) &&
    ['ms', 'kmh', 'cms'].includes(d.speedUnit) &&
    typeof d.grams === 'boolean'
  )
}

export const exercise6001: Exercise<DATA> = {
  title: 'Impuls',
  source: 'Impuls',
  useCalculator: true,
  duration: 4,
  originalData: {
    m: 4,
    v: 3,
    p: 12,
    target: 'p',
    context: 0,
    grams: false,
    speedUnit: 'ms',
  },
  generator: rng => {
    const context = rng.randomIntBetween(0, 3)
    const m = [
      rng.randomIntBetween(2, 20),
      rng.randomIntBetween(100, 180),
      rng.randomIntBetween(2, 8) / 10,
      rng.randomIntBetween(5, 15) / 10,
    ][context]
    const v =
      [
        rng.randomIntBetween(1, 6) / 2,
        rng.randomIntBetween(18, 36) / 3.6,
        rng.randomIntBetween(4, 20),
        rng.randomIntBetween(2, 15) / 10,
      ][context] * rng.randomItemFromArray([-1, 1])
    return {
      m,
      v,
      p: m * v,
      context,
      target: rng.randomItemFromArray(['p', 'm', 'v']),
      grams: context >= 2,
      speedUnit: context === 1 ? 'kmh' : context === 3 ? 'cms' : 'ms',
    }
  },
  constraint: ({ data }) => valid(data),
  task: ({ data: d }) => (
    <>
      <p>{contexts[d.context]} Nach rechts ist die positive Richtung.</p>
      <p>Gegeben sind:</p>
      <ul className="ml-5 list-disc">
        {d.target !== 'm' && (
          <li>
            <InlineMath
              math={`m=${pp(d.m * (d.grams ? 1000 : 1))}\\,${d.grams ? '\\mathrm g' : M}`}
            />
          </li>
        )}
        {d.target !== 'v' && (
          <li>
            <InlineMath math={`v=${pp(speed(d).value)}\\,${speed(d).unit}`} />
          </li>
        )}
        {d.target !== 'p' && (
          <li>
            <InlineMath math={`p=${pp(d.p)}\\,${P}`} />
          </li>
        )}
      </ul>
      <p>
        Berechne{' '}
        {d.target === 'p'
          ? 'den Impuls in kg·m/s'
          : d.target === 'm'
            ? 'die Masse in kg'
            : 'die Geschwindigkeit in m/s'}
        .
      </p>
    </>
  ),
  solution: ({ data: d }) => {
    const quantity = d.target,
      answer = d[quantity]
    const unit = quantity === 'p' ? P : quantity === 'm' ? M : V
    return (
      <>
        <p>
          Grundgleichung: <InlineMath math={'p=m\\cdot v'} />.
        </p>
        {d.grams && quantity !== 'm' && (
          <p>
            <InlineMath
              math={`m=${pp(d.m * 1000)}\\,\\mathrm g=${pp(d.m)}\\,${M}`}
            />
          </p>
        )}
        {d.speedUnit !== 'ms' && quantity !== 'v' && (
          <p>
            <InlineMath
              math={`v=${pp(speed(d).value)}\\,${speed(d).unit}=${pp(d.v)}\\,${V}`}
            />
          </p>
        )}
        <p>
          {quantity === 'p'
            ? 'Die Werte in SI-Einheiten einsetzen:'
            : 'Nach der gesuchten Größe umstellen:'}
        </p>
        <p>
          <InlineMath
            math={
              quantity === 'p'
                ? `p=${pp(d.m)}\\,${M}\\cdot(${pp(d.v)}\\,${V})`
                : quantity === 'm'
                  ? `m=\\frac{p}{v}=\\frac{${pp(d.p)}\\,${P}}{${pp(d.v)}\\,${V}}`
                  : `v=\\frac{p}{m}=\\frac{${pp(d.p)}\\,${P}}{${pp(d.m)}\\,${M}}`
            }
          />
        </p>
        <p>
          <strong>
            <InlineMath math={`\\boxed{${quantity}=${pp(answer)}\\,${unit}}`} />
          </strong>
        </p>
        {quantity !== 'm' && (
          <p>
            Das {answer < 0 ? 'negative' : 'positive'} Vorzeichen bedeutet: Der{' '}
            {quantity === 'p' ? 'Impuls' : 'Geschwindigkeitsvektor'} zeigt nach{' '}
            {answer < 0 ? 'links' : 'rechts'}.
          </p>
        )}
      </>
    )
  },
}
