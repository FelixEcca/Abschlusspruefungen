import type { StudioProgress } from './progress'

type Path = (string | number)[]
type Context = {
  kind: 'object' | 'array'
  path: Path
  key: string
  expectingKey: boolean
  index: number
}

// Observe structural milestones only. Partial model content is never rendered or trusted.
export function trackStudioPlanProgress(
  total: number,
  emit: (progress: StudioProgress) => void,
) {
  const stack: Context[] = []
  const sent = new Set<string>()
  let quoted = false
  let escaped = false
  let keyText: string | null = null

  function report(key: string, progress: StudioProgress) {
    if (sent.has(key)) return
    sent.add(key)
    emit(progress)
  }

  function milestone(path: Path, closing: boolean) {
    if (!closing && path.length === 1 && path[0] === 'parameters')
      report('parameters', {
        stage: 'parameters',
        message: 'Zahlenvarianten und Rechenregeln werden erstellt.',
      })
    if (
      !closing &&
      path.length === 2 &&
      path[0] === 'intro' &&
      path[1] === 'diagram'
    )
      report('intro-diagram', {
        stage: 'diagram',
        message: 'Die Grafik zur Einleitung wird aufgebaut.',
      })
    if (path[0] !== 'parts' || typeof path[1] !== 'number' || path[1] >= total)
      return
    const part = path[1] + 1
    if (closing && path.length === 2)
      report(`part-${part}`, {
        stage: 'part',
        part,
        total,
        message: `Teilaufgabe ${part}/${total} ist vorbereitet.`,
      })
    if (closing) return
    const field = path[2]
    if (path.length === 3 && (field === 'question' || field === 'solution'))
      report(`${field}-${part}`, {
        stage: field,
        part,
        total,
        message: `${field === 'question' ? 'Aufgabenstellung' : 'Lösung'} ${part}/${total} wird erstellt.`,
      })
    if (
      path.length === 4 &&
      path[3] === 'diagram' &&
      (field === 'question' || field === 'solution')
    )
      report(`diagram-${field}-${part}`, {
        stage: 'diagram',
        part,
        total,
        message: `${field === 'solution' ? 'Lösungsskizze' : 'Grafik'} für Teilaufgabe ${part}/${total} wird aufgebaut.`,
      })
  }

  return (delta: string) => {
    for (const char of delta) {
      const parent = stack[stack.length - 1]
      if (quoted) {
        if (keyText !== null) {
          keyText += char
          if (keyText.length > 256)
            throw new Error('Ungültiger Entwurfsschlüssel.')
        }
        if (escaped) escaped = false
        else if (char === '\\') escaped = true
        else if (char === '"') {
          quoted = false
          if (keyText !== null && parent) parent.key = JSON.parse(keyText)
          keyText = null
        }
        continue
      }
      if (char === '"') {
        quoted = true
        keyText = parent?.kind === 'object' && parent.expectingKey ? '"' : null
      } else if (char === ':') {
        if (parent) parent.expectingKey = false
      } else if (char === ',') {
        if (parent?.kind === 'array') parent.index++
        else if (parent) {
          parent.expectingKey = true
          parent.key = ''
        }
      } else if (char === '{' || char === '[') {
        const path = parent
          ? [
              ...parent.path,
              parent.kind === 'array' ? parent.index : parent.key,
            ]
          : []
        if (stack.length > 32)
          throw new Error('Der Entwurf ist zu tief verschachtelt.')
        stack.push({
          kind: char === '{' ? 'object' : 'array',
          path,
          key: '',
          expectingKey: true,
          index: 0,
        })
        milestone(path, false)
      } else if (char === '}' || char === ']') {
        const context = stack.pop()
        if (context) milestone(context.path, true)
      }
    }
  }
}
