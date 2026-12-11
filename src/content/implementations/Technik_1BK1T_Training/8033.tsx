import { Exercise } from '@/data/types'
import { InlineMath } from 'react-katex'

interface DATA {
  indices: number[]
}

const questions = [
  {
    q: <>Wie zeichnest du den Gewichtskraftpfeil an einer hängenden Lampe?</>,
    a: (
      <>
        Setze den Pfeil am Schwerpunkt der Lampe an. Er zeigt senkrecht nach
        unten. Seine Länge gibt im gewählten Maßstab den Betrag der
        Gewichtskraft an.
      </>
    ),
  },
  {
    q: (
      <>
        Woran erkennst du bei einem Kraftpfeil Betrag, Richtung und
        Angriffspunkt? Nenne auch die Einheit der Kraft.
      </>
    ),
    a: (
      <>
        Die Länge gibt im gewählten Maßstab den Betrag an. Die Pfeilspitze zeigt
        die Richtung. Der Pfeil beginnt am Angriffspunkt. Die Einheit ist
        Newton, abgekürzt <InlineMath math="\mathrm N" />.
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
        Beim Bremsen zeigt die Beschleunigung entgegen der Bewegung nach links.
        Nach <InlineMath math="F_{\mathrm{res}}=m\cdot a" /> zeigt auch die
        resultierende Kraft nach links.
      </>
    ),
  },
  {
    q: (
      <>
        Auf einen Wagen wirkt eine doppelt so große resultierende Kraft wie
        zuvor. Seine Masse bleibt gleich. Was passiert mit seiner
        Beschleunigung?
      </>
    ),
    a: (
      <>
        Die Beschleunigung verdoppelt sich. Nach{' '}
        <InlineMath math="a=F_{\mathrm{res}}/m" /> ist sie bei gleicher Masse
        doppelt so groß, wenn die resultierende Kraft doppelt so groß ist.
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
        In welchen Einheiten gibst du die Masse und die Gewichtskraft eines
        Werkzeugkoffers an? Mit welcher Formel berechnest du seine
        Gewichtskraft?
      </>
    ),
    a: (
      <>
        Die Masse gibst du in Kilogramm an, die Gewichtskraft in Newton. Es gilt{' '}
        <InlineMath math="F_G=m\cdot g" />. Dabei ist <InlineMath math="g" />{' '}
        der Ortsfaktor.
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
        Ein voller Werkzeugkoffer hat die doppelte Masse eines leeren
        Werkzeugkoffers. Wie unterscheiden sich ihre Gewichtskräfte am selben
        Ort?
      </>
    ),
    a: (
      <>
        Die Gewichtskraft des vollen Koffers ist doppelt so groß. Am selben Ort
        ist <InlineMath math="g" /> gleich. In{' '}
        <InlineMath math="F_G=m\cdot g" /> wird daher nur die Masse verdoppelt.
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
        In einer Skizze entspricht ein Zentimeter Pfeillänge{' '}
        <InlineMath math="10\,\mathrm N" />. Wie lang zeichnest du einen
        Kraftpfeil für <InlineMath math="20\,\mathrm N" />?
      </>
    ),
    a: (
      <>
        Der Pfeil ist <InlineMath math="2\,\mathrm{cm}" /> lang. Die Kraft von{' '}
        <InlineMath math="20\,\mathrm N" /> ist doppelt so groß wie{' '}
        <InlineMath math="10\,\mathrm N" />, daher ist auch der Pfeil doppelt so
        lang.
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
