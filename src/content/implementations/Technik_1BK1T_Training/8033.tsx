import { Exercise } from '@/data/types'
import { InlineMath } from 'react-katex'

interface DATA {
  indices: number[]
}

const questions = [
  {
    q: <>Welche Wirkungen kann eine Kraft auf einen Körper haben?</>,
    a: (
      <>
        Eine Kraft kann einen Körper verformen oder seine Geschwindigkeit
        verändern: Er kann schneller, langsamer oder in eine andere Richtung
        bewegt werden.
      </>
    ),
  },
  {
    q: (
      <>
        Was musst du außer dem Betrag angeben, um eine Kraft eindeutig zu
        beschreiben? Nenne auch die Einheit der Kraft.
      </>
    ),
    a: (
      <>
        Neben dem Betrag gehören Richtung und Angriffspunkt zur Beschreibung
        einer Kraft. Die Einheit ist Newton, abgekürzt{' '}
        <InlineMath math="\mathrm N" />.
      </>
    ),
  },
  {
    q: (
      <>
        Ein Wagen fährt geradlinig mit konstanter Geschwindigkeit. Muss auf ihn
        eine resultierende Kraft in Fahrtrichtung wirken? Begründe.
      </>
    ),
    a: (
      <>
        Nein. Seine Geschwindigkeit ändert sich nicht, also gilt{' '}
        <InlineMath math="a=0" /> und damit{' '}
        <InlineMath math="F_{\mathrm{res}}=0" />. Eine Antriebskraft kann
        vorhanden sein, wird dann aber durch entgegenwirkende Kräfte
        ausgeglichen.
      </>
    ),
  },
  {
    q: (
      <>
        Ein Auto fährt nach rechts und bremst. In welche Richtung zeigen
        resultierende Kraft und Beschleunigung?
      </>
    ),
    a: (
      <>
        Beide zeigen nach links, also entgegen der momentanen Bewegung. Das Auto
        wird zunächst langsamer und fährt nicht sofort nach links.
      </>
    ),
  },
  {
    q: (
      <>
        Ein Ball bewegt sich auf einer gekrümmten Bahn mit gleichbleibendem
        Geschwindigkeitsbetrag. Kann trotzdem eine resultierende Kraft wirken?
      </>
    ),
    a: (
      <>
        Ja. Auch eine Änderung der Bewegungsrichtung ist eine Änderung der
        Geschwindigkeit. Dafür ist eine resultierende Kraft notwendig.
      </>
    ),
  },
  {
    q: (
      <>
        Ein Buch liegt ruhig auf einem Tisch. Welche beiden Kräfte auf das Buch
        stehen im Gleichgewicht?
      </>
    ),
    a: (
      <>
        Die Gewichtskraft wirkt nach unten, die Stützkraft des Tisches nach
        oben. Beide greifen am Buch an und sind gleich groß. Ihre Summe ist
        null.
      </>
    ),
  },
  {
    q: (
      <>
        Ein Kran hebt eine Last mit konstanter Geschwindigkeit senkrecht nach
        oben. Ist die Seilkraft größer als die Gewichtskraft?
      </>
    ),
    a: (
      <>
        Nein. Bei gleichförmiger Bewegung gilt <InlineMath math="a=0" />. Die
        Seilkraft und die Gewichtskraft sind gleich groß und entgegengesetzt
        gerichtet.
      </>
    ),
  },
  {
    q: (
      <>
        Ein Fallschirmspringer sinkt geradlinig mit konstanter Geschwindigkeit.
        Vergleiche Luftwiderstandskraft und Gewichtskraft.
      </>
    ),
    a: (
      <>
        Die Luftwiderstandskraft wirkt nach oben, die Gewichtskraft nach unten.
        Ihre Beträge sind gleich. Obwohl sich der Springer bewegt, besteht
        Kräftegleichgewicht.
      </>
    ),
  },
  {
    q: (
      <>
        Zwei gleich große Kräfte wirken an demselben Wagen entlang derselben
        Geraden in entgegengesetzte Richtungen. Wie groß ist die resultierende
        Kraft?
      </>
    ),
    a: (
      <>
        Die Kräfte heben sich auf:{' '}
        <InlineMath math="F_{\mathrm{res}}=0\,\mathrm N" />. Der Wagen
        beschleunigt nicht. Er kann ruhen oder sich geradlinig gleichförmig
        bewegen.
      </>
    ),
  },
  {
    q: (
      <>
        Bedeutet Kräftegleichgewicht, dass überhaupt keine Kräfte auf einen
        Körper wirken?
      </>
    ),
    a: (
      <>
        Nein. Entscheidend ist, dass sich alle Kräfte auf denselben Körper
        gegenseitig ausgleichen. Einzelne Kräfte können dabei von null
        verschieden sein.
      </>
    ),
  },
  {
    q: (
      <>
        Zwei Personen auf Rollbrettern stoßen sich gegenseitig ab. Warum bilden
        die gleich großen Gegenkräfte kein Kräftegleichgewicht an einer Person?
      </>
    ),
    a: (
      <>
        Die Wechselwirkungskräfte wirken auf verschiedene Körper.
        Kräftegleichgewicht betrifft dagegen die Summe der Kräfte auf denselben
        Körper. Deshalb können beide Personen beschleunigen.
      </>
    ),
  },
  {
    q: (
      <>
        Auf einen leeren und einen beladenen Einkaufswagen wirkt dieselbe
        resultierende Kraft. Welcher Wagen beschleunigt stärker? Begründe ohne
        Zahlenrechnung.
      </>
    ),
    a: (
      <>
        Der leere Wagen beschleunigt stärker. Nach{' '}
        <InlineMath math="a=F_{\mathrm{res}}/m" /> ist die Beschleunigung bei
        gleicher Kraft umso größer, je kleiner die Masse ist.
      </>
    ),
  },
  {
    q: (
      <>
        Die Masse eines Förderwagens wird bei gleichbleibender Beschleunigung
        verdoppelt. Wie muss sich die resultierende Kraft verändern?
      </>
    ),
    a: (
      <>
        Sie muss ebenfalls verdoppelt werden. Aus{' '}
        <InlineMath math="F_{\mathrm{res}}=m\cdot a" /> folgt bei gleichem{' '}
        <InlineMath math="a" /> eine direkte Proportionalität zwischen Masse und
        resultierender Kraft.
      </>
    ),
  },
  {
    q: (
      <>
        Bei einem E-Bike sind Antriebskraft und Widerstandskraft gleich groß.
        Was geschieht mit seiner Geschwindigkeit auf gerader, ebener Strecke?
      </>
    ),
    a: (
      <>
        Die resultierende Kraft ist null, daher ändert sich die Geschwindigkeit
        nicht. Ein bereits fahrendes E-Bike fährt gleichförmig weiter; aus der
        Ruhe beschleunigt es unter diesen Bedingungen nicht.
      </>
    ),
  },
  {
    q: (
      <>
        Ein Werkzeug wird von der Erde zum Mond gebracht. Was verändert sich:
        seine Masse, seine Gewichtskraft oder beides?
      </>
    ),
    a: (
      <>
        Die Masse bleibt gleich. Die Gewichtskraft wird kleiner, weil der
        Ortsfaktor auf dem Mond kleiner ist. Es gilt{' '}
        <InlineMath math="F_G=m\cdot g" />.
      </>
    ),
  },
]

export const exercise8033: Exercise<DATA> = {
  title: 'Verständnisfragen zur Kraft',
  useCalculator: false,
  duration: 6,
  originalData: { indices: [0, 5, 10] },
  generator: rng => ({
    indices: [0, 5, 10].map(start => rng.randomIntBetween(start, start + 4)),
  }),
  constraint: ({ data }) =>
    Array.isArray(data.indices) &&
    data.indices.length === 3 &&
    data.indices.every(
      (value, i) =>
        Number.isInteger(value) && value >= 5 * i && value < 5 * i + 5,
    ),
  intro: () => null,
  tasks: [0, 1, 2].map(i => ({
    task: ({ data }) => <p>{questions[data.indices[i]].q}</p>,
    solution: ({ data }) => (
      <p>
        <strong>{questions[data.indices[i]].a}</strong>
      </p>
    ),
  })),
}
