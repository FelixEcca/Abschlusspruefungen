import type { Exercise } from '@/data/types'
import { InlineMath } from 'react-katex'

interface DATA {
  indices: number[]
}

const questions = [
  [
    {
      task: 'Eine Feder ist links befestigt. Du ziehst ihr rechtes Ende nach rechts. In welche Richtung wirkt die Kraft der Feder auf deine Hand? Begründe.',
      solution:
        'Die Feder zieht deine Hand nach links. Die Federkraft wirkt zurück zur unbelasteten Lage und damit entgegen der Auslenkung.',
    },
    {
      task: 'Eine Feder ist links befestigt. Du drückst ihr rechtes Ende nach links. In welche Richtung wirkt die Kraft der Feder auf deine Hand? Begründe.',
      solution:
        'Die Feder drückt deine Hand nach rechts. Ihre Kraft wirkt der Stauchung entgegen und zeigt zurück zur unbelasteten Lage.',
    },
    {
      task: 'Eine unbelastete Feder ist 14 cm lang. Nach dem Zusammendrücken ist sie nur noch 11 cm lang. Welche der beiden Längen ist die Auslenkung, oder ist es keine von beiden?',
      solution:
        'Keine von beiden. Die Auslenkung ist der Abstand von der unbelasteten Lage: Die Feder wurde um 3 cm zusammengedrückt.',
    },
    {
      task: (
        <>
          Dieselbe Feder wird zuerst um 2 cm gestreckt und anschließend aus
          ihrer unbelasteten Lage um 2 cm gestaucht. Sind die Federkräfte in
          beiden Fällen gleich? Unterscheide Betrag und Richtung.
        </>
      ),
      solution: (
        <>
          Die Beträge sind gleich, denn in <InlineMath math="F=D\cdot s" /> ist
          die Auslenkung <InlineMath math="s" /> in beiden Fällen 2 cm. Die
          Richtungen sind entgegengesetzt: Beide Kräfte zeigen jeweils zurück
          zur unbelasteten Lage.
        </>
      ),
    },
  ],
  [
    {
      task: 'Eine Feder wird im Hooke’schen Bereich auf die doppelte Auslenkung gedehnt. Wie ändert sich der Betrag der Federkraft? Ändert sich auch die Federkonstante?',
      solution:
        'Der Betrag der Federkraft verdoppelt sich. Die Federkonstante bleibt gleich, weil es dieselbe Feder im Hooke’schen Bereich ist.',
    },
    {
      task: 'Zwei Federn werden gleich weit gedehnt. Für Feder A ist dabei die größere Zugkraft nötig. Welche Feder hat die größere Federkonstante? Begründe.',
      solution:
        'Feder A. Bei gleicher Auslenkung braucht die härtere Feder eine größere Zugkraft, um sie in ihrer Position zu halten.',
    },
    {
      task: 'Zwei Federn werden mit derselben Kraft gedehnt. Feder B verlängert sich weniger als Feder A. Welche ist härter und woran erkennst du das?',
      solution:
        'Feder B ist härter. Bei gleicher Kraft wird sie weniger weit ausgelenkt. Sie hat also die größere Federkonstante.',
    },
    {
      task: 'Bei einer Feder steht „80 N/m“. Welche Größe wird damit angegeben? Was bedeutet sie für den Zusammenhang zwischen Auslenkung und Kraft?',
      solution:
        'Das ist die Federkonstante. Im Hooke’schen Bereich nimmt der Betrag der Federkraft bei jedem zusätzlichen Zentimeter Auslenkung um 0,8 N zu.',
    },
  ],
  [
    {
      task: 'Eine Masse hängt ruhig an einer Feder. Warum bewegt sie sich nicht nach unten, obwohl ihre Gewichtskraft nach unten wirkt?',
      solution:
        'Auf die Masse wirkt auch die Federkraft nach oben. Beide Kräfte sind gleich groß und entgegengesetzt gerichtet. Sie halten sich im Gleichgewicht.',
    },
    {
      task: 'Beim Wiegen mit einer Feder hängt schon ein leerer Becher an ihr. Von welcher Position musst du die zusätzliche Auslenkung beim Einfüllen messen, damit du nur den Inhalt wiegst?',
      solution:
        'Von der Position mit dem leeren Becher. So erfasst du nur die zusätzliche Auslenkung, die durch den Inhalt entsteht.',
    },
    {
      task: 'Eine bekannte Masse verlängert eine Feder im Gleichgewicht um 2 cm. Eine unbekannte Masse verlängert dieselbe Feder um 6 cm. Vergleiche die Massen. Die Feder bleibt im Hooke’schen Bereich.',
      solution:
        'Die unbekannte Masse ist dreimal so groß. Die Auslenkung ist dreimal so groß, also auch der Betrag der Federkraft und damit die Gewichtskraft im Gleichgewicht.',
    },
    {
      task: 'Bei einer Messreihe verlängert dieselbe Feder sich bei zwei gleichen zusätzlichen Belastungen unterschiedlich stark. Passt das zur Erwartung nach dem Hooke’schen Gesetz? Wie könntest du den Befund prüfen?',
      solution:
        'Im Hooke’schen Bereich sollte die Feder sich bei gleichen zusätzlichen Belastungen gleich weit verlängern. Wiederhole die Messungen und prüfe, ob die Abweichung bleibt. Dann passt der Zusammenhang in diesem Bereich womöglich nicht mehr zum Hooke’schen Gesetz.',
    },
  ],
]

export const exercise8036: Exercise<DATA> = {
  title: 'Federkraft verstehen',
  useCalculator: false,
  duration: 7,
  generator: rng => ({
    indices: questions.map(group => rng.randomIntBetween(0, group.length - 1)),
  }),
  intro: () => null,
  tasks: questions.map((group, i) => ({
    task: ({ data }) => <p>{group[data.indices[i]].task}</p>,
    solution: ({ data }) => <p>{group[data.indices[i]].solution}</p>,
  })),
}
