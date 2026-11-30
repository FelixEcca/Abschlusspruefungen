import { Exercise } from '@/data/types'
import { InlineMath } from 'react-katex'

interface DATA {
  indices: number[]
}
const questions = [
  {
    q: (
      <>Was ist der Impuls eines Körpers? Nenne Formel, Einheit und Richtung.</>
    ),
    a: (
      <>
        Es gilt <InlineMath math={'p=m\\cdot v'} />. Die Einheit ist{' '}
        <InlineMath
          math={'\\mathrm{kg}\\,\\frac{\\mathrm m}{\\mathrm s}=\\mathrm{N\\,s}'}
        />
        . Der Impuls zeigt in dieselbe Richtung wie die Geschwindigkeit.
      </>
    ),
  },
  {
    q: (
      <>
        Die Geschwindigkeit eines Wagens wird bei gleicher Masse verdoppelt. Wie
        verändert sich sein Impuls?
      </>
    ),
    a: (
      <>
        Wegen <InlineMath math={'p=m\\cdot v'} /> verdoppelt sich auch der
        Impuls. Eine gleichzeitige Richtungsumkehr ändert zusätzlich sein
        Vorzeichen.
      </>
    ),
  },
  {
    q: (
      <>
        Ein schwerer Wagen und ein leichter Ball können denselben Impulsbetrag
        haben. Wie ist das möglich?
      </>
    ),
    a: (
      <>
        Der leichtere Körper muss sich schneller bewegen. Derselbe Impulsbetrag
        bedeutet nicht dieselbe Geschwindigkeit: <InlineMath math="|v|=|p|/m" />
        .
      </>
    ),
  },
  {
    q: (
      <>
        Zwei gleich schwere Wagen fahren gleich schnell aufeinander zu. Ist
        jeder Impuls null, wenn der Gesamtimpuls null ist?
      </>
    ),
    a: (
      <>
        Nein. Beide Wagen haben einen von null verschiedenen Impuls. Ihre
        Impulse sind gleich groß und entgegengesetzt, daher{' '}
        <InlineMath math="p_1+p_2=0" />. Die Wagen besitzen dennoch
        Bewegungsenergie.
      </>
    ),
  },
  {
    q: (
      <>
        Unter welcher Bedingung bleibt der Gesamtimpuls eines Systems erhalten?
      </>
    ),
    a: (
      <>
        Wenn der äußere Kraftstoß auf das betrachtete System null ist. Beim
        kurzen Stoß werden äußere Kräfte oft vernachlässigt. Dann gilt{' '}
        <InlineMath math={'p_{\\mathrm{ges,vor}}=p_{\\mathrm{ges,nach}}'} />.
      </>
    ),
  },
  {
    q: (
      <>
        Was bleibt bei einem ideal elastischen Stoß erhalten: Gesamtimpuls,
        gesamte Bewegungsenergie oder beides?
      </>
    ),
    a: (
      <>
        Beides bleibt erhalten, wenn äußere Kraftstöße vernachlässigbar sind.
        Die Impulse und Bewegungsenergien der einzelnen Körper können sich
        ändern.
      </>
    ),
  },
  {
    q: <>Bleiben Körper bei jedem unelastischen Stoß zusammen?</>,
    a: (
      <>
        Nein. Bei einem unelastischen Stoß wird ein Teil der Bewegungsenergie in
        andere Energieformen umgewandelt. Nur beim vollständig unelastischen
        Stoß bleiben die Körper zusammen und haben danach dieselbe
        Geschwindigkeit.
      </>
    ),
  },
  {
    q: (
      <>
        Zwei Wagen bleiben nach einem Stoß zusammen. Ist dabei Impuls verloren
        gegangen?
      </>
    ),
    a: (
      <>
        Nein, bei vernachlässigbaren äußeren Kraftstößen bleibt der Gesamtimpuls
        erhalten. Ein Teil der Bewegungsenergie wird etwa in Verformung, Wärme
        und Schall umgewandelt.
      </>
    ),
  },
  {
    q: (
      <>
        Eine Person auf einem Rollbrett wirft einen Ball nach rechts. In welche
        Richtung bewegt sie sich, wenn vorher alles ruhte?
      </>
    ),
    a: (
      <>
        Nach links. Aus <InlineMath math={"0=p_1'+p_2'"} /> folgt, dass beide
        Endimpulse gleich groß und entgegengesetzt gerichtet sind.
      </>
    ),
  },
  {
    q: (
      <>
        Zwei unterschiedlich schwere Wagen stoßen sich aus der Ruhe ab. Haben
        sie danach gleich große Geschwindigkeiten?
      </>
    ),
    a: (
      <>
        Nein. Ihre Impulsbeträge sind gleich groß, nicht ihre
        Geschwindigkeitsbeträge. Der leichtere Wagen bewegt sich schneller:{' '}
        <InlineMath math={"m_1|v_1'|=m_2|v_2'|"} />.
      </>
    ),
  },
  {
    q: (
      <>
        Ein Wagen stößt elastisch zentral gegen einen gleich schweren ruhenden
        Wagen. Welcher Wagen bewegt sich danach?
      </>
    ),
    a: (
      <>
        Die Geschwindigkeiten werden vertauscht. Der zuerst bewegte Wagen bleibt
        stehen, der zweite übernimmt seine Geschwindigkeit. Das gilt für den
        idealen eindimensionalen elastischen Stoß.
      </>
    ),
  },
  {
    q: (
      <>
        Ein Ball prallt an einer Wand zurück. Ist der Impuls des Balls allein
        erhalten?
      </>
    ),
    a: (
      <>
        Nein. Die Wand übt einen äußeren Kraftstoß auf den Ball aus. Für das
        größere System aus Ball, Wand und Erde kann der Gesamtimpuls erhalten
        sein.
      </>
    ),
  },
  {
    q: (
      <>
        Warum heben sich die beiden gleich großen Wechselwirkungskräfte beim
        Stoß nicht am einzelnen Wagen auf?
      </>
    ),
    a: (
      <>
        Sie greifen an verschiedenen Körpern an. Jede Kraft ändert den Impuls
        ihres Körpers. Innerhalb des Gesamtsystems sind die beiden
        Impulsänderungen entgegengesetzt.
      </>
    ),
  },
  {
    q: (
      <>
        Darf eine negative Geschwindigkeit in einer Stoßaufgabe einfach durch
        ihren Betrag ersetzt werden?
      </>
    ),
    a: (
      <>
        Nein. Das Vorzeichen beschreibt die Richtung. Ohne Vorzeichen würden
        entgegengesetzte Impulse fälschlich addiert, statt sich teilweise oder
        ganz aufzuheben.
      </>
    ),
  },
]

export const exercise6003: Exercise<DATA> = {
  title: 'Verständnisfragen zum Impuls',
  source: 'Impuls',
  useCalculator: false,
  duration: 6,
  originalData: { indices: [0, 4, 7] },
  generator: rng => ({
    indices: rng.shuffleArray(questions.map((_, i) => i)).slice(0, 3),
  }),
  constraint: ({ data }) =>
    data.indices.length === 3 &&
    new Set(data.indices).size === 3 &&
    data.indices.every(
      i => Number.isInteger(i) && i >= 0 && i < questions.length,
    ),
  intro: () => null,
  tasks: [0, 1, 2].map(i => ({
    task: ({ data }) => <p>{questions[data.indices[i]].q}</p>,
    solution: ({ data }) => <p>{questions[data.indices[i]].a}</p>,
  })),
}
