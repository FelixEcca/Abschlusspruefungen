import type { StudioBrief } from './draft'
import {
  diagramDimensions,
  isStudioPlan,
  originalStudioParameters,
  studioBlockStrings,
  studioParameterFields,
  studioTemplates,
  studioToken,
  type DiagramTemplate,
  type NumericRef,
  type StudioBlock,
  type StudioPlan,
  type StudioTemplate,
} from './parametric'
import { operations } from './operations'

const literal = (value: unknown) =>
  JSON.stringify(value)
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029')
const valueCode = (ref: NumericRef) =>
  typeof ref === 'number' ? literal(ref) : `fields.${ref}`
const empty = (material: StudioTemplate) =>
  !material.blocks.length && !material.diagram
const dynamicDiagram = (diagram: DiagramTemplate | null) =>
  diagram !== null &&
  (diagramDimensions.some(key => typeof diagram[key] === 'string') ||
    diagram.series.some(s =>
      s.points.some(p => typeof p.x === 'string' || typeof p.y === 'string'),
    ))

function diagramCode(d: DiagramTemplate) {
  const labels = ['caption', 'xLabel', 'yLabel'] as const
  const values = labels.map(key => `${key}: ${literal(d[key])}`)
  values.push(...diagramDimensions.map(key => `${key}: ${valueCode(d[key])}`))
  const series = d.series.map(s => {
    const points = s.points.map(
      p => `{ x: ${valueCode(p.x)}, y: ${valueCode(p.y)} }`,
    )
    return `{ label: ${literal(s.label)}, kind: ${literal(s.kind)}, points: [${points.join(', ')}] }`
  })
  return `{ ${values.join(', ')}, series: [${series.join(', ')}] }`
}

function splitTemplate(value: string, strings: Set<string>) {
  let start = 0
  const parts: ({ text: string } | { expression: string })[] = []
  for (const match of value.matchAll(studioToken)) {
    const pos = match.index ?? 0
    const name = match[1]
    if (pos > start) parts.push({ text: value.slice(start, pos) })
    parts.push({
      expression: strings.has(name) ? `fields.${name}` : `pp(fields.${name})`,
    })
    start = pos + match[0].length
  }
  if (start < value.length) parts.push({ text: value.slice(start) })
  return parts
}

function templateCode(value: string, strings: Set<string>) {
  return (
    splitTemplate(value, strings)
      .map(part => ('text' in part ? literal(part.text) : part.expression))
      .join(' + ') || "''"
  )
}

function jsxText(value: string, strings: Set<string>) {
  return splitTemplate(value, strings)
    .map(part =>
      'text' in part
        ? part.text.replace(
            /[&<>{}\t\r\n\u2028\u2029]/g,
            c => `&#${c.charCodeAt(0)};`,
          )
        : `{${part.expression}}`,
    )
    .join('')
}

function blockCode(block: StudioBlock, strings: Set<string>, indent: string) {
  if (block.kind === 'paragraph') {
    const children = block.content.map(({ kind, value }) => {
      if (kind === 'inlineMath')
        return `<InlineMath math={${templateCode(value, strings)}} />`
      const text = jsxText(value, strings)
      return kind === 'strong' ? `<strong>${text}</strong>` : text
    })
    return [`${indent}<p>${children.join('')}</p>`]
  }
  if (block.kind === 'blockMath')
    return [
      `${indent}<div className="max-w-full overflow-x-auto">`,
      `${indent}  <BlockMath math={${templateCode(block.math, strings)}} />`,
      `${indent}</div>`,
    ]
  const cells = (row: string[]) =>
    `[${row.map(value => templateCode(value, strings)).join(', ')}]`
  return [
    `${indent}<ValueTable`,
    `${indent}  headers={${cells(block.headers)}}`,
    `${indent}  rows={[`,
    ...block.rows.map(row => `${indent}    ${cells(row)},`),
    `${indent}  ]}`,
    `${indent}/>`,
  ]
}

