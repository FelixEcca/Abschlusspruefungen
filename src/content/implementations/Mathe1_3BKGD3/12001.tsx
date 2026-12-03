import type { Exercise } from '@/data/types'
import { BlockMath } from 'react-katex'

const kontexte = [
  {
    betrieb: 'Eine Druckerei produziert',
    produkt: 'Notizbücher',
    einheit: 'Notizbuch',
    preisbereich: [95, 175],
  },
  {
    betrieb: 'Eine Bäckerei verpackt',
    produkt: 'Kuchenstücke',
    einheit: 'Kuchenstück',
    preisbereich: [55, 115],
  },
  {
    betrieb: 'Eine Werkstatt produziert',
    produkt: 'Kerzen',
    einheit: 'Kerze',
    preisbereich: [110, 210],
  },
  {
    betrieb: 'Ein Nähbetrieb fertigt',
    produkt: 'Stofftaschen',
    einheit: 'Stofftasche',
    preisbereich: [180, 320],
  },
  {
    betrieb: 'Ein Blumenladen bindet',
    produkt: 'kleine Blumensträuße',
    einheit: 'Blumenstrauß',
    preisbereich: [100, 220],
  },
] as const

interface DATA {
  kontext: (typeof kontexte)[number]
  stueckzahl: number
  fixkostenCent: number
  stueckkostenCent: number
}

function geld(cent: number) {
  return (cent / 100).toLocaleString('de-DE', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
}

function geldFormel(cent: number) {
  return `${geld(cent).replaceAll('.', '\\,').replace(',', '{,}')}\\,€`
}

export const exercise12001: Exercise<DATA> = {
  title: 'Kosten berechnen',
  source: '[Grundlagen]',
  useCalculator: true,
  duration: 15,
  points: 4,
  generator(rng) {
    const kontext = rng.randomItemFromArray([...kontexte])
    const [min, max] = kontext.preisbereich
    return {
      kontext,
      stueckzahl: rng.randomIntBetween(75, 250, 5),
      fixkostenCent: 100 * rng.randomIntBetween(25, 65),
      stueckkostenCent: rng.randomIntBetween(min, max, 5),
    }
  },
  task({ data }) {
    const { kontext, stueckzahl, fixkostenCent, stueckkostenCent } = data
    return (
      <>
        <p>
          {kontext.betrieb}{' '}
          <strong>
            {stueckzahl} {kontext.produkt}
          </strong>
          . Für den Auftrag fallen{' '}
          <strong>{geld(fixkostenCent)} € Fixkosten</strong> an. Die variablen
          Kosten betragen{' '}
          <strong>
            {geld(stueckkostenCent)} € pro {kontext.einheit}
          </strong>
          .
        </p>
        <p>Berechne die Gesamtkosten für diesen Auftrag.</p>
      </>
    )
  },
  solution({ data }) {
    const { stueckzahl, fixkostenCent, stueckkostenCent } = data
    const variabel = stueckzahl * stueckkostenCent
    return (
      <>
        <p>Multipliziere die Stückzahl mit den variablen Kosten pro Stück.</p>
        <BlockMath
          math={`${stueckzahl}\\cdot${geldFormel(stueckkostenCent)}=${geldFormel(variabel)}`}
        />
        <p>Addiere die Fixkosten.</p>
        <BlockMath
          math={`${geldFormel(fixkostenCent)}+${geldFormel(variabel)}=\\boxed{${geldFormel(fixkostenCent + variabel)}}`}
        />
      </>
    )
  },
}
