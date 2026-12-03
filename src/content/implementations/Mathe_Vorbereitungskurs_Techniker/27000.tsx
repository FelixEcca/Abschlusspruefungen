import type { Exercise } from '@/data/types'
import { pp } from '@/helper/pretty-print'
import { BlockMath, InlineMath } from 'react-katex'

interface DATA {
  einfach: {
    addition: { verschiebung: number; loesung: number }
    subtraktion: { zehntel: number; loesung: number }
    produkt: { faktor: number; loesung: number }
    bruch: { nenner: number; quotient: number }
    negativ: { faktor: number; loesung: number }
    dezimal: { hundertstel: number; loesung: number }
  }
  mehrschrittig: {
    klammer: { faktor: number; verschiebung: number; loesung: number }
    linear: { faktor: number; verschiebung: number; loesung: number }
    beideSeiten: {
      rechts: number
      differenz: number
      verschiebung: number
      loesung: number
    }
    klammerBeideSeiten: {
      faktor: number
      innen: number
      differenz: number
      verschiebung: number
      loesung: number
    }
    dezimal: {
      rechtsZehntel: number
      differenzZehntel: number
      offset: number
      loesung: number
    }
    minusKlammer: {
      klammerFaktor: number
      gesamtFaktor: number
      verschiebung: number
      summe: number
    }
  }
  technik: {
    klemmen: { reserve: number; breite: number; anzahl: number }
    cnc: { ruestzeit: number; zeitProTeil: number; anzahl: number }
    motor: { spannung: number; strom: number }
    welle: { neuHundertstel: number; abnahmeHundertstel: number }
    lager: { entnahme: number; rest: number }
    auftrag: { pauschale: number; stueckpreis: number; anzahl: number }
  }
}

type Schritt = [links: string, rechts: number | string, operation?: string]
type Gleichung = Schritt[]

const tex = String.raw
const dez = (wert: number) => pp(wert).replace(',', '{,}')
const mm = (hundertstel: number) => tex`${dez(hundertstel / 100)}\,\mathrm{mm}`

function einfacheGleichungen(data: DATA['einfach']): Gleichung[] {
  const { addition, subtraktion, produkt, bruch, negativ, dezimal } = data
  const abzug = dez(subtraktion.zehntel / 10)
  const faktor = dez(dezimal.hundertstel / 100)
  return [
    [
      [
        `x+${addition.verschiebung}`,
        addition.loesung + addition.verschiebung,
        `-${addition.verschiebung}`,
      ],
      ['x', addition.loesung],
    ],
    [
      [
        `x-${abzug}`,
        dez((10 * subtraktion.loesung - subtraktion.zehntel) / 10),
        `+${abzug}`,
      ],
      ['x', subtraktion.loesung],
    ],
    [
      [
        `${produkt.faktor}x`,
        produkt.faktor * produkt.loesung,
        `:${produkt.faktor}`,
      ],
      ['x', produkt.loesung],
    ],
    [
      [
        tex`\frac{x}{${bruch.nenner}}`,
        bruch.quotient,
        tex`\cdot${bruch.nenner}`,
      ],
      ['x', bruch.nenner * bruch.quotient],
    ],
    [
      [
        `-${negativ.faktor}x`,
        -negativ.faktor * negativ.loesung,
        `:(-${negativ.faktor})`,
      ],
      ['x', negativ.loesung],
    ],
    [
      [
        `${faktor}x`,
        dez((dezimal.hundertstel * dezimal.loesung) / 100),
        `:${faktor}`,
      ],
      ['x', dezimal.loesung],
    ],
  ]
}

