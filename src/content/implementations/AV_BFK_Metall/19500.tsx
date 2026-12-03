import type { Exercise } from '@/data/types'
import { pp } from '@/helper/pretty-print'
import { BlockMath, InlineMath } from 'react-katex'

interface DATA {
  material: string
  gesamtlaenge: number
  teilstuecklaenge: number
  saegeschnitt: number
}

const mm = (laenge: number) => `${laenge}\\,\\mathrm{mm}`

export const exercise19500: Exercise<DATA> = {
  title: 'Teilen von Längen',
  source: '[Grundlagen]',
  useCalculator: true,
  duration: 10,
  points: 2,
  generator(rng) {
    return {
      material: rng.randomItemFromArray([
        'Eine Rundstahlstange',
        'Ein Aluminiumprofil',
        'Ein Messingstab',
        'Eine Vierkantstahlstange',
      ]),
      gesamtlaenge: rng.randomIntBetween(1800, 3200, 50),
      teilstuecklaenge: rng.randomIntBetween(85, 155),
      saegeschnitt: rng.randomIntBetween(2, 4),
    }
  },
  task({ data }) {
    const { material, gesamtlaenge, teilstuecklaenge, saegeschnitt } = data
    return (
      <>
        <p>
          {material} ist <InlineMath math={mm(gesamtlaenge)} /> lang. Ein
          Teilstück soll <InlineMath math={mm(teilstuecklaenge)} /> lang sein.
          Bei jedem Sägeschnitt gehen <InlineMath math={mm(saegeschnitt)} />{' '}
          verloren.
        </p>
        <p>
          Wie viele ganze Teilstücke kannst du absägen? Wie lang ist der Rest?
        </p>
      </>
    )
  },
  solution({ data }) {
    const { gesamtlaenge, teilstuecklaenge, saegeschnitt } = data
    const bedarf = teilstuecklaenge + saegeschnitt
    const anzahl = Math.floor(gesamtlaenge / bedarf)
    const rest = gesamtlaenge - anzahl * bedarf
    const quotient = pp(
      Math.round((gesamtlaenge / bedarf) * 100) / 100,
    ).replace(',', '{,}')
    return (
      <>
        <p>
          Rechne für jedes Teilstück die Breite eines Sägeschnitts dazu:{' '}
          <InlineMath
            math={`${mm(teilstuecklaenge)}+${mm(saegeschnitt)}=${mm(bedarf)}`}
          />
          .
        </p>
        <p>Teile die Gesamtlänge durch den Bedarf pro Teilstück.</p>
        <BlockMath
          math={`${mm(gesamtlaenge)}:${mm(bedarf)}${rest === 0 ? '=' : '\\approx'}${quotient}`}
        />
        <p>
          Du kannst <strong>{anzahl} ganze Teilstücke</strong> absägen. Ziehe
          den Bedarf für diese Teilstücke von der Gesamtlänge ab.
        </p>
        <BlockMath
          math={`${mm(gesamtlaenge)}-${anzahl}\\cdot${mm(bedarf)}=${mm(rest)}`}
        />
      </>
    )
  },
}
