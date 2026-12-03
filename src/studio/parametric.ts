import type { Rng } from '@/helper/rng'
import { isStudioDiagram, type StudioBrief, type StudioDiagram } from './draft'
import { comparisons, operations } from './operations'

type Value = number | string
export type StudioParameters = Record<string, Value>
export type NumericRef = number | string
export type Parameter =
  | { kind: 'integer'; name: string; min: number; max: number; step: number }
  | { kind: 'choice'; name: string; values: Value[] }
  | { kind: 'group'; names: string[]; rows: Value[][] }

export const diagramDimensions = [
  'xMin',
  'xMax',
  'yMin',
  'yMax',
  'xStep',
  'yStep',
] as const
export type DiagramTemplate = Omit<
  StudioDiagram,
  (typeof diagramDimensions)[number] | 'series'
> &
  Record<(typeof diagramDimensions)[number], NumericRef> & {
    series: (Omit<StudioDiagram['series'][number], 'points'> & {
      points: { x: NumericRef; y: NumericRef }[]
    })[]
  }
export type StudioInline = {
  kind: 'text' | 'strong' | 'inlineMath'
  value: string
}
export type StudioBlock =
  | { kind: 'paragraph'; content: StudioInline[] }
  | { kind: 'blockMath'; math: string }
  | { kind: 'table'; headers: string[]; rows: string[][] }
export interface StudioTemplate {
  blocks: StudioBlock[]
  diagram: DiagramTemplate | null
}
export interface StudioPlan {
  title: string
  duration: number
  parameters: Parameter[]
  calculations: {
    name: string
    op: keyof typeof operations
    args: NumericRef[]
  }[]
  constraints: {
    op: keyof typeof comparisons
    left: NumericRef
    right: NumericRef
  }[]
  original: { name: string; value: Value }[] | null
  intro: StudioTemplate
  parts: {
    points: number | null
    duration: number | null
    question: StudioTemplate
    solution: StudioTemplate
  }[]
  reviewNotes: string[]
}

const str = { type: 'string' }
const num = { type: 'number' }
const int = { type: 'integer' }
const val = { anyOf: [num, str] }
const array = (items: object) => ({ type: 'array', items })
const nullable = (schema: object) => ({ anyOf: [schema, { type: 'null' }] })
const choice = (values: string[]) => ({ type: 'string', enum: values })
const shape = (properties: Record<string, object>) => ({
  type: 'object',
  properties,
  required: Object.keys(properties),
  additionalProperties: false,
})
const vector = shape({ x: val, y: val })
const series = shape({
  label: str,
  kind: choice(['line', 'scatter', 'bars']),
  points: array(vector),
})
const chart = shape({
  caption: str,
  xLabel: str,
  yLabel: str,
  xMin: val,
  xMax: val,
  yMin: val,
  yMax: val,
  xStep: val,
  yStep: val,
  series: array(series),
})
const inline = shape({
  kind: choice(['text', 'strong', 'inlineMath']),
  value: str,
})
const paragraph = shape({
  kind: choice(['paragraph']),
  content: array(inline),
})
const blockMath = shape({ kind: choice(['blockMath']), math: str })
const table = shape({
  kind: choice(['table']),
  headers: array(str),
  rows: array(array(str)),
})
const content = shape({
  blocks: array({ anyOf: [paragraph, blockMath, table] }),
  diagram: nullable(chart),
})
const integer = shape({
  kind: choice(['integer']),
  name: str,
  min: int,
  max: int,
  step: int,
})
const selection = shape({
  kind: choice(['choice']),
  name: str,
  values: array(val),
})
const group = shape({
  kind: choice(['group']),
  names: array(str),
  rows: array(array(val)),
})
const calculation = shape({
  name: str,
  op: choice(Object.keys(operations)),
  args: array(val),
})
const comparison = shape({
  op: choice(Object.keys(comparisons)),
  left: val,
  right: val,
})
const originalValue = shape({ name: str, value: val })
const part = shape({
  points: nullable(num),
  duration: nullable(int),
  question: content,
  solution: content,
})

export const studioPlanSchema = shape({
  title: str,
  duration: int,
  parameters: array({ anyOf: [integer, selection, group] }),
  calculations: array(calculation),
  constraints: array(comparison),
  original: nullable(array(originalValue)),
  intro: content,
  parts: array(part),
  reviewNotes: array(str),
})

