import type { StudioBrief } from './draft'
import type { StudioBlock, StudioPlan, StudioTemplate } from './parametric'

const paragraph = (value: string): StudioBlock => ({
  kind: 'paragraph',
  content: [{ kind: 'text', value }],
})
const material = (...blocks: StudioBlock[]): StudioTemplate => ({
  blocks,
  diagram: null,
})

export function parametricStudioDemo(
  kind: StudioBrief['kind'],
  topic: string,
): { brief: StudioBrief; draft: StudioPlan } {
  const brief: StudioBrief = {
    school: 'TG11',
    subject: 4,
    kind,
    year: kind === 'exam' ? 2023 : null,
    topic: kind === 'training' ? topic : '',
    title: 'Geschwindigkeit aus Tabelle und Diagramm',
    useCalculator: true,
    parts: [
      'Bestimme die Geschwindigkeit aus der Tabelle.',
      'Bestimme die Geschwindigkeit aus dem Diagramm.',
    ],
    variation:
      'Wechsle die Ausgangsorte, Geschwindigkeiten, Zeitabstände und den Kontext.',
    conditions: 'Gleichförmige Bewegung. Für die Rechnung gut ablesbare Werte.',
    visuals: 'Wertetabelle in a), Weg-Zeit-Diagramm in b).',
  }
  const draft: StudioPlan = {
    title: brief.title,
    duration: 10,
    parameters: [
      { kind: 'choice', name: 'tableV', values: [1.5, 2, 2.5, 3, 4, 5, 6] },
      { kind: 'choice', name: 'tableX0', values: [0, 2, 5, 10] },
      { kind: 'integer', name: 'tableStep', min: 2, max: 5, step: 1 },
      {
        kind: 'choice',
        name: 'context',
        values: [
          'Ein Lieferroboter',
          'Eine Radfahrerin',
          'Ein Modellzug',
          'Ein Modellauto',
        ],
      },
      {
        kind: 'group',
        names: ['chartV', 'chartXStep', 'chartYStep'],
        rows: [
          [1.5, 2, 3],
          [2, 2, 4],
          [2, 3, 6],
          [3, 2, 6],
        ],
      },
      { kind: 'integer', name: 'chartIntervals', min: 4, max: 6, step: 1 },
      { kind: 'integer', name: 'chartOffset', min: 0, max: 1, step: 1 },
    ],
    calculations: [
      { name: 't2', op: 'mul', args: ['tableStep', 2] },
      { name: 't3', op: 'mul', args: ['tableStep', 3] },
      { name: 'dx', op: 'mul', args: ['tableV', 'tableStep'] },
      { name: 'x1', op: 'add', args: ['tableX0', 'dx'] },
      { name: 'x2', op: 'add', args: ['x1', 'dx'] },
      { name: 'x3', op: 'add', args: ['x2', 'dx'] },
      { name: 'chartX0', op: 'mul', args: ['chartYStep', 'chartOffset'] },
      { name: 'chartTMax', op: 'mul', args: ['chartXStep', 'chartIntervals'] },
      { name: 'chartDistance', op: 'mul', args: ['chartV', 'chartTMax'] },
      { name: 'chartEnd', op: 'add', args: ['chartX0', 'chartDistance'] },
    ],
    constraints: [
      { op: '>', left: 'tableStep', right: 0 },
      { op: '>', left: 'chartTMax', right: 0 },
    ],
    original:
      kind === 'exam'
        ? [
            { name: 'tableV', value: 3 },
            { name: 'tableX0', value: 5 },
            { name: 'tableStep', value: 4 },
            { name: 'context', value: 'Ein Modellzug' },
            { name: 'chartV', value: 2 },
            { name: 'chartXStep', value: 2 },
            { name: 'chartYStep', value: 4 },
            { name: 'chartIntervals', value: 5 },
            { name: 'chartOffset', value: 1 },
          ]
        : null,
    intro: material(
      paragraph('Es werden zwei gleichförmige Bewegungen untersucht.'),
    ),
    parts: [
      {
        points: 3,
        duration: 5,
        question: material(
          {
            kind: 'paragraph',
            content: [
              { kind: 'text', value: 'Bestimme die Geschwindigkeit ' },
              { kind: 'inlineMath', value: 'v' },
              { kind: 'text', value: ' aus der Tabelle.' },
            ],
          },
          {
            kind: 'table',
            headers: ['Zeit in s', '0', '{{tableStep}}', '{{t2}}', '{{t3}}'],
            rows: [['Ort in m', '{{tableX0}}', '{{x1}}', '{{x2}}', '{{x3}}']],
          },
        ),
        solution: material(
          paragraph(
            'Die Geschwindigkeit ist der Quotient aus Ortsänderung und Zeitspanne.',
          ),
          {
            kind: 'blockMath',
            math: String.raw`v = \frac{\Delta x}{\Delta t} = \frac{({{x1}} - {{tableX0}})\,\mathrm{m}}{{{tableStep}}\,\mathrm{s}} = {{tableV}}\,\mathrm{m/s}`,
          },
        ),
      },
      {
        points: 3,
        duration: 5,
        question: {
          blocks: [
            paragraph(
              '{{context}} bewegt sich gleichförmig. Bestimme die Geschwindigkeit aus dem Diagramm.',
            ),
          ],
          diagram: {
            caption: 'Ort-Zeit-Diagramm',
            xLabel: 'Zeit t (s)',
            yLabel: 'Ort x (m)',
            xMin: 0,
            xMax: 'chartTMax',
            yMin: 0,
            yMax: 'chartEnd',
            xStep: 'chartXStep',
            yStep: 'chartYStep',
            series: [
              {
                label: '',
                kind: 'line',
                points: [
                  { x: 0, y: 'chartX0' },
                  { x: 'chartTMax', y: 'chartEnd' },
                ],
              },
            ],
          },
        },
        solution: material(
          paragraph(
            'Wähle die beiden Gitterpunkte am Anfang und Ende der Geraden.',
          ),
          {
            kind: 'blockMath',
            math: String.raw`v = \frac{({{chartEnd}} - {{chartX0}})\,\mathrm{m}}{({{chartTMax}} - 0)\,\mathrm{s}} = {{chartV}}\,\mathrm{m/s}`,
          },
        ),
      },
    ],
    reviewNotes:
      kind === 'exam'
        ? ['Fiktive Beispielprüfung. „Original“ zeigt Demo-Daten.']
        : [],
  }
  return { brief, draft }
}
