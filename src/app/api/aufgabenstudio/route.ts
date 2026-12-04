import { NextResponse } from 'next/server'
import { getStudioSubject } from '@/studio/catalog'
import {
  isStudioBrief,
  MAX_ATTACHMENTS,
  MAX_ATTACHMENT_BYTES,
  parseStudioId,
  uploadTypes,
} from '@/studio/draft'
import { Rng } from '@/helper/rng'
import { readSseData, type StudioProgress } from '@/studio/progress'
import { trackStudioPlanProgress } from '@/studio/plan-progress'
import {
  isStudioPlan,
  studioPlanSchema,
  validateStudioGeneration,
} from '@/studio/parametric'
import {
  matchesAccessCode,
  studioInstructions,
  studioSettings,
} from '@/studio/server'

export const runtime = 'nodejs'
export const maxDuration = 300

const maxBodyBytes = 4_100_000
const maxPreviousLength = 180_000
const responseReserveMs = 5_000
const jsonError = (error: string, status: number) =>
  NextResponse.json({ error }, { status })
const timeoutResponse = () =>
  jsonError(
    'Die KI-Anfrage hat zu lange gedauert. Der bisherige Entwurf bleibt erhalten. Versuche es mit weniger Teilaufgaben oder einer kürzeren Vorlage.',
    504,
  )

async function multipart(request: Request) {
  const reader = request.body?.getReader()
  if (!reader) return null
  const chunks: Buffer[] = []
  let bytes = 0
  try {
    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      bytes += value.byteLength
      if (bytes > maxBodyBytes) {
        await reader.cancel()
        return null
      }
      chunks.push(Buffer.from(value))
    }
    const body = new Uint8Array(bytes)
    let offset = 0
    for (const chunk of chunks) {
      body.set(chunk, offset)
      offset += chunk.byteLength
    }
    return await new Response(body, {
      headers: { 'content-type': request.headers.get('content-type') ?? '' },
    }).formData()
  } catch {
    return null
  } finally {
    reader.releaseLock()
  }
}

function looksLikeFile(type: string, bytes: Buffer) {
  switch (type) {
    case 'application/pdf':
      return bytes.subarray(0, 5).toString() === '%PDF-'
    case 'image/png':
      return bytes.subarray(0, 8).toString('hex') === '89504e470d0a1a0a'
    case 'image/jpeg':
      return bytes.subarray(0, 3).toString('hex') === 'ffd8ff'
    case 'image/webp':
      return (
        bytes.subarray(0, 4).toString() === 'RIFF' &&
        bytes.subarray(8, 12).toString() === 'WEBP'
      )
    default:
      return false
  }
}

async function readModelResponse(
  response: Response,
  total: number,
  progress?: (progress: StudioProgress) => void,
) {
  if (!response.headers.get('content-type')?.includes('text/event-stream'))
    return response.json()
  if (!response.body) throw new Error('Empty model stream')
  const observe = trackStudioPlanProgress(total, progress ?? (() => {}))
  let length = 0
  for await (const event of readSseData(response.body)) {
    if (!event || typeof event !== 'object') continue
    const item = event as { type?: string; delta?: unknown; response?: unknown }
    if (
      item.type === 'response.output_text.delta' &&
      typeof item.delta === 'string'
    ) {
      length += item.delta.length
      if (length > maxPreviousLength) throw new Error('Model output too large')
      observe(item.delta)
    } else if (
      item.type === 'response.completed' ||
      item.type === 'response.incomplete'
    ) {
      if (!item.response || typeof item.response !== 'object')
        throw new Error('Missing model response')
      return item.response
    } else if (item.type === 'response.failed' || item.type === 'error') {
      throw new Error('Model stream failed')
    }
  }
  throw new Error('Model stream ended before completion')
}