const record = (
  value: unknown,
  keys: string[],
): value is Record<string, unknown> =>
  value !== null &&
  typeof value === 'object' &&
  !Array.isArray(value) &&
  Object.keys(value).length === keys.length &&
  keys.every(key => Object.prototype.hasOwnProperty.call(value, key))
const text = (value: unknown, max: number, required = false): value is string =>
  typeof value === 'string' &&
  value.length <= max &&
  (!required || value.trim().length > 0)
const number = (value: unknown, min = -1e12, max = 1e12): value is number =>
  typeof value === 'number' &&
  Number.isFinite(value) &&
  value >= min &&
  value <= max
const items = (value: unknown, min: number, max: number): value is unknown[] =>
  Array.isArray(value) && value.length >= min && value.length <= max
const validName = (value: unknown): value is string =>
  typeof value === 'string' &&
  /^[a-zA-Z][a-zA-Z0-9_]{0,31}$/.test(value) &&
  !Object.prototype.hasOwnProperty.call(Object.prototype, value)
export const studioToken = /\{\{([a-zA-Z][a-zA-Z0-9_]*)\}\}/g
type Fields = Map<string, 'number' | 'string'>

function register(fields: Fields, name: unknown, type: 'number' | 'string') {
  if (!validName(name) || fields.has(name)) return false
  fields.set(name, type)
  return true
}

function registerChoices(fields: Fields, name: unknown, values: unknown[]) {
  const type = values.every(value => number(value))
    ? 'number'
    : values.every(value => text(value, 200, true))
      ? 'string'
      : null
  return type !== null && register(fields, name, type)
}

function validateParameter(value: unknown, fields: Fields) {
  if (record(value, integer.required) && value.kind === 'integer') {
    const { min, max, step } = value
    return (
      number(min, -1e9, 1e9) &&
      number(max, -1e9, 1e9) &&
      number(step, 1, 1e9) &&
      [min, max, step].every(Number.isInteger) &&
      min <= max &&
      (max - min) % step === 0 &&
      register(fields, value.name, 'number')
    )
  }
  if (record(value, selection.required) && value.kind === 'choice')
    return (
      items(value.values, 1, 40) &&
      registerChoices(fields, value.name, value.values)
    )
  if (record(value, group.required) && value.kind === 'group') {
    const { names, rows } = value
    if (
      !items(names, 2, 8) ||
      !items(rows, 1, 30) ||
      !rows.every(
        (row): row is unknown[] =>
          Array.isArray(row) && row.length === names.length,
      )
    )
      return false
    return names.every((name, index) =>
      registerChoices(
        fields,
        name,
        rows.map(row => row[index]),
      ),
    )
  }
  return false
}

function numericRef(value: unknown, fields: Fields) {
  return (
    number(value) ||
    (typeof value === 'string' && fields.get(value) === 'number')
  )
}