export function compileStudioExercise(
  id: number,
  plan: StudioPlan,
  brief: StudioBrief,
  source: string,
) {
  if (!Number.isSafeInteger(id) || id < 1)
    throw new Error('Ungültige Aufgaben-ID')
  if (!isStudioPlan(plan, brief)) throw new Error('Ungültiger Aufgabenentwurf')
  if (brief.kind === 'exam' && !plan.original)
    throw new Error('Originalwerte fehlen')

  const fields = studioParameterFields(plan)
  const strings = new Set(
    fields.filter(([, type]) => type === 'string').map(([name]) => name),
  )
  const imports = ["import type { Exercise } from '@/data/types'"]
  const templates = studioTemplates(plan)
  const blocks = templates.flatMap(c => c.blocks)
  const mathImports = [
    blocks.some(
      b =>
        b.kind === 'paragraph' && b.content.some(c => c.kind === 'inlineMath'),
    ) && 'InlineMath',
    blocks.some(b => b.kind === 'blockMath') && 'BlockMath',
  ].filter(Boolean)
  if (mathImports.length)
    imports.push(`import { ${mathImports.join(', ')} } from 'react-katex'`)
  if (blocks.some(b => b.kind === 'table'))
    imports.push(
      "import { ValueTable } from '@/components/exercise-view/ValueTable'",
    )
  if (
    blocks.some(block =>
      studioBlockStrings(block).some(value =>
        Array.from(value.matchAll(studioToken)).some(m => !strings.has(m[1])),
      ),
    )
  )
    imports.push("import { pp } from '@/helper/pretty-print'")
  if (plan.calculations.some(c => c.op === 'round'))
    imports.push("import { roundToDigits } from '@/helper/round-to-digits'")
  const diagrams = templates.flatMap(c =>
    c.diagram ? [diagramCode(c.diagram)] : [],
  )
  if (diagrams.length)
    imports.push(
      "import { StudioDiagramView } from '@/studio/StudioDiagramView'",
      "import { isStudioDiagram } from '@/studio/draft'",
    )

  const derived = new Set<string>()
  const assignments = plan.calculations.map(({ name, op, args }) => {
    const values = args.map(ref =>
      typeof ref === 'number'
        ? literal(ref)
        : derived.has(ref)
          ? `_${ref}`
          : `data.${ref}`,
    )
    const expression = operations[op].emit(values[0], values[1])
    derived.add(name)
    return `  const _${name} = ${expression}`
  })
  const calcCall = plan.calculations.length ? 'berechne(data)' : 'data'
  const generatorLines: string[] = []
  const returned: string[] = []
  plan.parameters.forEach((p, index) => {
    if (p.kind === 'group') {
      const local = `gruppe${index + 1}`
      const rows = p.rows.map(row =>
        Object.fromEntries(p.names.map((name, i) => [name, row[i]])),
      )
      generatorLines.push(
        `    const ${local} = rng.randomItemFromArray([`,
        ...rows.map(row => `      ${literal(row)},`),
        '    ])',
      )
      returned.push(`...${local}`)
    } else {
      const method =
        p.kind === 'integer'
          ? `randomIntBetween(${p.min}, ${p.max}${p.step === 1 ? '' : `, ${p.step}`})`
          : `randomItemFromArray(${literal(p.values)})`
      generatorLines.push(`    const _${p.name} = rng.${method}`)
      returned.push(`${p.name}: _${p.name}`)
    }
  })

  function method(name: string, materials: StudioTemplate[], base: string) {
    const formatted = materials.filter(c => !empty(c))
    const dynamic = formatted.some(
      c =>
        c.blocks.some(block =>
          studioBlockStrings(block).some(value => !!value.match(studioToken)),
        ) || dynamicDiagram(c.diagram),
    )
    return [
      `${base}${name}(${dynamic ? '{ data }' : ''}) {`,
      ...(dynamic ? [`${base}  const fields = ${calcCall}`] : []),
      ...(formatted.length
        ? [
            `${base}  return (`,
            `${base}    <>`,
            ...formatted.flatMap(c => [
              ...c.blocks.flatMap(block =>
                blockCode(block, strings, `${base}      `),
              ),
              ...(c.diagram
                ? [
                    `${base}      <StudioDiagramView diagram={${diagramCode(c.diagram)}} />`,
                  ]
                : []),
            ]),
            `${base}    </>`,
            `${base}  )`,
          ]
        : [`${base}  return null`]),
      `${base}},`,
    ]
  }

  const predicates = [
    ...plan.calculations.map(({ name }) => `Number.isFinite(fields.${name})`),
    ...diagrams.map(d => `isStudioDiagram(${d})`),
    ...plan.constraints.map(
      c => `(${valueCode(c.left)}) ${c.op} (${valueCode(c.right)})`,
    ),
  ]
  const hasDynamicDiagram = templates.some(c => dynamicDiagram(c.diagram))
  const constraintUsesData =
    plan.calculations.length > 0 ||
    hasDynamicDiagram ||
    plan.constraints.some(
      c => typeof c.left === 'string' || typeof c.right === 'string',
    )
  const original = originalStudioParameters(plan)
  const body = [
    ...imports,
    '',
    'interface DATA {',
    ...fields.map(([name, type]) => `  ${name}: ${type}`),
    '}',
    '',
    ...(assignments.length
      ? [
          'function berechne(data: DATA) {',
          ...assignments,
          `  return { ...data, ${Array.from(derived, name => `${name}: _${name}`).join(', ')} }`,
          '}',
          '',
        ]
      : []),
    `export const exercise${id}: Exercise<DATA> = {`,
    `  title: ${literal(plan.title)},`,
    `  source: ${literal(source)},`,
    `  useCalculator: ${brief.useCalculator},`,
    `  duration: ${plan.duration},`,
    '  generator(rng) {',
    ...generatorLines,
    `    return { ${returned.join(', ')} }`,
    '  },',
    ...(original
      ? [
          '  originalData: {',
          ...fields.map(([name]) => `    ${name}: ${literal(original[name])},`),
          '  },',
        ]
      : []),
    ...(predicates.length
      ? [
          `  constraint(${constraintUsesData ? '{ data }' : ''}) {`,
          ...(constraintUsesData ? [`    const fields = ${calcCall}`] : []),
          '    return (',
          `      ${predicates.join(' &&\n      ')}`,
          '    )',
          '  },',
        ]
      : []),
  ]
  if (plan.parts.length === 1) {
    const { points, question, solution } = plan.parts[0]
    if (points !== null) body.push(`  points: ${points},`)
    body.push(
      ...method('task', [plan.intro, question], '  '),
      ...method('solution', [solution], '  '),
    )
  } else {
    body.push(...method('intro', [plan.intro], '  '), '  tasks: [')
    for (const p of plan.parts) {
      body.push('    {')
      if (p.points !== null) body.push(`      points: ${p.points},`)
      if (p.duration !== null) body.push(`      duration: ${p.duration},`)
      body.push(
        ...method('task', [p.question], '      '),
        ...method('solution', [p.solution], '      '),
        '    },',
      )
    }
    body.push('  ],')
  }

  return { filename: `${id}.tsx`, source: [...body, '}', ''].join('\n') }
}
