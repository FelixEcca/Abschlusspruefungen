import { ValueTable } from '@/components/exercise-view/ValueTable'
import type { Exercise } from '@/data/types'
import { BlockMath, InlineMath } from 'react-katex'

interface Produkt {
  preis: number
  kosten: number
  menge: number
}

interface DATA {
  produkte: Produkt[]
  fixkosten: number
}

const namen = ['A', 'B', 'C']
const euro = (wert: number) => `${wert.toLocaleString('de-DE')} €`
const euroMath = (wert: number) =>
  `${wert.toLocaleString('de-DE').replaceAll('.', '\\,')}\\,€`
const stueckbeitrag = ({ preis, kosten }: Produkt) => preis - kosten

export const exercise12002: Exercise<DATA> = {
  title: 'Deckungsbeitrag und Gewinn',
  source: '[Grundlagen]',
  useCalculator: true,
  duration: 25,
  generator(rng) {
    const beitraege = rng.shuffleArray([
      rng.randomIntBetween(4, 12),
      -rng.randomIntBetween(2, 6),
      rng.randomIntBetween(7, 16),
    ])
    const produkte = beitraege.map(beitrag => {
      const kosten = rng.randomIntBetween(7, 34)
      return {
        preis: kosten + beitrag,
        kosten,
        menge: rng.randomIntBetween(80, 600, 10),
      }
    })
    return { produkte, fixkosten: rng.randomIntBetween(2500, 3900, 100) }
  },
  intro({ data }) {
    return (
      <>
        <p>
          Ein Unternehmen stellt drei Produkte her. Für die nächste Periode
          gelten folgende Werte:
        </p>
        <ValueTable
          headers={[
            'Produkt',
            'Verkaufspreis je Stück',
            'Variable Kosten je Stück',
            'Absatzmenge',
          ]}
          rows={data.produkte.map(({ preis, kosten, menge }, i) => [
            namen[i],
            euro(preis),
            euro(kosten),
            `${menge} Stück`,
          ])}
        />
        <p>
          Die Fixkosten betragen {euro(data.fixkosten)}. Bei einer Änderung des
          Produktionsprogramms bleiben die Fixkosten und Absatzmengen der
          übrigen Produkte unverändert.
        </p>
      </>
    )
  },
  tasks: [
    {
      points: 6,
      task() {
        return (
          <p>
            Berechne für jedes Produkt den Stückdeckungsbeitrag und den
            Gesamtdeckungsbeitrag. Bestimme anschließend den
            Gesamtdeckungsbeitrag des Unternehmens und seinen Gewinn oder
            Verlust.
          </p>
        )
      },
      solution({ data }) {
        const beitraege = data.produkte.map(p => stueckbeitrag(p) * p.menge)
        const gesamt = beitraege.reduce((summe, beitrag) => summe + beitrag, 0)
        const ergebnis = gesamt - data.fixkosten
        const summenformel = beitraege
          .map((beitrag, i) => {
            if (i === 0) return euroMath(beitrag)
            return `${beitrag < 0 ? '-' : '+'}${euroMath(Math.abs(beitrag))}`
          })
          .join('')
        return (
          <>
            <p>
              Ziehe vom Verkaufspreis pro Stück die variablen Kosten pro Stück
              ab. Multipliziere den Stückdeckungsbeitrag dann mit der
              Absatzmenge.
            </p>
            {data.produkte.map((p, i) => (
              <p key={namen[i]}>
                <strong>Produkt {namen[i]}:</strong>{' '}
                <InlineMath
                  math={`${euroMath(p.preis)}-${euroMath(p.kosten)}=${euroMath(stueckbeitrag(p))}`}
                />{' '}
                pro Stück;{' '}
                <InlineMath
                  math={`${euroMath(stueckbeitrag(p))}\\cdot${p.menge}=${euroMath(beitraege[i])}`}
                />{' '}
                insgesamt.
              </p>
            ))}
            <p>Gesamtdeckungsbeitrag des Unternehmens:</p>
            <div className="max-w-full overflow-x-auto">
              <BlockMath math={`${summenformel}=${euroMath(gesamt)}`} />
            </div>
            <p>Ergebnis nach Abzug der Fixkosten:</p>
            <BlockMath
              math={`${euroMath(gesamt)}-${euroMath(data.fixkosten)}=${euroMath(ergebnis)}`}
            />
            <p>
              {ergebnis < 0
                ? `Das Unternehmen macht ${euro(-ergebnis)} Verlust.`
                : ergebnis > 0
                  ? `Das Unternehmen macht ${euro(ergebnis)} Gewinn.`
                  : 'Das Unternehmen macht weder Gewinn noch Verlust.'}
            </p>
          </>
        )
      },
    },
    {
      points: 2,
      task() {
        return (
          <p>
            Welches Produkt sollte aus dem Produktionsprogramm entfernt werden?
            Begründe deine Entscheidung mit dem Stückdeckungsbeitrag.
          </p>
        )
      },
      solution({ data }) {
        const index = data.produkte.findIndex(
          produkt => stueckbeitrag(produkt) < 0,
        )
        return (
          <p>
            <strong>Produkt {namen[index]}</strong> sollte entfernt werden. Sein
            Stückdeckungsbeitrag beträgt{' '}
            <InlineMath math={euroMath(stueckbeitrag(data.produkte[index]))} />.
            Pro verkauftem Stück sind die variablen Kosten höher als der Erlös.
            Bleiben die übrigen Bedingungen gleich, verbessert sich das
            Unternehmensergebnis durch den Wegfall des Produkts.
          </p>
        )
      },
    },
  ],
}
