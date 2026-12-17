import type { Exercise } from '@/data/types'

interface DATA {
  indices: number[]
}

const questions = [
  [
    {
      task: 'Ein Lieferwagen fährt an. Eine Kiste steht auf der Ladefläche und rutscht nicht. Welche Reibungsart verhindert das Rutschen?',
      solution:
        'Haftreibung. Ladefläche und Kiste bewegen sich an der Kontaktstelle nicht gegeneinander. Die Haftreibung beschleunigt die Kiste mit dem Wagen.',
    },
    {
      task: 'Ein Klotz wird leicht nach rechts gezogen und bleibt stehen. Welche Reibungsart wirkt, und in welche Richtung zeigt die Reibungskraft auf den Klotz?',
      solution:
        'Haftreibung wirkt nach links. Sie gleicht die waagerechte Zugkraft aus, solange der Klotz nicht losrutscht.',
    },
    {
      task: 'Ein Schlitten gleitet nach rechts über ebenen Schnee. Welche Reibungsart liegt vor? In welche Richtung wirkt diese Kraft auf den Schlitten?',
      solution:
        'Gleitreibung. Sie wirkt nach links, also entgegen der Gleitbewegung des Schlittens auf dem Schnee.',
    },
    {
      task: 'Du schiebst einen Radiergummi über ein Blatt Papier. Welche Reibungsart tritt an der Kontaktstelle auf? Begründe.',
      solution:
        'Gleitreibung, weil der Radiergummi über das Papier gleitet. Die Flächen bewegen sich gegeneinander.',
    },
    {
      task: 'Ein Einkaufswagen rollt ohne zu rutschen über den Boden und wird nach dem Anschieben langsamer. Welche Reibungsart am Boden spielt dabei eine Rolle?',
      solution:
        'Rollreibung. Die Räder rollen auf dem Boden, statt darüber zu gleiten. Auch an den Achsen kann Reibung auftreten.',
    },
  ],
  [
    {
      task: 'Im Versuch wird ein Holzklotz erst auf seiner breiten, dann auf seiner schmalen Seite gleichförmig über dieselbe Unterlage gezogen. Beide Seiten bestehen aus demselben Material. Was erwartest du am Kraftmesser?',
      solution:
        'Die Zugkraft ist ungefähr gleich. Im einfachen Gleitreibungsmodell ändert allein die Größe der Auflagefläche die Reibungskraft nicht, solange Normalkraft und Materialpaarung gleich bleiben.',
    },
    {
      task: 'Auf dem Holzklotz liegt beim zweiten Versuch ein Zusatzgewicht. Unterlage und Auflagefläche bleiben gleich. Wie ändert sich die benötigte Zugkraft beim gleichförmigen Weiterziehen? Begründe.',
      solution:
        'Sie wird größer. Durch das Zusatzgewicht drückt der Klotz stärker auf die Unterlage. Die Normalkraft und damit die Gleitreibungskraft steigen.',
    },
    {
      task: 'Du willst prüfen, ob eine andere Unterlage die Gleitreibung verändert. Was änderst du und was lässt du bei beiden Messungen gleich?',
      solution:
        'Wechsle nur die Unterlage. Verwende denselben Klotz, dieselbe Klotzseite und dieselbe Belastung. Ziehe waagerecht und jeweils mit ungefähr derselben gleichbleibenden Geschwindigkeit. Vergleiche die Zugkräfte beim Gleiten.',
    },
    {
      task: 'Ein Holzklotz wird einmal direkt über die Unterlage und einmal auf Rundstäben gezogen. Was erwartest du beim gleichförmigen Ziehen, wenn die Stäbe ohne zu rutschen rollen?',
      solution:
        'Auf den Rundstäben ist meist eine kleinere Zugkraft nötig. Statt Gleitreibung wirkt im Wesentlichen Rollreibung, die in diesem Aufbau geringer ist.',
    },
    {
      task: 'Der Kraftmesser zeigt beim Losgleiten eines Klotzes mehr an als kurz darauf beim gleichförmigen Weiterziehen. Was sagen die beiden Werte über die Reibung aus?',
      solution:
        'Der Wert unmittelbar vor dem Losgleiten entspricht etwa der maximalen Haftreibungskraft. Beim gleichförmigen Weiterziehen misst man den Betrag der Gleitreibungskraft. Sie ist hier kleiner.',
    },
  ],
  [
    {
      task: 'Du ziehst eine Kiste waagerecht mit gleichbleibender Geschwindigkeit. Jemand sagt: „Damit die Kiste nach vorne fährt, muss die Zugkraft größer als die Gleitreibungskraft sein.“ Beurteile die Aussage.',
      solution:
        'Die Aussage ist falsch. Bei gleichbleibender Geschwindigkeit ist die resultierende Kraft null. Die Zugkraft und die Gleitreibungskraft sind betragsgleich und wirken entgegengesetzt.',
    },
    {
      task: 'Jemand behauptet: „Reibung stört immer.“ Beurteile die Aussage am Beispiel des Loslaufens auf glattem Eis.',
      solution:
        'Reibung ist hier nützlich: Der Schuh drückt den Boden nach hinten, und die Haftreibungskraft des Bodens wirkt auf den Schuh nach vorne. Ist sie zu klein, rutscht der Schuh weg und das Loslaufen fällt schwer.',
    },
    {
      task: 'Eine Auflage aus Gummi soll verhindern, dass ein Werkstück auf der Werkbank verrutscht. Welche Reibungsart ist wichtig, und was soll die Auflage verändern?',
      solution:
        'Entscheidend ist die Haftreibung. Die Auflage soll die maximal mögliche Haftreibungskraft erhöhen, damit eine größere seitliche Kraft nötig ist, um das Werkstück zu verschieben.',
    },
    {
      task: 'Zwei gleich schwere Kisten werden auf den Böden A und B gleichförmig gezogen. Sie haben dieselbe Auflagefläche und bestehen aus demselben Material. Auf Boden B ist eine kleinere waagerechte Zugkraft nötig. Was folgt für den Gleitreibungskoeffizienten?',
      solution:
        'Für die Kombination mit Boden B ist der Gleitreibungskoeffizient kleiner. Die Normalkraft ist gleich, aber die kleinere Zugkraft zeigt eine kleinere Gleitreibungskraft an.',
    },
  ],
]

export const exercise8038: Exercise<DATA> = {
  title: 'Reibungskraft verstehen',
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