export async function POST(request: Request) {
  const deadline = performance.now() + maxDuration * 1000 - responseReserveMs
  const settings = studioSettings()
  if (!settings)
    return jsonError(
      'Die KI-Erstellung ist noch nicht freigeschaltet. Das Beispiel ist ohne Zugang verfügbar.',
      503,
    )
  if (
    !matchesAccessCode(
      request.headers.get('x-gisela-studio-access') ?? '',
      settings.accessCode,
    )
  ) {
    return jsonError('Der Studio-Zugangscode fehlt oder ist falsch.', 401)
  }
  if (Number(request.headers.get('content-length')) > maxBodyBytes) {
    return jsonError(
      'Die Anfrage ist zu groß. Kürze die Anhänge oder teile die Aufgabe auf.',
      413,
    )
  }

  const form = await multipart(request)
  if (!form)
    return jsonError(
      'Die Anfrage ist zu groß oder konnte nicht gelesen werden.',
      400,
    )
  if (parseStudioId(form.get('id')) === null)
    return jsonError(
      'Bitte gib eine gültige Aufgaben-ID als positive ganze Zahl an.',
      400,
    )

  const attachments = form.getAll('attachments')
  if (
    attachments.length > MAX_ATTACHMENTS ||
    attachments.some(file => typeof file === 'string') ||
    attachments.reduce(
      (sum, file) => sum + (typeof file === 'string' ? 0 : file.size),
      0,
    ) > MAX_ATTACHMENT_BYTES
  )
    return jsonError(
      'Höchstens vier Dateien mit insgesamt 3,5 MB sind möglich.',
      400,
    )

  let brief: unknown
  let previous: unknown
  const revision = form.get('revision')
  const previousJson = form.get('previous')
  if (
    (revision !== null &&
      (typeof revision !== 'string' ||
        revision.length > 2400 ||
        !revision.trim())) ||
    (previousJson !== null &&
      (typeof previousJson !== 'string' ||
        previousJson.length > maxPreviousLength)) ||
    (revision === null) !== (previousJson === null)
  )
    return jsonError(
      'Der Änderungswunsch oder der vorige Entwurf ist ungültig oder zu groß.',
      400,
    )
  try {
    brief = JSON.parse(String(form.get('brief')))
    previous = previousJson === null ? null : JSON.parse(previousJson)
  } catch {
    return jsonError('Die Eingaben konnten nicht gelesen werden.', 400)
  }
  if (
    !isStudioBrief(brief) ||
    (revision === null &&
      !attachments.length &&
      brief.parts.some(part => !part.trim()))
  ) {
    return jsonError(
      'Bitte prüfe die Kenndaten und ergänze die Aufgabenstellungen oder eine Vorlage.',
      400,
    )
  }
  const subject = getStudioSubject(brief)
  if (
    !subject ||
    (brief.kind === 'training' && !subject.topics.includes(brief.topic))
  ) {
    return jsonError(
      'Die gewählte Kombination aus Schulform, Fach und Thema ist nicht verfügbar.',
      400,
    )
  }
  if (revision !== null && !isStudioPlan(previous, brief)) {
    return jsonError(
      'Der vorige Entwurf passt nicht zur Aufgabe. Erstelle einen neuen Entwurf.',
      400,
    )
  }

  const inputs: object[] = [
    {
      type: 'input_text',
      text: JSON.stringify({
        ...brief,
        subject: subject.label,
        ...(revision === null ? {} : { revision, previous }),
      }),
    },
  ]
  for (const [index, attachment] of attachments.entries()) {
    if (typeof attachment === 'string') continue
    const bytes = Buffer.from(await attachment.arrayBuffer())
    if (
      !uploadTypes.some(type => type === attachment.type) ||
      !looksLikeFile(attachment.type, bytes)
    ) {
      return jsonError(
        'Eine Datei ist kein lesbares PDF, PNG, JPG oder WebP.',
        400,
      )
    }
    const data = `data:${attachment.type};base64,${bytes.toString('base64')}`
    inputs.push(
      attachment.type === 'application/pdf'
        ? {
            type: 'input_file',
            filename: `Vorlage-${index + 1}.pdf`,
            file_data: data,
          }
        : { type: 'input_image', image_url: data, detail: 'auto' },
    )
  }

  const extraGuidance = process.env.GISELA_STUDIO_MASTER_PROMPT?.trim()
  const guidance = extraGuidance
    ? `${studioInstructions}\n\n## Zusätzliche redaktionelle Vorgaben\n${extraGuidance}`
    : studioInstructions
  const explicitCache = /^gpt-(?:5\.6|6)(?:[.-]|$)/.test(settings.model)
  const developerInput = {
    role: 'developer',
    content: [
      {
        type: 'input_text',
        text: guidance,
        ...(explicitCache
          ? { prompt_cache_breakpoint: { mode: 'explicit' } }
          : {}),
      },
    ],
  }

  const timeLeftMs = Math.floor(deadline - performance.now())
  if (timeLeftMs <= 0) return timeoutResponse()
  const totalParts = brief.parts.length
  const validatedBrief = brief
  const timeoutSignal = AbortSignal.timeout(timeLeftMs)
  const disconnected = new AbortController()
  const wantsProgress =
    request.headers.get('accept')?.includes('text/event-stream') ?? false
  const abortUpstream = () => disconnected.abort()
  const abortSources = wantsProgress ? [timeoutSignal, request.signal] : []
  for (const source of abortSources) {
    source.addEventListener('abort', abortUpstream, { once: true })
    if (source.aborted) abortUpstream()
  }
  const signal = wantsProgress ? disconnected.signal : timeoutSignal

  const generate = async (progress?: (progress: StudioProgress) => void) => {
    try {
      const response = await fetch('https://api.openai.com/v1/responses', {
        method: 'POST',
        headers: {
          authorization: `Bearer ${settings.key}`,
          'content-type': 'application/json',
        },
        signal,
        body: JSON.stringify({
          model: settings.model,
          store: false,
          ...(progress ? { stream: true } : {}),
          // Cache the shared rules, not the changing teacher inputs or attachments.
          ...(explicitCache
            ? { prompt_cache_options: { mode: 'explicit', ttl: '30m' } }
            : {}),
          input: [developerInput, { role: 'user', content: inputs }],
          max_output_tokens: 18_000,
          text: {
            format: {
              type: 'json_schema',
              name: 'gisela_studio_jsx_plan',
              strict: true,
              schema: studioPlanSchema,
            },
          },
        }),
      })
      if (!response.ok) {
        console.warn('Aufgabenstudio: Modellanfrage fehlgeschlagen', {
          status: response.status,
          model: settings.model,
        })
        if ([401, 403, 404].includes(response.status)) {
          return jsonError(
            'OpenAI hat den Zugang abgelehnt. Lass den API-Schlüssel und seine Freigabe für das Studiomodell prüfen.',
            502,
          )
        }
        if (response.status === 429) {
          return jsonError(
            'Bei OpenAI ist eine Nutzungsgrenze erreicht. Versuche es später erneut oder lass das API-Kontingent prüfen.',
            429,
          )
        }
        return jsonError(
          'Die KI-Anfrage konnte nicht verarbeitet werden. Versuche es erneut oder lass den Zugang prüfen.',
          502,
        )
      }
      const result = await readModelResponse(response, totalParts, progress)
      if (result.usage && process.env.GISELA_STUDIO_LOG_USAGE === '1') {
        console.info('Aufgabenstudio: Modellnutzung', {
          model: settings.model,
          input: result.usage.input_tokens,
          cached: result.usage.input_tokens_details?.cached_tokens ?? 0,
          cacheWrite:
            result.usage.input_tokens_details?.cache_write_tokens ?? 0,
          output: result.usage.output_tokens,
        })
      }
      const items = (result.output ?? []).flatMap(
        (item: { content?: unknown[] }) => item.content ?? [],
      )
      const output = items
        .filter((item: { type: string }) => item.type === 'output_text')
        .map((item: { text: string }) => item.text)
        .join('')
      if (
        result.status !== 'completed' ||
        !output ||
        output.length > maxPreviousLength
      ) {
        return jsonError(
          'Die KI konnte keinen vollständigen Entwurf liefern. Kürze die Vorlage oder teile die Aufgabe auf.',
          422,
        )
      }
      let draft: unknown
      progress?.({
        stage: 'validation',
        message: 'Aufgaben, Lösungen und Grafikdaten werden geprüft.',
      })
      try {
        draft = JSON.parse(output)
      } catch {
        draft = null
      }
      if (!isStudioPlan(draft, validatedBrief)) {
        return jsonError(
          'Der Entwurf enthält unvollständige Parameter oder nicht ausführbare Rechenregeln. Versuche es erneut oder präzisiere die Eingaben.',
          422,
        )
      }
      progress?.({
        stage: 'validation',
        message: 'Zufallsvarianten und Rechenregeln werden geprüft.',
      })
      const generationIssue = validateStudioGeneration(
        draft,
        new Rng('studio-validation'),
      )
      if (generationIssue) return jsonError(generationIssue, 422)
      return NextResponse.json({ draft })
    } catch {
      if (timeoutSignal.aborted) return timeoutResponse()
      return jsonError('Der KI-Dienst ist gerade nicht erreichbar.', 502)
    } finally {
      for (const source of abortSources)
        source.removeEventListener('abort', abortUpstream)
    }
  }

  if (!wantsProgress) return generate()
  const encoder = new TextEncoder()
  let closed = false
  let stopHeartbeat = () => {}
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const send = (event: object) => {
        if (closed) return
        controller.enqueue(encoder.encode(`data: ${JSON.stringify(event)}\n\n`))
      }
      const heartbeat = setInterval(() => {
        if (!closed) controller.enqueue(encoder.encode(': keep-alive\n\n'))
      }, 15_000)
      stopHeartbeat = () => clearInterval(heartbeat)
      const cancel = () => {
        if (closed) return
        closed = true
        stopHeartbeat()
        disconnected.abort()
        controller.close()
      }
      // Stop paid upstream work when the client leaves or cancels the request.
      request.signal.addEventListener('abort', cancel, { once: true })
      try {
        send({
          type: 'progress',
          stage: 'planning',
          message: 'Eingaben geprüft. Die KI erstellt den Aufgabenentwurf.',
        })
        const response = await generate(progress =>
          send({ type: 'progress', ...progress }),
        )
        const result = await response.json()
        send(
          response.ok
            ? { type: 'result', draft: result.draft }
            : { type: 'error', status: response.status, error: result.error },
        )
      } catch {
        if (!closed)
          send({
            type: 'error',
            status: 502,
            error:
              'Die Verbindung zum Studio wurde unterbrochen. Dein bisheriger Entwurf bleibt erhalten.',
          })
      } finally {
        request.signal.removeEventListener('abort', cancel)
        stopHeartbeat()
        if (!closed) {
          closed = true
          controller.close()
        }
      }
    },
    cancel() {
      closed = true
      stopHeartbeat()
      disconnected.abort()
    },
  })
  return new Response(stream, {
    headers: {
      'content-type': 'text/event-stream; charset=utf-8',
      'cache-control': 'no-store, no-transform',
      'x-accel-buffering': 'no',
    },
  })
}
