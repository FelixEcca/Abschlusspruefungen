import { Exercise } from '@/data/types'
import { pp } from '@/helper/pretty-print'
import { InlineMath } from 'react-katex'

interface DATA {
  context: number
  m: number
  v1: number
  v2: number
  before: boolean
}
const contexts = [
  'Zwei gleich schwere Messwagen stoßen auf einer Luftkissenbahn zusammen.',
  'Zwei gleich schwere Pucks stoßen auf einem Luftkissentisch zusammen.',
  'Zwei gleich schwere Modellwagen stoßen mit idealen Federpuffern zusammen.',
  'Zwei gleich schwere Kugeln stoßen in einer geraden Führungsrinne zusammen.',
]
const V = '\\frac{\\mathrm m}{\\mathrm s}'
const P = '\\mathrm{kg}\\,\\frac{\\mathrm m}{\\mathrm s}'

export const exercise8029: Exercise<DATA> = {
  title: 'Elastischer Stoß bei gleichen Massen',
  useCalculator: true,
  duration: 5,
  originalData: { context: 0, m: 0.5, v1: 2, v2: 0, before: false },
  generator: rng => {
    const v1 = rng.randomIntBetween(2, 6) / 2
    const v2 = rng.randomItemFromArray([
      0,
      -rng.randomIntBetween(1, 4) / 2,
      v1 - 0.5,
    ])
    return {
      context: rng.randomIntBetween(0, 3),
      m: rng.randomIntBetween(2, 10) / 10,
      v1,
      v2,
      before: rng.randomBoolean(),
    }
  },
  constraint: ({ data: d }) =>
    [0, 1, 2, 3].includes(d.context) &&
    [d.m, d.v1, d.v2].every(Number.isFinite) &&
    d.m > 0 &&
    d.v1 > d.v2 &&
    typeof d.before === 'boolean',
  intro: ({ data: d }) => (
    <>
      <p>
        {contexts[d.context]} Der Stoß ist zentral, geradlinig und ideal
        elastisch. Äußere Kraftstöße sind vernachlässigbar. Nach rechts ist
        positiv. <InlineMath math="v_1,v_2" /> bezeichnen die Geschwindigkeiten
        vor dem Stoß, <InlineMath math="u_1,u_2" /> diejenigen nach dem Stoß.
      </p>
      <p>
        <InlineMath math={`m_1=m_2=${pp(d.m)}\\,\\mathrm{kg}`} />
      </p>
      <p>{d.before ? 'Nach dem Stoß gilt:' : 'Vor dem Stoß gilt:'}</p>
      <p>
        <InlineMath
          math={`${d.before ? 'u_1' : 'v_1'}=${pp(d.before ? d.v2 : d.v1)}\\,${V}`}
        />
      </p>
      <p>
        <InlineMath
          math={`${d.before ? 'u_2' : 'v_2'}=${pp(d.before ? d.v1 : d.v2)}\\,${V}`}
        />
      </p>
    </>
  ),
  tasks: [
    {
      task: ({ data }) => (
        <p>
          Bestimme die beiden Geschwindigkeiten {data.before ? 'vor' : 'nach'}{' '}
          dem Stoß. Gib auch die Bewegungsrichtungen an.
        </p>
      ),
      solution: ({ data: d }) => {
        const a = d.before ? d.v1 : d.v2,
          b = d.before ? d.v2 : d.v1
        return (
          <>
            <p>
              Bei gleichen Massen vereinfachen sich die kompakten Stoßformeln.
              Beim zentralen ideal elastischen Stoß werden dann die
              Geschwindigkeiten vertauscht:
            </p>
            <p>
              <InlineMath math={'u_1=v_2,\\qquad u_2=v_1'} />
            </p>
            <p>
              <strong>
                <InlineMath
                  math={`\\boxed{${d.before ? 'v_1' : 'u_1'}=${pp(a)}\\,${V}}`}
                />
              </strong>
            </p>
            <p>
              <strong>
                <InlineMath
                  math={`\\boxed{${d.before ? 'v_2' : 'u_2'}=${pp(b)}\\,${V}}`}
                />
              </strong>
            </p>
            <p>
              Körper 1{' '}
              {a === 0
                ? 'ruht'
                : a > 0
                  ? 'bewegt sich nach rechts'
                  : 'bewegt sich nach links'}
              . Körper 2{' '}
              {b === 0
                ? 'ruht'
                : b > 0
                  ? 'bewegt sich nach rechts'
                  : 'bewegt sich nach links'}
              .
            </p>
          </>
        )
      },
    },
    {
      task: () => (
        <p>
          Überprüfe mit den Geschwindigkeiten aus dem ersten Teil, ob der
          Gesamtimpuls erhalten bleibt.
        </p>
      ),
      solution: ({ data: d }) => (
        <>
          <p>
            <InlineMath math={'p_{\\mathrm{ges,vor}}=m(v_1+v_2)'} />
          </p>
          <p>
            <InlineMath
              math={`p_{\\mathrm{ges,vor}}=${pp(d.m)}\\,\\mathrm{kg}\\cdot(${pp(d.v1)}+${pp(d.v2, 'embrace_neg')})\\,${V}`}
            />
          </p>
          <p>
            <InlineMath
              math={`p_{\\mathrm{ges,nach}}=${pp(d.m)}\\,\\mathrm{kg}\\cdot(${pp(d.v2)}+${pp(d.v1, 'embrace_neg')})\\,${V}`}
            />
          </p>
          <p>
            <strong>
              <InlineMath
                math={`\\boxed{p_{\\mathrm{ges,vor}}=p_{\\mathrm{ges,nach}}=${pp(d.m * (d.v1 + d.v2))}\\,${P}}`}
              />
            </strong>
          </p>
          <p>
            Die Gesamtimpulse sind gleich. Ein Gesamtimpuls von null würde nicht
            bedeuten, dass beide Wagen ruhen.
          </p>
        </>
      ),
    },
  ],
}
