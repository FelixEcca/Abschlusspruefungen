import ReactMarkdown from 'react-markdown'
import rehypeKatex from 'rehype-katex'
import remarkGfm from 'remark-gfm'
import remarkMath from 'remark-math'
import type { Exercise } from '@/data/types'
import { normalizeMathForMarkdown } from '@/helper/markdown-math'
import type { StudioContent, StudioDraft, StudioVariant } from './draft'
import { StudioDiagramView } from './StudioDiagramView'

export function buildStudioExercise(
  draft: StudioDraft,
  options: { source: string; useCalculator: boolean },
): Exercise<StudioVariant> {
  const common = {
    ...options,
    title: draft.title,
    duration: draft.duration,
    ...(draft.original ? { originalData: draft.original } : {}),
    generator: (rng: Parameters<Exercise<StudioVariant>['generator']>[0]) =>
      rng.randomItemFromArray(draft.variants),
  }
  if (draft.partPoints.length === 1) {
    return {
      ...common,
      points: draft.partPoints[0] ?? undefined,
      task: ({ data }) => (
        <>
          <StudioMaterial content={data.intro} />
          <StudioMaterial content={data.parts[0].question} />
        </>
      ),
      solution: ({ data }) => (
        <StudioMaterial content={data.parts[0].solution} />
      ),
    }
  }
  return {
    ...common,
    intro: ({ data }) =>
      data.intro.markdown || data.intro.diagram ? (
        <StudioMaterial content={data.intro} />
      ) : null,
    tasks: draft.partPoints.map((points, index) => ({
      points: points ?? undefined,
      task: ({ data }) => (
        <StudioMaterial content={data.parts[index].question} />
      ),
      solution: ({ data }) => (
        <StudioMaterial content={data.parts[index].solution} />
      ),
    })),
  }
}

export function StudioMaterial({ content }: { content: StudioContent }) {
  return (
    <>
      {!!content.markdown && (
        <div className="max-w-full overflow-x-auto break-words [&_.katex-display]:overflow-auto">
          <ReactMarkdown
            remarkPlugins={[remarkGfm, remarkMath]}
            rehypePlugins={[[rehypeKatex, { trust: false }]]}
            skipHtml
            disallowedElements={['a', 'img', 'input']}
            unwrapDisallowed
          >
            {normalizeMathForMarkdown(content.markdown)}
          </ReactMarkdown>
        </div>
      )}
      {content.diagram && <StudioDiagramView diagram={content.diagram} />}
    </>
  )
}