function templateText(
  value: unknown,
  fields: Fields,
  max: number,
  math = false,
) {
  return (
    text(value, max) &&
    (!math || (value.trim() !== '' && !/^\s*(?:\$|\\\(|\\\[)/.test(value))) &&
    Array.from(value.matchAll(studioToken)).every(([, name]) =>
      math ? fields.get(name) === 'number' : fields.has(name),
    )
  )
}

function validateBlock(value: unknown, fields: Fields) {
  if (record(value, paragraph.required) && value.kind === 'paragraph') {
    return (
      items(value.content, 1, 24) &&
      value.content.every(
        (entry): entry is StudioInline =>
          record(entry, inline.required) &&
          (entry.kind === 'text' ||
            entry.kind === 'strong' ||
            entry.kind === 'inlineMath') &&
          templateText(entry.value, fields, 1200, entry.kind === 'inlineMath'),
      ) &&
      value.content.some(entry => entry.value.trim() !== '')
    )
  }
  if (record(value, blockMath.required) && value.kind === 'blockMath')
    return templateText(value.math, fields, 1600, true)
  if (record(value, table.required) && value.kind === 'table') {
    const { headers, rows } = value
    return (
      items(headers, 1, 12) &&
      headers.every(cell => templateText(cell, fields, 200)) &&
      items(rows, 1, 24) &&
      rows.every(
        row =>
          items(row, headers.length, headers.length) &&
          row.every(cell => templateText(cell, fields, 200)),
      )
    )
  }
  return false
}

export function studioBlockStrings(block: StudioBlock) {
  if (block.kind === 'paragraph') return block.content.map(p => p.value)
  if (block.kind === 'blockMath') return [block.math]
  return [...block.headers, ...block.rows.flat()]
}

function validateTemplate(value: unknown, fields: Fields, required: boolean) {
  if (
    !record(value, content.required) ||
    !items(value.blocks, 0, 20) ||
    !value.blocks.every(block => validateBlock(block, fields))
  )
    return false
  if (value.diagram === null) return !required || value.blocks.length > 0
  const d = value.diagram
  return (
    record(d, chart.required) &&
    text(d.caption, 240, true) &&
    text(d.xLabel, 28, true) &&
    text(d.yLabel, 28, true) &&
    diagramDimensions.every(key => numericRef(d[key], fields)) &&
    items(d.series, 1, 4) &&
    d.series.every(
      s =>
        record(s, series.required) &&
        (s.kind === 'line' || s.kind === 'scatter' || s.kind === 'bars') &&
        text(s.label, 48) &&
        items(s.points, s.kind === 'line' ? 2 : 1, 100) &&
        s.points.every(
          p =>
            record(p, vector.required) &&
            numericRef(p.x, fields) &&
            numericRef(p.y, fields),
        ),
    )
  )
}

export function isStudioPlan(
  value: unknown,
  brief: Pick<StudioBrief, 'parts'>,
): value is StudioPlan {
  if (
    !record(value, studioPlanSchema.required) ||
    !text(value.title, 120, true) ||
    !number(value.duration, 1, 240) ||
    !Number.isInteger(value.duration) ||
    !items(value.parameters, 1, 24) ||
    !items(value.calculations, 0, 60) ||
    !items(value.constraints, 0, 24) ||
    !items(value.parts, brief.parts.length, brief.parts.length) ||
    !items(value.reviewNotes, 0, 6) ||
    !value.reviewNotes.every(note => text(note, 500, true))
  )
    return false
  const fields: Fields = new Map()
  if (!value.parameters.every(p => validateParameter(p, fields))) return false
  if (value.original !== null) {
    const known = new Set<string>()
    if (
      !items(value.original, fields.size, fields.size) ||
      !value.original.every(entry => {
        if (
          !record(entry, originalValue.required) ||
          !validName(entry.name) ||
          known.has(entry.name)
        )
          return false
        known.add(entry.name)
        const type = fields.get(entry.name)
        return type === 'number'
          ? number(entry.value)
          : type === 'string' && text(entry.value, 200, true)
      })
    )
      return false
  }
  for (const calc of value.calculations) {
    if (
      !record(calc, calculation.required) ||
      typeof calc.op !== 'string' ||
      !Object.hasOwn(operations, calc.op)
    )
      return false
    const op = operations[calc.op as keyof typeof operations]
    if (
      !items(calc.args, op.arity, op.arity) ||
      !calc.args.every(arg => numericRef(arg, fields)) ||
      !register(fields, calc.name, 'number')
    )
      return false
  }
  return (
    value.constraints.every(
      c =>
        record(c, comparison.required) &&
        typeof c.op === 'string' &&
        Object.hasOwn(comparisons, c.op) &&
        numericRef(c.left, fields) &&
        numericRef(c.right, fields),
    ) &&
    validateTemplate(value.intro, fields, false) &&
    value.parts.every(
      p =>
        record(p, part.required) &&
        (p.points === null || number(p.points, 0, 100)) &&
        (p.duration === null ||
          (number(p.duration, 1, 240) && Number.isInteger(p.duration))) &&
        validateTemplate(p.question, fields, true) &&
        validateTemplate(p.solution, fields, true),
    )
  )
}

type Draw = Pick<Rng, 'randomIntBetween' | 'randomItemFromArray'>
export function drawStudioParameters(
  plan: StudioPlan,
  rng: Draw,
): StudioParameters {
  const data: StudioParameters = {}
  for (const parameter of plan.parameters) {
    if (parameter.kind === 'integer') {
      data[parameter.name] = rng.randomIntBetween(
        parameter.min,
        parameter.max,
        parameter.step,
      )
    } else if (parameter.kind === 'choice') {
      data[parameter.name] = rng.randomItemFromArray(parameter.values)
    } else {
      const row = rng.randomItemFromArray(parameter.rows)
      parameter.names.forEach((name, i) => {
        data[name] = row[i]
      })
    }
  }
  return data
}

export function studioParameterFields(plan: StudioPlan) {
  return plan.parameters.flatMap(p =>
    p.kind === 'integer'
      ? [[p.name, 'number'] as const]
      : p.kind === 'choice'
        ? [[p.name, typeof p.values[0]] as const]
        : p.names.map((name, i) => [name, typeof p.rows[0][i]] as const),
  )
}

export function originalStudioParameters(
  plan: StudioPlan,
): StudioParameters | undefined {
  return plan.original
    ? Object.fromEntries(plan.original.map(field => [field.name, field.value]))
    : undefined
}

function read(ref: NumericRef, data: StudioParameters) {
  return typeof ref === 'number' ? ref : Number(data[ref])
}

export function calculateStudioFields(
  plan: StudioPlan,
  data: StudioParameters,
) {
  const fields = { ...data }
  for (const { name, op, args } of plan.calculations) {
    const [a, b] = args.map(ref => read(ref, fields))
    fields[name] = operations[op].run(a, b)
  }
  return fields
}

export function resolveStudioDiagram(
  template: DiagramTemplate,
  fields: StudioParameters,
): StudioDiagram {
  return {
    caption: template.caption,
    xLabel: template.xLabel,
    yLabel: template.yLabel,
    xMin: read(template.xMin, fields),
    xMax: read(template.xMax, fields),
    yMin: read(template.yMin, fields),
    yMax: read(template.yMax, fields),
    xStep: read(template.xStep, fields),
    yStep: read(template.yStep, fields),
    series: template.series.map(s => ({
      ...s,
      points: s.points.map(p => ({
        x: read(p.x, fields),
        y: read(p.y, fields),
      })),
    })),
  }
}

export function studioTemplates(plan: StudioPlan) {
  return [plan.intro, ...plan.parts.flatMap(p => [p.question, p.solution])]
}

export function studioFieldsAreValid(
  plan: StudioPlan,
  fields: StudioParameters,
) {
  return (
    plan.calculations.every(({ name }) => Number.isFinite(fields[name])) &&
    studioTemplates(plan).every(
      c =>
        !c.diagram || isStudioDiagram(resolveStudioDiagram(c.diagram, fields)),
    )
  )
}

export function passesStudioConstraints(
  plan: StudioPlan,
  fields: StudioParameters,
) {
  return (
    studioFieldsAreValid(plan, fields) &&
    plan.constraints.every(({ op, left, right }) =>
      comparisons[op](read(left, fields), read(right, fields)),
    )
  )
}

export function studioQuestionKey(plan: StudioPlan, fields: StudioParameters) {
  return JSON.stringify(
    [plan.intro, ...plan.parts.map(p => p.question)].map(c => [
      c.blocks.map(block =>
        studioBlockStrings(block).map(value =>
          value.replace(studioToken, (_, name: string) => String(fields[name])),
        ),
      ),
      c.diagram && resolveStudioDiagram(c.diagram, fields),
    ]),
  )
}

export function validateStudioGeneration(plan: StudioPlan, rng: Draw) {
  const original = originalStudioParameters(plan)
  if (
    original &&
    !studioFieldsAreValid(plan, calculateStudioFields(plan, original))
  )
    return 'Die Originalwerte ergeben keine gültige Rechnung oder Darstellung.'
  const unique = new Set<string>()
  let valid = 0
  for (let i = 0; i < 128; i++) {
    const fields = calculateStudioFields(plan, drawStudioParameters(plan, rng))
    if (passesStudioConstraints(plan, fields)) {
      valid++
      unique.add(studioQuestionKey(plan, fields))
    }
  }
  if (valid < 24)
    return 'Zu viele gezogene Werte verletzen die Bedingungen. Passe die Wertebereiche an.'
  if (unique.size < 8)
    return 'Die Parameter erzeugen zu wenige unterschiedliche Aufgaben. Erweitere die Zahlenbereiche oder Kontexte.'
  return null
}
