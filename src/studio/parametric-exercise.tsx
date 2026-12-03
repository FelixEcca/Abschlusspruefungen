import { Fragment } from 'react'
import { BlockMath, InlineMath } from 'react-katex'
import { ValueTable } from '@/components/exercise-view/ValueTable'
import type { Exercise } from '@/data/types'
import { pp } from '@/helper/pretty-print'
import { StudioDiagramView } from './StudioDiagramView'
import {
  calculateStudioFields,
  drawStudioParameters,
  originalStudioParameters,
  passesStudioConstraints,
  resolveStudioDiagram,
  studioToken,
  type StudioParameters,
  type StudioPlan,
  type StudioTemplate,
} from './parametric'

function Material({
  material,
  fields,
}: {
  material: StudioTemplate
  fields: StudioParameters
}) {
  const fill = (template: string) =>
    template.replace(studioToken, (_, name: string) => {
      const value = fields[name]
      return typeof value === 'number' ? pp(value) : value
    })
  return (
    <>
      {material.blocks.map((block, i) => {
        switch (block.kind) {
          case 'paragraph':
            return (
              <p key={i}>
                {block.content.map(({ kind, value }, j) => {
                  const content = fill(value)
                  if (kind === 'inlineMath')
                    return <InlineMath key={j} math={content} />
                  if (kind === 'strong')
                    return <strong key={j}>{content}</strong>
                  return <Fragment key={j}>{content}</Fragment>
                })}
              </p>
            )
          case 'blockMath':
            return (
              <div key={i} className="max-w-full overflow-x-auto">
                <BlockMath math={fill(block.math)} />
              </div>
            )
          case 'table':
            return (
              <ValueTable
                key={i}
                headers={block.headers.map(fill)}
                rows={block.rows.map(row => row.map(fill))}
              />
            )
        }
      })}
      {material.diagram && (
        <StudioDiagramView
          diagram={resolveStudioDiagram(material.diagram, fields)}
        />
      )}
    </>
  )
}

export function previewStudioExercise(
  plan: StudioPlan,
  options: { source: string; useCalculator: boolean },
): Exercise<StudioParameters> {
  const originalData = originalStudioParameters(plan)
  const common = {
    ...options,
    title: plan.title,
    duration: plan.duration,
    ...(originalData ? { originalData } : {}),
    generator: (rng: Parameters<Exercise<StudioParameters>['generator']>[0]) =>
      drawStudioParameters(plan, rng),
    constraint: ({ data }: { data: StudioParameters }) =>
      passesStudioConstraints(plan, calculateStudioFields(plan, data)),
  }
  const material = (template: StudioTemplate, data: StudioParameters) => (
    <Material material={template} fields={calculateStudioFields(plan, data)} />
  )
  if (plan.parts.length === 1) {
    const part = plan.parts[0]
    return {
      ...common,
      points: part.points ?? undefined,
      task: ({ data }) => (
        <>
          {material(plan.intro, data)}
          {material(part.question, data)}
        </>
      ),
      solution: ({ data }) => material(part.solution, data),
    }
  }
  return {
    ...common,
    intro: ({ data }) =>
      plan.intro.blocks.length || plan.intro.diagram
        ? material(plan.intro, data)
        : null,
    tasks: plan.parts.map(part => ({
      points: part.points ?? undefined,
      duration: part.duration ?? undefined,
      task: ({ data }) => material(part.question, data),
      solution: ({ data }) => material(part.solution, data),
    })),
  }
}
