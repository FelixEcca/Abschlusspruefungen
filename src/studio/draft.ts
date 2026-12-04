export const MAX_PARTS = 12
export const MAX_ATTACHMENTS = 4
export const MAX_ATTACHMENT_BYTES = 3_500_000
export const MAX_STUDIO_ID_LENGTH = String(Number.MAX_SAFE_INTEGER).length
export const uploadTypes = [
  'application/pdf',
  'image/png',
  'image/jpeg',
  'image/webp',
] as const

export interface StudioBrief {
  school: string
  subject: number
  kind: 'training' | 'exam'
  year: number | null
  topic: string
  title: string
  useCalculator: boolean
  parts: string[]
  variation: string
  conditions: string
  visuals: string
}

export interface StudioDiagram {
  caption: string
  xLabel: string
  yLabel: string
  xMin: number
  xMax: number
  yMin: number
  yMax: number
  xStep: number
  yStep: number
  series: {
    label: string
    kind: 'line' | 'scatter' | 'bars'
    points: { x: number; y: number }[]
  }[]
}

export interface StudioContent {
  markdown: string
  diagram: StudioDiagram | null
}

export interface StudioVariant {
  intro: StudioContent
  parts: { question: StudioContent; solution: StudioContent }[]
}

export interface StudioDraft {
  title: string
  duration: number
  partPoints: (number | null)[]
  variants: StudioVariant[]
  original: StudioVariant | null
  reviewNotes: string[]
}

function isStudioId(value: number) {
  return Number.isSafeInteger(value) && value > 0
}

export function parseStudioId(value: unknown): number | null {
  if (
    typeof value !== 'string' ||
    value.length > MAX_STUDIO_ID_LENGTH ||
    !/^[1-9][0-9]*$/.test(value)
  )
    return null

  const id = Number(value)
  return isStudioId(id) ? id : null
}

export function studioSource(brief: StudioBrief, subject: string) {
  return brief.kind === 'exam'
    ? `${brief.school} ${subject} ${brief.year}`
    : `[${brief.topic}]`
}

const str = { type: 'string' }
const num = { type: 'number' }
const array = (items: object) => ({ type: 'array', items })
const nullable = (schema: object) => ({ anyOf: [schema, { type: 'null' }] })
const object = (properties: Record<string, object>) => ({
  type: 'object',
  properties,
  required: Object.keys(properties),
  additionalProperties: false,
})
const diagram = object({
  caption: str,
  xLabel: str,
  yLabel: str,
  xMin: num,
  xMax: num,
  yMin: num,
  yMax: num,
  xStep: num,
  yStep: num,
  series: array(
    object({
      label: str,
      kind: { type: 'string', enum: ['line', 'scatter', 'bars'] },
      points: array(object({ x: num, y: num })),
    }),
  ),
})
const content = object({ markdown: str, diagram: nullable(diagram) })
const variant = object({
  intro: content,
  parts: array(object({ question: content, solution: content })),
})

export const studioDraftSchema = object({
  title: str,
  duration: { type: 'integer' },
  partPoints: array(nullable(num)),
  variants: array(variant),
  original: nullable(variant),
  reviewNotes: array(str),
})

const isObject = (value: unknown): value is Record<string, unknown> =>
  value !== null && typeof value === 'object' && !Array.isArray(value)
const hasShape = (
  value: unknown,
  keys: string[],
): value is Record<string, unknown> =>
  isObject(value) &&
  Object.keys(value).length === keys.length &&
  keys.every(key => Object.prototype.hasOwnProperty.call(value, key))
const isText = (
  value: unknown,
  max: number,
  required = false,
): value is string =>
  typeof value === 'string' &&
  value.length <= max &&
  (!required || value.trim().length > 0)
const isNumber = (value: unknown, min: number, max: number): value is number =>
  typeof value === 'number' &&
  Number.isFinite(value) &&
  value >= min &&
  value <= max

export function isStudioBrief(value: unknown): value is StudioBrief {
  return (
    hasShape(value, [
      'school',
      'subject',
      'kind',
      'year',
      'topic',
      'title',
      'useCalculator',
      'parts',
      'variation',
      'conditions',
      'visuals',
    ]) &&
    isText(value.school, 40, true) &&
    isNumber(value.subject, 1, 1000) &&
    Number.isInteger(value.subject) &&
    typeof value.useCalculator === 'boolean' &&
    (value.kind === 'exam'
      ? isNumber(value.year, 1900, 2100) &&
        Number.isInteger(value.year) &&
        value.topic === ''
      : value.kind === 'training' &&
        value.year === null &&
        isText(value.topic, 200, true)) &&
    isText(value.title, 120, true) &&
    Array.isArray(value.parts) &&
    value.parts.length >= 1 &&
    value.parts.length <= MAX_PARTS &&
    value.parts.every(part => isText(part, 2400)) &&
    isText(value.variation, 2400) &&
    isText(value.conditions, 2400) &&
    isText(value.visuals, 2400)
  )
}

