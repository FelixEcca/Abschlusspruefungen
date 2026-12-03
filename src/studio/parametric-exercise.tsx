import type { Exercise } from '@/data/types'
import { pp } from '@/helper/pretty-print'
import { StudioMaterial } from './exercise'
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
  return (
    <StudioMaterial
      content={{
        markdown: material.markdown.replace(studioToken, (_, name: string) => {
          const value = fields[name]
          return typeof value === 'number' ? pp(value) : value
        }),
        diagram:
          material.diagram && resolveStudioDiagram(material.diagram, fields),
      }}
    />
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
      plan.intro.markdown || plan.intro.diagram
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