function mehrschrittigeGleichungen(data: DATA['mehrschrittig']): Gleichung[] {
  const {
    klammer,
    linear,
    beideSeiten,
    klammerBeideSeiten,
    dezimal,
    minusKlammer,
  } = data
  const a = klammer.loesung + klammer.verschiebung
  const b = linear.faktor * linear.loesung
  const { rechts, differenz, verschiebung, loesung } = beideSeiten
  const c = differenz * loesung
  const {
    faktor,
    innen,
    differenz: diff,
    verschiebung: abzug,
    loesung: x,
  } = klammerBeideSeiten
  const d = diff * x
  const rhs = faktor * innen - diff
  const dezLinks = dez((dezimal.rechtsZehntel - dezimal.differenzZehntel) / 10)
  const dezRechts = dez(dezimal.rechtsZehntel / 10)
  const dezDiff = dez(dezimal.differenzZehntel / 10)
  const e = (dezimal.differenzZehntel * dezimal.loesung) / 10
  const rechteKonstante = e - dezimal.offset
  const {
    klammerFaktor,
    gesamtFaktor,
    verschiebung: shift,
    summe,
  } = minusKlammer
  const f = gesamtFaktor - klammerFaktor
  return [
    [
      [
        `${klammer.faktor}(x+${klammer.verschiebung})`,
        klammer.faktor * a,
        `:${klammer.faktor}`,
      ],
      [`x+${klammer.verschiebung}`, a, `-${klammer.verschiebung}`],
      ['x', klammer.loesung],
    ],
    [
      [
        `${linear.faktor}x+${linear.verschiebung}`,
        b + linear.verschiebung,
        `-${linear.verschiebung}`,
      ],
      [`${linear.faktor}x`, b, `:${linear.faktor}`],
      ['x', linear.loesung],
    ],
    [
      [
        `${rechts + differenz}x-${verschiebung}`,
        `${rechts}x+${c - verschiebung}`,
        `-${rechts}x`,
      ],
      [`${differenz}x-${verschiebung}`, c - verschiebung, `+${verschiebung}`],
      [`${differenz}x`, c, `:${differenz}`],
      ['x', loesung],
    ],
    [
      [`${faktor}(${innen}x-${abzug})`, `${rhs}x+${d - faktor * abzug}`],
      [
        `${faktor * innen}x-${faktor * abzug}`,
        `${rhs}x+${d - faktor * abzug}`,
        `-${rhs}x`,
      ],
      [`${diff}x-${faktor * abzug}`, d - faktor * abzug, `+${faktor * abzug}`],
      [`${diff}x`, d, `:${diff}`],
      ['x', x],
    ],
    [
      [
        `${dezLinks}x+${dezimal.offset}`,
        `${dezRechts}x-${rechteKonstante}`,
        `-${dezLinks}x`,
      ],
      [
        `${dezimal.offset}`,
        `${dezDiff}x-${rechteKonstante}`,
        `+${rechteKonstante}`,
      ],
      [`${dezDiff}x`, e, `:${dezDiff}`],
      ['x', dezimal.loesung],
    ],
    [
      [
        `${summe - klammerFaktor * shift}-${klammerFaktor}(x-${shift})`,
        `${f}x`,
      ],
      [`${summe}-${klammerFaktor}x`, `${f}x`, `+${klammerFaktor}x`],
      [`${summe}`, `${gesamtFaktor}x`, `:${gesamtFaktor}`],
      ['x', dez(summe / gesamtFaktor)],
    ],
  ]
}

function technischeGleichungen(data: DATA['technik']): Gleichung[] {
  const { klemmen, cnc, motor, welle, lager, auftrag } = data
  return [
    [
      [
        `${klemmen.reserve}+${klemmen.breite}x`,
        klemmen.reserve + klemmen.breite * klemmen.anzahl,
        `-${klemmen.reserve}`,
      ],
      [
        `${klemmen.breite}x`,
        klemmen.breite * klemmen.anzahl,
        `:${klemmen.breite}`,
      ],
      ['x', klemmen.anzahl],
    ],
    [
      [
        `${cnc.ruestzeit}+${cnc.zeitProTeil}x`,
        cnc.ruestzeit + cnc.zeitProTeil * cnc.anzahl,
        `-${cnc.ruestzeit}`,
      ],
      [
        `${cnc.zeitProTeil}x`,
        cnc.zeitProTeil * cnc.anzahl,
        `:${cnc.zeitProTeil}`,
      ],
      ['x', cnc.anzahl],
    ],
    [
      ['P', tex`U\cdot I`, ':U'],
      [
        'I',
        tex`\frac{P}{U}=\frac{${motor.spannung * motor.strom}\,\mathrm{W}}{${motor.spannung}\,\mathrm{V}}=${motor.strom}\,\mathrm{A}`,
      ],
    ],
    [
      [
        tex`d-${mm(welle.abnahmeHundertstel)}`,
        mm(welle.neuHundertstel),
        `+${mm(welle.abnahmeHundertstel)}`,
      ],
      ['d', mm(welle.neuHundertstel + welle.abnahmeHundertstel)],
    ],
    [
      [`x-${lager.entnahme}`, lager.rest, `+${lager.entnahme}`],
      ['x', lager.rest + lager.entnahme],
    ],
    [
      [
        `${auftrag.pauschale}+${auftrag.stueckpreis}x`,
        auftrag.pauschale + auftrag.stueckpreis * auftrag.anzahl,
        `-${auftrag.pauschale}`,
      ],
      [
        `${auftrag.stueckpreis}x`,
        auftrag.stueckpreis * auftrag.anzahl,
        `:${auftrag.stueckpreis}`,
      ],
      ['x', auftrag.anzahl],
    ],
  ]
}