export function isStudioDiagram(value: unknown): value is StudioDiagram {
  if (!hasShape(value, diagram.required)) return false
  const { xMin, xMax, yMin, yMax, xStep, yStep, series } = value
  return (
    isText(value.caption, 240, true) &&
    isText(value.xLabel, 28, true) &&
    isText(value.yLabel, 28, true) &&
    isNumber(xMin, -1e9, 1e9) &&
    isNumber(xMax, -1e9, 1e9) &&
    xMin < xMax &&
    isNumber(yMin, -1e9, 1e9) &&
    isNumber(yMax, -1e9, 1e9) &&
    yMin < yMax &&
    isNumber(xStep, 1e-6, xMax - xMin) &&
    (xMax - xMin) / xStep <= 12.001 &&
    isNumber(yStep, 1e-6, yMax - yMin) &&
    (yMax - yMin) / yStep <= 12.001 &&
    Array.isArray(series) &&
    series.length >= 1 &&
    series.length <= 4 &&
    series.every(
      entry =>
        hasShape(entry, ['label', 'kind', 'points']) &&
        isText(entry.label, 48, series.length > 1) &&
        Array.isArray(entry.points) &&
        entry.points.length >= (entry.kind === 'line' ? 2 : 1) &&
        entry.points.length <= 100 &&
        (entry.kind === 'line' ||
          entry.kind === 'scatter' ||
          (entry.kind === 'bars' &&
            series.length === 1 &&
            yMin <= 0 &&
            yMax >= 0)) &&
        entry.points.every(
          point =>
            hasShape(point, ['x', 'y']) &&
            isNumber(point.x, xMin, xMax) &&
            isNumber(point.y, yMin, yMax),
        ),
    )
  )
}

function isContent(value: unknown, required: boolean): value is StudioContent {
  return (
    hasShape(value, content.required) &&
    isText(value.markdown, 3800) &&
    (value.diagram === null || isStudioDiagram(value.diagram)) &&
    (!required || !!value.markdown.trim() || value.diagram !== null)
  )
}

function isVariant(value: unknown, partCount: number): value is StudioVariant {
  return (
    hasShape(value, variant.required) &&
    isContent(value.intro, false) &&
    Array.isArray(value.parts) &&
    value.parts.length === partCount &&
    value.parts.every(
      part =>
        hasShape(part, ['question', 'solution']) &&
        isContent(part.question, true) &&
        isContent(part.solution, true),
    )
  )
}

export function variantQuestionKey(variant: StudioVariant) {
  const key = ({ markdown, diagram }: StudioContent) => ({
    text: markdown.replace(/\s+/g, ' ').trim(),
    diagram: diagram && {
      axes: [
        diagram.xLabel,
        diagram.yLabel,
        diagram.xMin,
        diagram.xMax,
        diagram.yMin,
        diagram.yMax,
        diagram.xStep,
        diagram.yStep,
      ],
      series: diagram.series.map(({ kind, points }) => [
        kind,
        points.map(({ x, y }) => [x, y]),
      ]),
    },
  })
  return JSON.stringify([
    key(variant.intro),
    ...variant.parts.map(part => key(part.question)),
  ])
}

export function isStudioDraft(
  value: unknown,
  brief: Pick<StudioBrief, 'kind' | 'parts'>,
): value is StudioDraft {
  const count = brief.parts.length
  if (
    !hasShape(value, studioDraftSchema.required) ||
    !isText(value.title, 120, true) ||
    !isNumber(value.duration, 1, 240) ||
    !Number.isInteger(value.duration) ||
    !Array.isArray(value.partPoints) ||
    value.partPoints.length !== count ||
    !value.partPoints.every(
      points => points === null || isNumber(points, 0, 100),
    ) ||
    !Array.isArray(value.reviewNotes) ||
    value.reviewNotes.length > 6 ||
    !value.reviewNotes.every(note => isText(note, 500, true)) ||
    !Array.isArray(value.variants) ||
    value.variants.length < 4 ||
    value.variants.length > 8 ||
    !value.variants.every(variant => isVariant(variant, count))
  )
    return false

  const keys = new Set(value.variants.map(variantQuestionKey))
  if (keys.size !== value.variants.length) return false
  if (value.original === null) return true
  return (
    brief.kind === 'exam' &&
    isVariant(value.original, count) &&
    !keys.has(variantQuestionKey(value.original))
  )
}

export function exportStudioTsx(
  id: number,
  draft: StudioDraft,
  brief: StudioBrief,
  source: string,
) {
  if (!isStudioId(id)) throw new Error('Ungültige Aufgaben-ID')

  const literal = (value: unknown) =>
    JSON.stringify(value, null, 2)
      .replace(/\u2028/g, '\\u2028')
      .replace(/\u2029/g, '\\u2029')
  // Only JSON values enter the source. Provider output is never interpreted as code.
  return {
    filename: `${id}.tsx`,
    source: [
      "import { buildStudioExercise } from '@/studio/exercise'",
      "import type { StudioDraft } from '@/studio/draft'",
      '',
      `const draft: StudioDraft = ${literal({ ...draft, reviewNotes: [] })}`,
      '',
      `export const exercise${id} = buildStudioExercise(draft, ${literal({
        source,
        useCalculator: brief.useCalculator,
      })})`,
      '',
    ].join('\n'),
  }
}
