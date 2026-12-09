import { Exercise } from '@/data/types'
import { pp } from '@/helper/pretty-print'
import { InlineMath } from 'react-katex'

interface DATA {
  context: number
  mass: number
  grams: boolean
  transfer: 'mass' | 'gravity' | 'planet'
  otherMass: number
  planet: number
}

const objects = [
  'Ein Werkzeugkoffer',
  'Ein Messgerät',
  'Ein Ersatzteil',
  'Eine Transportkiste',
]
const planets = [
  { place: 'auf dem Mond', g: 1.62 },
  { place: 'auf dem Mars', g: 3.71 },
  { place: 'auf der Venus', g: 8.87 },
  { place: 'am oberen Wolkenrand des Jupiter', g: 24.79 },
]
const EARTH = 9.81
const M = '\\mathrm{kg}',
  N = '\\mathrm N',
  G = '\\frac{\\mathrm N}{\\mathrm{kg}}'

function Line({ math }: { math: string }) {
  return (
    <p className="max-w-full overflow-x-auto">
      <InlineMath math={math} />
    </p>
  )
}

export const exercise8034: Exercise<DATA> = {
  title: 'Gewichtskraft berechnen',
  useCalculator: true,
  duration: 6,
  originalData: {
    context: 0,
    mass: 12,
    grams: false,
    transfer: 'planet',
    otherMass: 8,
    planet: 1,
  },
  generator: rng => ({
    context: rng.randomIntBetween(0, 3),
    mass: rng.randomIntBetween(2, 60) / 2,
    grams: rng.randomBoolean(),
    transfer: rng.randomItemFromArray(['mass', 'gravity', 'planet']),
    otherMass: rng.randomIntBetween(2, 60) / 2,
    planet: rng.randomIntBetween(0, planets.length - 1),
  }),
  constraint: ({ data: d }) =>
    [0, 1, 2, 3].includes(d.context) &&
    [d.mass, d.otherMass].every(x => Number.isFinite(x) && x > 0) &&
    typeof d.grams === 'boolean' &&
    ['mass', 'gravity', 'planet'].includes(d.transfer) &&
    Number.isInteger(d.planet) &&
    d.planet >= 0 &&
    d.planet < planets.length &&
    [d.mass * EARTH, d.mass * planets[d.planet].g, d.otherMass * EARTH].every(
      Number.isFinite,
    ),
  intro: () => null,
  tasks: [
    {
      task: ({ data: d }) => (
        <>
          <p>
            {objects[d.context]} hat die Masse{' '}
            <InlineMath
              math={`m=${pp(d.mass * (d.grams ? 1000 : 1))}\\,${d.grams ? '\\mathrm g' : M}`}
            />
            .
          </p>
          <p>
            Berechne die Gewichtskraft auf der Erde. Verwende{' '}
            <InlineMath math={`g_E=${pp(EARTH)}\\,${G}`} />.
          </p>
        </>
      ),
      solution: ({ data: d }) => (
        <>
          {d.grams && (
            <Line
              math={`m=${pp(d.mass * 1000)}\\,\\mathrm g=${pp(d.mass)}\\,${M}`}
            />
          )}
          <Line math={'F_G=m\\cdot g'} />
          <Line math={`F_G=${pp(d.mass)}\\,${M}\\cdot${pp(EARTH)}\\,${G}`} />
          <Line math={`\\boxed{F_G=${pp(d.mass * EARTH)}\\,${N}}`} />
          <p>Die Gewichtskraft wirkt nach unten, zum Erdmittelpunkt.</p>
        </>
      ),
    },
    {
      task: ({ data: d }) => {
        const planet = planets[d.planet]
        if (d.transfer === 'mass')
          return (
            <>
              <p>
                Ein anderer Gegenstand besitzt auf der Erde eine Gewichtskraft
                von{' '}
                <InlineMath math={`F_G=${pp(d.otherMass * EARTH)}\\,${N}`} />.
              </p>
              <p>
                Bestimme seine Masse. Verwende{' '}
                <InlineMath math={`g_E=${pp(EARTH)}\\,${G}`} />.
              </p>
            </>
          )
        if (d.transfer === 'gravity')
          return (
            <>
              <p>
                Der Gegenstand aus dem ersten Teil hat an einem unbekannten Ort
                die Gewichtskraft{' '}
                <InlineMath math={`F_G=${pp(d.mass * planet.g)}\\,${N}`} />.
                Seine Masse bleibt unverändert.
              </p>
              <p>
                Bestimme den dortigen Ortsfaktor <InlineMath math="g" />.
              </p>
            </>
          )
        return (
          <>
            <p>
              Der Gegenstand aus dem ersten Teil wird {planet.place} betrachtet.
              Rechne dort mit <InlineMath math={`g=${pp(planet.g)}\\,${G}`} />.
            </p>
            <p>
              Berechne seine dortige Gewichtskraft. Vergleiche mit der Erde und
              gib an, ob sich die Masse verändert.
            </p>
          </>
        )
      },
      solution: ({ data: d }) => {
        const planet = planets[d.planet]
        if (d.transfer === 'mass')
          return (
            <>
              <Line
                math={'F_G=m\\cdot g\\quad\\Rightarrow\\quad m=\\frac{F_G}{g}'}
              />
              <Line
                math={`m=\\frac{${pp(d.otherMass * EARTH)}\\,${N}}{${pp(EARTH)}\\,${G}}`}
              />
              <Line math={`\\boxed{m=${pp(d.otherMass)}\\,${M}}`} />
            </>
          )
        if (d.transfer === 'gravity')
          return (
            <>
              <Line
                math={'F_G=m\\cdot g\\quad\\Rightarrow\\quad g=\\frac{F_G}{m}'}
              />
              <Line
                math={`g=\\frac{${pp(d.mass * planet.g)}\\,${N}}{${pp(d.mass)}\\,${M}}`}
              />
              <Line math={`\\boxed{g=${pp(planet.g)}\\,${G}}`} />
              <p>
                Der Ortsfaktor gibt die Gewichtskraft je Kilogramm Masse an.
              </p>
            </>
          )
        return (
          <>
            <Line math={'F_G=m\\cdot g'} />
            <Line
              math={`F_G=${pp(d.mass)}\\,${M}\\cdot${pp(planet.g)}\\,${G}`}
            />
            <Line math={`\\boxed{F_G=${pp(d.mass * planet.g)}\\,${N}}`} />
            <p>
              Die Gewichtskraft ist {planet.g < EARTH ? 'kleiner' : 'größer'}{' '}
              als auf der Erde, weil der Ortsfaktor{' '}
              {planet.g < EARTH ? 'kleiner' : 'größer'} ist.
            </p>
            <p>
              <strong>
                Die Masse bleibt unverändert:{' '}
                <InlineMath math={`m=${pp(d.mass)}\\,${M}`} />.
              </strong>
            </p>
          </>
        )
      },
    },
  ],
}
