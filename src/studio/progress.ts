export interface StudioProgress {
  stage:
    | 'planning'
    | 'parameters'
    | 'question'
    | 'solution'
    | 'diagram'
    | 'part'
    | 'validation'
  message: string
  part?: number
  total?: number
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  value !== null && typeof value === 'object' && !Array.isArray(value)

// Read complete SSE frames, including frames split across UTF-8/network chunks.
export async function* readSseData(body: ReadableStream<Uint8Array>) {
  const reader = body.getReader()
  const decoder = new TextDecoder()
  let pending = ''
  let lines: string[] = []
  let size = 0
  let finished = false
  try {
    while (true) {
      const { done, value } = await reader.read()
      pending += done
        ? decoder.decode()
        : decoder.decode(value, { stream: true })
      let end: number
      while ((end = pending.indexOf('\n')) !== -1) {
        const line = pending.slice(0, end).replace(/\r$/, '')
        pending = pending.slice(end + 1)
        if (!line) {
          if (lines.length) {
            const data = lines.join('\n')
            lines = []
            size = 0
            if (data !== '[DONE]') yield JSON.parse(data) as unknown
          }
        } else if (line.startsWith('data:')) {
          const data = line.slice(5).replace(/^ /, '')
          size += data.length
          if (size > 1_000_000)
            throw new Error('Das Stream-Ereignis ist zu groß.')
          lines.push(data)
        }
      }
      if (pending.length + size > 1_000_000)
        throw new Error('Das Stream-Ereignis ist zu groß.')
      if (done) {
        finished = true
        // An incomplete final frame is not a successful result.
        if (pending.trim() || lines.length)
          throw new Error(
            'Die Verbindung zum Studio wurde unterbrochen. Versuche es erneut.',
          )
        break
      }
    }
  } finally {
    if (!finished) await reader.cancel().catch(() => {})
    reader.releaseLock()
  }
}

export async function readStudioResponse(
  response: Response,
  onProgress: (progress: StudioProgress) => void,
): Promise<unknown> {
  if (
    !response.ok ||
    !response.headers.get('content-type')?.includes('text/event-stream')
  ) {
    const result = await response.json()
    if (!response.ok)
      throw new Error(result.error ?? 'Die Anfrage ist fehlgeschlagen.')
    return result.draft
  }
  if (!response.body)
    throw new Error('Die Studio-Antwort konnte nicht gelesen werden.')
  for await (const event of readSseData(response.body)) {
    if (!isRecord(event)) continue
    if (event.type === 'error')
      throw new Error(
        typeof event.error === 'string'
          ? event.error
          : 'Die Anfrage ist fehlgeschlagen.',
      )
    if (event.type === 'result') return event.draft
    if (
      event.type === 'progress' &&
      typeof event.message === 'string' &&
      event.message.length <= 240 &&
      [
        'planning',
        'parameters',
        'question',
        'solution',
        'diagram',
        'part',
        'validation',
      ].includes(String(event.stage)) &&
      (event.part === undefined ||
        (Number.isInteger(event.part) &&
          Number(event.part) > 0 &&
          Number(event.part) <= 12)) &&
      (event.total === undefined ||
        (Number.isInteger(event.total) &&
          Number(event.total) > 0 &&
          Number(event.total) <= 12))
    ) {
      onProgress({
        stage: event.stage as StudioProgress['stage'],
        message: event.message,
        ...(typeof event.part === 'number' ? { part: event.part } : {}),
        ...(typeof event.total === 'number' ? { total: event.total } : {}),
      })
    }
  }
  throw new Error(
    'Die Verbindung zum Studio wurde unterbrochen. Dein bisheriger Entwurf bleibt erhalten.',
  )
}
