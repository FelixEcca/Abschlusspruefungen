import type {
  StudioBrief,
  StudioContent,
  StudioDraft,
  StudioVariant,
} from './draft'

const text = (markdown: string): StudioContent => ({ markdown, diagram: null })

function motion(name: string, duration: number, speed: number): StudioVariant {
  const distance = duration * speed
  return {
    intro: {
      markdown: `${name} bewegt sich gleichförmig. Das Schaubild zeigt den zurückgelegten Weg.`,
      diagram: {
        caption: 'Weg-Zeit-Diagramm einer gleichförmigen Bewegung',
        xLabel: 'Zeit t (s)',
        yLabel: 'Weg s (m)',
        xMin: 0,
        xMax: duration,
        yMin: 0,
        yMax: distance,
        xStep: duration / 4,
        yStep: distance / 4,
        series: [
          {
            label: '',
            kind: 'line',
            points: [
              { x: 0, y: 0 },
              { x: duration, y: distance },
            ],
          },
        ],
      },
    },
    parts: [
      {
        question: text(
          `Lies ab, wie weit sich das Objekt in ${duration} s bewegt.`,
        ),
        solution: text(
          `Bei \\(t = ${duration}\\,\\mathrm{s}\\) liest man \\(s = ${distance}\\,\\mathrm{m}\\) ab.`,
        ),
      },
      {
        question: text('Berechne die Geschwindigkeit in m/s.'),
        solution: text(
          'Die Geschwindigkeit ist der Quotient aus Weg und Zeit.\n\n' +
            `$$v = \\frac{s}{t} = \\frac{${distance}\\,\\mathrm{m}}{${duration}\\,\\mathrm{s}} = ${speed}\\,\\mathrm{m/s}$$`,
        ),
      },
    ],
  }
}

export function studioDemo(
  kind: StudioBrief['kind'],
  topic: string,
): { brief: StudioBrief; draft: StudioDraft } {
  return {
    brief: {
      school: 'TG11',
      subject: 4,
      kind,
      year: kind === 'exam' ? 2023 : null,
      topic: kind === 'training' ? topic : '',
      title: 'Geschwindigkeit aus einem Weg-Zeit-Diagramm',
      useCalculator: true,
      parts: [
        'Lies den zurückgelegten Weg am Ende der Bewegung ab.',
        'Berechne die Geschwindigkeit in m/s.',
      ],
      variation: 'Wechsle den Kontext, die Dauer und die Geschwindigkeit.',
      conditions: 'Nur gleichförmige Bewegungen. Keine Umrechnung in km/h.',
      visuals: 'Ein Weg-Zeit-Diagramm für Teilaufgabe a).',
    },
    draft: {
      title: 'Geschwindigkeit aus einem Weg-Zeit-Diagramm',
      duration: 5,
      partPoints: [1, 2],
      variants: [
        motion('Ein Lieferroboter', 8, 2),
        motion('Eine Radfahrerin', 12, 4),
        motion('Ein Förderband', 16, 1),
        motion('Ein Modellauto', 4, 3),
      ],
      original: kind === 'exam' ? motion('Ein Modellzug', 20, 1) : null,
      reviewNotes:
        kind === 'exam'
          ? [
              'Fiktive Beispielprüfung. „Original“ zeigt Demo-Daten, keine veröffentlichte Prüfung.',
            ]
          : [],
    },
  }
}