function Gleichungsliste({ gleichungen }: { gleichungen: Gleichung[] }) {
  return (
    <ol type="a">
      {gleichungen.map(([[links, rechts]], i) => (
        <li key={i}>
          <InlineMath math={`${links}=${rechts}`} />
        </li>
      ))}
    </ol>
  )
}

function Loesungsliste({
  gleichungen,
  antworten,
}: {
  gleichungen: Gleichung[]
  antworten?: (string | null)[]
}) {
  return (
    <ol type="a">
      {gleichungen.map((schritte, i) => (
        <li key={i}>
          <div className="max-w-full overflow-x-auto">
            <BlockMath
              math={tex`\begin{aligned}
                ${schritte
                  .map(
                    ([links, rechts, operation]) =>
                      tex`${links}&=${rechts}${operation ? tex` &\quad\big|\,${operation}` : ''}`,
                  )
                  .join(tex`\\`)}
              \end{aligned}`}
            />
          </div>
          {antworten?.[i] && <p>{antworten[i]}</p>}
        </li>
      ))}
    </ol>
  )
}

export const exercise27000: Exercise<DATA> = {
  title: 'Äquivalenzumformungen',
  source: '[Grundlagen]',
  useCalculator: true,
  duration: 60,
  generator(rng) {
    const zufall = (min: number, max: number) => rng.randomIntBetween(min, max)
    const differenzZehntel = zufall(2, 4)
    const loesungZehntel = rng.randomItemFromArray([20, 30, 40])
    return {
      einfach: {
        addition: { verschiebung: zufall(12, 28), loesung: zufall(18, 38) },
        subtraktion: { zehntel: zufall(63, 125), loesung: zufall(16, 26) },
        produkt: { faktor: zufall(4, 9), loesung: zufall(12, 26) },
        bruch: { nenner: zufall(3, 7), quotient: zufall(7, 16) },
        negativ: { faktor: zufall(2, 7), loesung: -zufall(5, 18) },
        dezimal: {
          hundertstel: rng.randomItemFromArray([20, 25, 30, 40, 50, 75]),
          loesung: zufall(24, 56),
        },
      },
      mehrschrittig: {
        klammer: {
          faktor: zufall(2, 5),
          verschiebung: zufall(7, 18),
          loesung: zufall(11, 24),
        },
        linear: {
          faktor: zufall(4, 9),
          verschiebung: zufall(12, 32),
          loesung: zufall(13, 23),
        },
        beideSeiten: {
          rechts: zufall(2, 5),
          differenz: zufall(2, 5),
          verschiebung: zufall(6, 15),
          loesung: zufall(8, 18),
        },
        klammerBeideSeiten: {
          faktor: zufall(2, 4),
          innen: zufall(3, 8),
          differenz: zufall(2, 5),
          verschiebung: zufall(3, 6),
          loesung: zufall(13, 22),
        },
        dezimal: {
          rechtsZehntel: differenzZehntel + zufall(2, 5),
          differenzZehntel,
          offset: zufall(2, (differenzZehntel * loesungZehntel) / 10 - 1),
          loesung: loesungZehntel,
        },
        minusKlammer: {
          klammerFaktor: zufall(2, 3),
          gesamtFaktor: rng.randomItemFromArray([4, 5, 8, 10]),
          verschiebung: zufall(2, 5),
          summe: zufall(23, 40),
        },
      },
      technik: {
        klemmen: {
          reserve: zufall(18, 35),
          breite: zufall(5, 9),
          anzahl: zufall(15, 30),
        },
        cnc: {
          ruestzeit: zufall(20, 40),
          zeitProTeil: zufall(4, 8),
          anzahl: zufall(16, 27),
        },
        motor: {
          spannung: rng.randomItemFromArray([24, 30, 36, 42, 48]),
          strom: zufall(4, 10),
        },
        welle: {
          neuHundertstel: rng.randomIntBetween(1650, 2450, 5),
          abnahmeHundertstel: rng.randomIntBetween(20, 75, 5),
        },
        lager: { entnahme: zufall(12, 22), rest: zufall(40, 65) },
        auftrag: {
          pauschale: rng.randomIntBetween(80, 150, 5),
          stueckpreis: zufall(14, 20),
          anzahl: zufall(15, 24),
        },
      },
    }
  },
  intro() {
    return (
      <p>
        Bei Äquivalenzumformungen führst du auf beiden Seiten einer Gleichung
        dieselbe Rechenoperation aus. Beim Multiplizieren und Dividieren darf
        die verwendete Zahl nicht null sein. Forme so um, dass die gesuchte
        Variable allein auf einer Seite steht.
      </p>
    )
  },
  tasks: [
    {
      points: 6,
      task({ data }) {
        return (
          <>
            <p>
              <strong>Einfache lineare Gleichungen</strong>
            </p>
            <p>
              Löse die Gleichungen. Schreibe die wesentlichen Umformungsschritte
              auf.
            </p>
            <Gleichungsliste gleichungen={einfacheGleichungen(data.einfach)} />
          </>
        )
      },
      solution({ data }) {
        return <Loesungsliste gleichungen={einfacheGleichungen(data.einfach)} />
      },
    },
    {
      points: 6,
      task({ data }) {
        return (
          <>
            <p>
              <strong>
                Gleichungen mit Klammern und Variablen auf beiden Seiten
              </strong>
            </p>
            <p>
              Löse die Gleichungen. Schreibe die wesentlichen Umformungsschritte
              auf.
            </p>
            <Gleichungsliste
              gleichungen={mehrschrittigeGleichungen(data.mehrschrittig)}
            />
          </>
        )
      },
      solution({ data }) {
        return (
          <Loesungsliste
            gleichungen={mehrschrittigeGleichungen(data.mehrschrittig)}
          />
        )
      },
    },
    {
      points: 12,
      task({ data }) {
        const { klemmen, cnc, motor, welle, lager, auftrag } = data.technik
        return (
          <>
            <p>
              <strong>Technische Anwendungsaufgaben</strong>
            </p>
            <p>
              Stelle jeweils eine Gleichung auf und löse sie. Gib die gesuchte
              Größe mit passender Einheit an.
            </p>
            <ol type="a">
              <li>
                In einem Schaltschrank bleiben {klemmen.reserve} mm Reserve.
                Jede Klemme ist {klemmen.breite} mm breit. Klemmen und Reserve
                nehmen zusammen{' '}
                {klemmen.reserve + klemmen.breite * klemmen.anzahl} mm ein. Wie
                viele Klemmen sind verbaut?
              </li>
              <li>
                Eine CNC-Bearbeitung benötigt {cnc.ruestzeit} min Rüstzeit und{' '}
                {cnc.zeitProTeil} min pro Teil. Der Auftrag dauert insgesamt{' '}
                {cnc.ruestzeit + cnc.zeitProTeil * cnc.anzahl} min. Wie viele
                Teile werden gefertigt?
              </li>
              <li>
                Ein Motor nimmt bei {motor.spannung} V eine Leistung von{' '}
                {motor.spannung * motor.strom} W auf. Es gilt{' '}
                <InlineMath math={tex`P=U\cdot I`} />. Bestimme die Stromstärke.
              </li>
              <li>
                Beim Abdrehen einer Welle wurde ihr Durchmesser um{' '}
                {pp(welle.abnahmeHundertstel / 100)} mm verkleinert. Jetzt misst
                er {pp(welle.neuHundertstel / 100)} mm. Wie groß war der
                Durchmesser vor dem Abdrehen?
              </li>
              <li>
                Nach der Entnahme von {lager.entnahme} Baugruppen sind noch{' '}
                {lager.rest} Stück auf Lager. Wie hoch war der Anfangsbestand?
              </li>
              <li>
                Die Kosten eines Auftrags in € betragen{' '}
                <InlineMath
                  math={`K=${auftrag.pauschale}+${auftrag.stueckpreis}x`}
                />
                , wobei <InlineMath math="x" /> die Stückzahl ist. Der Auftrag
                kostet insgesamt{' '}
                {auftrag.pauschale + auftrag.stueckpreis * auftrag.anzahl} €.
                Bestimme die Stückzahl.
              </li>
            </ol>
          </>
        )
      },
      solution({ data }) {
        const { klemmen, cnc, lager, auftrag } = data.technik
        return (
          <Loesungsliste
            gleichungen={technischeGleichungen(data.technik)}
            antworten={[
              `Es sind ${klemmen.anzahl} Klemmen verbaut.`,
              `Es werden ${cnc.anzahl} Teile gefertigt.`,
              null,
              null,
              `Der Anfangsbestand betrug ${lager.rest + lager.entnahme} Baugruppen.`,
              `Die Stückzahl beträgt ${auftrag.anzahl}.`,
            ]}
          />
        )
      },
    },
  ],
}
