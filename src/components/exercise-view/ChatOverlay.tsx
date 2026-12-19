import { useEffect, useMemo, useRef, useState, type PointerEvent } from 'react'
import { createPortal } from 'react-dom'
import clsx from 'clsx'
import { FaIcon } from '../ui/FaIcon'
import {
  faArrowLeft,
  faArrowRight,
  faBookOpen,
  faCamera,
  faClipboardCheck,
  faCommentDots,
  faFaceLaughBeam,
  faImage,
  faLightbulb,
  faMountain,
  faPaperPlane,
  faPenNib,
  faRotateLeft,
  faRotateRight,
  faRoute,
  faTrash,
  faXmark,
} from '@fortawesome/free-solid-svg-icons'
import TextareaAutosize from 'react-textarea-autosize'
import ReactMarkdown from 'react-markdown'
import remarkMath from 'remark-math'
import rehypeKatex from 'rehype-katex'
import {
  ExerciseViewStore,
  type ChatLearningMode,
} from './state/exercise-view-store'
import { exercisesData } from '@/content/exercises'
import { PlayerProfileStore } from '../../../store/player-profile-store'
import { htmlToPromptText } from '@/helper/ai-context'
import { normalizeMathForMarkdown } from '@/helper/markdown-math'
import { extractor } from './extractor/extractor'
import { useTutorial } from '@/components/onboarding/TutorialProvider'
import { GiselaAvatar } from '@/components/gisela/GiselaAvatar'
import { Gisela } from '@/components/gisela/Gisela'
import styles from './ChatOverlay.module.css'

type LearningMode = ChatLearningMode

type ErrorReview = {
  confidence: number
  label: string
  targetText: string
}

type ImageAnalysis = {
  confidence: number
  observation: string
}

type ChatMessage = {
  id: string
  role: 'user' | 'assistant'
  content: string
  createdAt: number
  attachment?: {
    kind: 'image'
    src: string
    name?: string
    analysis?: ImageAnalysis
    review?: ErrorReview
  }
}

type PromptPart =
  | { type: 'text'; text: string }
  | { type: 'image'; image: string }

type PromptMessage = {
  id?: string
  role: 'system' | 'user' | 'assistant'
  content: string | PromptPart[]
}

type Attachment = {
  kind: 'image'
  src: string
  name?: string
  analysis?: ImageAnalysis
  review?: ErrorReview
}

type StrokePoint = {
  x: number
  y: number
}

type Stroke = {
  points: StrokePoint[]
}

function stripInternalPromptMarkers(text: string) {
  return text
    .replace(/(?:AUFGABENSTELLUNG|INTERNE_MUSTERLOESUNG)_(?:BEGINN|ENDE)/g, '')
    .replace(/\n{3,}/g, '\n\n')
}

function hasDegenerateModelOutput(text: string) {
  return text.includes('\uFFFD') || /([()[\]{}])\1{15,}/.test(text)
}

function readFileAsDataUrl(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result ?? ''))
    reader.onerror = () =>
      reject(new Error('Datei konnte nicht gelesen werden.'))
    reader.readAsDataURL(file)
  })
}

async function prepareImage(file: File) {
  const original = await readFileAsDataUrl(file)

  try {
    const image = await new Promise<HTMLImageElement>((resolve, reject) => {
      const element = new Image()
      element.onload = () => resolve(element)
      element.onerror = () =>
        reject(new Error('Bild konnte nicht geladen werden.'))
      element.src = original
    })

    const maxEdge = 1600
    const scale = Math.min(1, maxEdge / Math.max(image.width, image.height))
    const canvas = document.createElement('canvas')
    canvas.width = Math.max(1, Math.round(image.width * scale))
    canvas.height = Math.max(1, Math.round(image.height * scale))

    const context = canvas.getContext('2d')
    if (!context) return original

    context.fillStyle = '#ffffff'
    context.fillRect(0, 0, canvas.width, canvas.height)
    context.drawImage(image, 0, 0, canvas.width, canvas.height)

    return canvas.toDataURL('image/jpeg', 0.86)
  } catch {
    return original
  }
}

function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n))
}

const HUMOR_CONTEXTS = [
  'Eine Pinguin-Eisdiele, in der die Kugeln schneller schmelzen als verkauft werden',
  'Eine Roboter-WG, die Ladekabel, Akkus und Haushaltsdienste organisiert',
  'Ein Superhelden-Büro mit sehr gewöhnlichen Alltagsproblemen',
  'Eine Zauberschule mit eigenwilligen Besen und misslungenen Tränken',
  'Ein Tier-Sportfest mit ungewöhnlichen Disziplinen',
  'Außerirdische bei ihrem ersten Besuch in einem irdischen Supermarkt',
  'Eine Piratencrew, die Pizza statt Schätze ausliefert',
  'Zeitreisende, die ständig zu früh oder zu spät ankommen',
  'Ein Detektivbüro, das das Verschwinden von Pausensnacks untersucht',
  'Eine Drachenfeuerwehr, bei der ausgerechnet die Drachen löschen müssen',
  'Ein Geisterhotel mit überraschend pingeligen Gästen',
  'Sprechende Schulsachen auf einem chaotischen Klassenausflug',
] as const

// Der Rundgang endet mit einem echten Tipp; dessen Start/Ende meldet der Chat.
const TUTORIAL_DEMO_MODE: LearningMode = 'tipp'

// Hilfe-Übersicht: drei klare Wege statt aller Modi. Leicht/schwer/Humor
// bleiben technisch erhalten, werden aber nicht mehr angeboten.
const HELP_MODES: LearningMode[] = ['tipp', 'schritt', 'erklaeren']

function shuffleHumorContexts(previous?: string) {
  const contexts = [...HUMOR_CONTEXTS]

  for (let index = contexts.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1))
    ;[contexts[index], contexts[swapIndex]] = [
      contexts[swapIndex],
      contexts[index],
    ]
  }

  if (previous && contexts[0] === previous) {
    ;[contexts[0], contexts[1]] = [contexts[1], contexts[0]]
  }

  return contexts
}

function getModeCardCopy(mode: LearningMode) {
  switch (mode) {
    case 'leicht':
      return { title: 'Leichter machen' }
    case 'schwer':
      return { title: 'Schwerer machen', intro: 'Schwierigere Aufgabe' }
    case 'schritt':
      return {
        title: 'Schritt für Schritt',
        intro: 'Wir gehen die Aufgabe gemeinsam durch',
      }
    case 'tipp':
      return {
        title: 'Tipp',
        intro: 'Ein Denkanstoß, ohne die Lösung zu verraten',
      }
    case 'humor':
      return { title: 'Lustige Aufgaben', intro: 'Eine Aufgabe zum Schmunzeln' }
    case 'pruefen':
      return { title: 'Lösungsweg prüfen', intro: 'Feedback zu deiner Lösung' }
    case 'erklaeren':
      return {
        title: 'Erklär mir die Lösung',
        intro: 'Vollständiger Weg mit Begründung',
      }
  }
}

function getLearningCopy(mode: LearningMode) {
  switch (mode) {
    case 'erklaeren':
      return {
        title: 'Lösung verstehen',
        intro: '',
        starter:
          'Wie kommt man darauf? Ich habe die Lösung bereits gesehen. Erkläre den Lösungsweg einschließlich des Ergebnisses verständlich. Zeige die nötigen Zwischenrechnungen und begründe entscheidende Schritte. Verwende klare Sätze und erkläre bei Bedarf Fachwörter. Schreibe alle Formeln und Einheiten als gültiges KaTeX in Markdown.',
      }
    case 'leicht':
      return {
        title: 'Leichtere Aufgabe',
        intro: '',
        starter:
          'Erstelle eine leichtere Variante derselben Aufgabe. Halte den Aufgabentyp gleich und vereinfache nur Zahlen, Formen oder Werte. Gib mir die neue Aufgabe, nicht die Lösung der Originalaufgabe.',
      }
    case 'schwer':
      return {
        title: 'Schwerere Aufgabe',
        intro:
          'Gleicher Aufgabentyp, aber anspruchsvoller und etwas näher an Prüfungsniveau.',
        starter:
          'Erstelle eine schwerere Variante derselben Aufgabe. Halte den Aufgabentyp gleich und erschwere nur Zahlen, Formen oder Werte. Dabei soll auch kleiner Transfer notwendig sein. Gib mir die neue Aufgabe, nicht die Lösung der Originalaufgabe.',
      }
    case 'schritt':
      return {
        title: 'Erkläre mir die Aufgabe Schritt-für-Schritt',
        intro:
          'Wir gehen gemeinsam und in einfacher Sprache durch die Aufgabe. Bitte stelle nur wenige, größere Fragen.',
        starter:
          'Starte einen sehr einfachen, ruhigen Dialog zur Originalaufgabe. Verwende einfache Sprache. Stelle lieber wenige, größere Fragen statt viele kleine. Warte nach jeder Antwort auf mich und gib keine komplette Lösung.',
      }
    case 'tipp':
      return {
        title: 'Gib mir einen guten Tipp',
        intro: 'Nur ein klarer, hilfreicher Hinweis. Keine komplette Lösung.',
        starter:
          'Gib mir genau einen nützlichen Tipp zur Originalaufgabe. Leite den Tipp aus dem ersten fachlich sinnvollen Schritt der internen Musterlösung ab. Hilf mir, diesen Schritt selbst zu erkennen, ohne ihn auszurechnen oder das Ergebnis zu verraten. Antworte kurz, klar und in einfacher Sprache.',
      }
    case 'humor':
      return {
        title: 'Humorvolle Aufgabe',
        intro: 'Gleiche Kompetenz, aber mit einer überraschenden Geschichte.',
        starter:
          'Erstelle eine neue, humorvolle Aufgabe zur gleichen fachlichen Kompetenz und auf dem gleichen Schwierigkeitsniveau. Die Aufgabe soll mich zum Schmunzeln bringen und trotzdem klar und gut lösbar sein. Gib nur die neue Aufgabe aus, nicht die Lösung.',
      }
    case 'pruefen':
      return {
        title: 'Prüfe meinen Lösungsweg',
        intro: 'Die KI überprüft deine Idee.',
        starter:
          'Schicke mir jetzt deinen Lösungsweg. Du kannst ihn schreiben, scribbeln oder fotografieren.',
      }
  }
}

function ModeCard(props: {
  mode: LearningMode
  onClick: (mode: LearningMode) => void
}) {
  const copy = getModeCardCopy(props.mode)
  const icon =
    props.mode === 'leicht'
      ? faLightbulb
      : props.mode === 'schwer'
        ? faMountain
        : props.mode === 'schritt'
          ? faRoute
          : props.mode === 'tipp'
            ? faCommentDots
            : props.mode === 'humor'
              ? faFaceLaughBeam
              : props.mode === 'erklaeren'
                ? faBookOpen
                : faClipboardCheck

  return (
    <button
      data-tutorial={`chat-mode-${props.mode}`}
      type="button"
      className={`${styles.modeCard} group w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-left shadow-sm transition hover:border-blue-300 hover:bg-blue-50/40 hover:shadow-md active:scale-[0.99]`}
      onClick={() => props.onClick(props.mode)}
    >
      <div className={styles.modeContent}>
        <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-blue-100 text-blue-700 transition group-hover:bg-blue-600 group-hover:text-white">
          <FaIcon icon={icon} className="h-3.5 w-3.5" />
        </div>
        <div className={`${styles.modeTitle} min-w-0`}>
          <div className="text-sm font-semibold leading-4 text-slate-900">
            {copy.title}
          </div>
          {copy.intro && (
            <div className="mt-0.5 text-xs leading-snug text-slate-600">
              {copy.intro}
            </div>
          )}
        </div>
        <span className={`${styles.modeArrow} text-slate-300`}>
          <FaIcon icon={faArrowRight} className="h-3 w-3" />
        </span>
      </div>
    </button>
  )
}

function MarkdownBubble({
  content,
  user,
  attachment,
}: {
  content: string
  user: boolean
  attachment?: Attachment
}) {
  return (
    <div
      className={clsx(
        'max-w-[88%] rounded-2xl px-3 py-2 text-sm break-words shadow-sm',
        user ? 'ml-auto bg-blue-600 text-white' : 'bg-white text-slate-900',
      )}
    >
      {user ? (
        <div className="space-y-2">
          {content ? <div>{content}</div> : null}
          {attachment?.kind === 'image' ? (
            <div className="space-y-1.5">
              <div className="mx-auto w-fit max-w-full">
                <img
                  src={attachment.src}
                  alt={attachment.name ?? 'Anhang'}
                  className="block h-auto max-h-72 w-auto max-w-full rounded-xl border border-white/20"
                />
              </div>
              {attachment.review ? (
                <div className="rounded-lg bg-white/95 px-2 py-1 text-xs font-semibold text-red-700">
                  Erkannter Fehler:{' '}
                  {attachment.review.label || attachment.review.targetText}
                </div>
              ) : null}
              {attachment.analysis?.observation ? (
                <div className="rounded-lg bg-white/90 px-2 py-1 text-xs font-medium text-slate-700 [&_p]:m-0">
                  <span>Bildanalyse: </span>
                  <ReactMarkdown
                    remarkPlugins={[remarkMath]}
                    rehypePlugins={[rehypeKatex]}
                    components={{
                      p: ({ children }) => <span>{children}</span>,
                    }}
                  >
                    {normalizeMathForMarkdown(attachment.analysis.observation)}
                  </ReactMarkdown>
                </div>
              ) : null}
            </div>
          ) : null}
        </div>
      ) : (
        <ReactMarkdown
          remarkPlugins={[remarkMath]}
          rehypePlugins={[rehypeKatex]}
        >
          {normalizeMathForMarkdown(stripInternalPromptMarkers(content))}
        </ReactMarkdown>
      )}
    </div>
  )
}

async function readStreamingText(
  response: Response,
  onChunk: (chunk: string) => void,
) {
  if (!response.body) {
    throw new Error('Keine Streaming-Antwort verfügbar.')
  }

  const reader = response.body.getReader()
  const decoder = new TextDecoder()
  while (true) {
    const { value, done } = await reader.read()
    if (done) break
    onChunk(decoder.decode(value, { stream: true }))
  }

  const finalChunk = decoder.decode()
  if (finalChunk) onChunk(finalChunk)
}

function buildImagePart(attachment: Attachment): PromptPart {
  return { type: 'image', image: attachment.src }
}

function buildAttachmentContext(attachment: Attachment) {
  const parts: string[] = []
  if (attachment.analysis?.observation) {
    parts.push(
      `Bisherige Bildanalyse: ${attachment.analysis.observation} ` +
        `(Sicherheit: ${Math.round(attachment.analysis.confidence * 100)}%).`,
    )
  }
  if (attachment.review) {
    parts.push(
      `Bisherige Fehleranalyse: ${attachment.review.label}. ` +
        `Zuvor besprochener Ausdruck: ${attachment.review.targetText}.`,
    )
  }
  return parts.join('\n')
}

export function ChatOverlay({ mobileHeightVh }: { mobileHeightVh: number }) {
  const { notifyTutorial, stepId } = useTutorial()
  const courseId = PlayerProfileStore.useState(s => s.currentExam)
  const chatOverlay = ExerciseViewStore.useState(s => s.chatOverlay)
  const messages = ExerciseViewStore.useState(s => s.chatMessages)
  const pending = ExerciseViewStore.useState(s => s.chatPending)
  const mode = ExerciseViewStore.useState(s => s.chatMode)
  useEffect(() => {
    if (stepId === 'chat-review' && chatOverlay === 'chat' && mode)
      notifyTutorial('chat-conversation-ready')
  }, [stepId, chatOverlay, mode, notifyTutorial])
  const queuedChatSubmission = ExerciseViewStore.useState(
    s => s.queuedChatSubmission,
  )
  const navIndicatorPosition = ExerciseViewStore.useState(
    s => s.navIndicatorPosition,
  )
  const pages = ExerciseViewStore.useState(s => s.pages)
  const currentExerciseId = ExerciseViewStore.useState(s => s.id)
  const exerciseIDs = ExerciseViewStore.useState(s => s._exerciseIDs)
  const exerciseData = ExerciseViewStore.useState(s => s.data)
  const exerciseDataPerExercise = ExerciseViewStore.useState(
    s => s.dataPerExercise,
  )

  const [input, setInput] = useState('')
  const [draft, setDraft] = useState('')
  const [attachment, setAttachment] = useState<Attachment | null>(null)
  const [scribbleOpen, setScribbleOpen] = useState(false)
  const [scribbleStrokeCount, setScribbleStrokeCount] = useState(0)
  const [cameraOpen, setCameraOpen] = useState(false)
  const [cameraStarting, setCameraStarting] = useState(false)
  const [cameraError, setCameraError] = useState<string | null>(null)
  const [mounted, setMounted] = useState(false)
  const [useSideChat, setUseSideChat] = useState(false)

  const scrollRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)
  const galleryInputRef = useRef<HTMLInputElement>(null)
  const cameraVideoRef = useRef<HTMLVideoElement>(null)
  const cameraStreamRef = useRef<MediaStream | null>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const resizeObserverRef = useRef<ResizeObserver | null>(null)
  const abortRef = useRef<AbortController | null>(null)
  const streamMessageIdRef = useRef<string | null>(null)
  const requestSeqRef = useRef(0)
  const conversationKeyRef = useRef('')
  const resetConversationRef = useRef<(keepMode?: boolean) => void>(() => {})
  const startModeRef = useRef<(selectedMode: LearningMode) => void>(() => {})
  const startWithSubmissionRef = useRef<
    (
      mode: 'tipp' | 'schritt',
      submission?: { images: string[]; feedback: string | null },
    ) => void
  >(() => {})
  const [freeQuestion, setFreeQuestion] = useState('')
  const submitReplyRef = useRef<
    (
      text: string,
      nextAttachment: Attachment | null,
      replyMode: LearningMode,
    ) => boolean
  >(() => false)
  const strokesRef = useRef<Stroke[]>([])
  const currentStrokeRef = useRef<Stroke | null>(null)
  const drawingRef = useRef(false)
  const humorContextQueueRef = useRef<string[]>([])
  const previousHumorContextRef = useRef<string>()

  const currentPage = pages[navIndicatorPosition]
  const contextIndex = currentPage?.context
  const exerciseId = contextIndex
    ? exerciseIDs[parseInt(contextIndex, 10) - 1]
    : currentExerciseId
  const currentData = contextIndex
    ? exerciseDataPerExercise[contextIndex]
    : exerciseData
  const exercise = exercisesData[exerciseId]

  const setMode = (nextMode: LearningMode | null) => {
    ExerciseViewStore.update(s => {
      s.chatMode = nextMode
    })
  }

  const activePart =
    currentPage?.index === 'single' ? undefined : currentPage?.index
  const { taskContext, solutionReferenceContext, visualsTextOnly } =
    useMemo(() => {
      if (!exercise) {
        return {
          taskContext: '',
          solutionReferenceContext: '',
          visualsTextOnly: false,
        }
      }

      const taskHtml = extractor(exercise, currentData, {
        pageIndex: activePart,
        includeSolution: false,
        includeCorrectionHints: false,
        includeIntroLabel: true,
      })
      const solutionHtml = extractor(exercise, currentData, {
        pageIndex: activePart,
        includeSolution: true,
        includeCorrectionHints: false,
        includeIntroLabel: true,
      })

      return {
        taskContext: htmlToPromptText(taskHtml),
        visualsTextOnly: /<svg\b|<img\b/i.test(taskHtml),
        solutionReferenceContext: htmlToPromptText(solutionHtml),
      }
    }, [exercise, currentData, activePart])

  const clearCanvas = () => {
    strokesRef.current = []
    currentStrokeRef.current = null
    drawingRef.current = false
    setScribbleStrokeCount(0)
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (canvas && ctx) {
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      ctx.fillStyle = '#ffffff'
      ctx.fillRect(0, 0, canvas.width, canvas.height)
    }
  }

  const resizeCanvas = () => {
    const canvas = canvasRef.current
    if (!canvas) return

    const rect = canvas.getBoundingClientRect()
    const dpr = window.devicePixelRatio || 1
    const width = Math.max(1, Math.round(rect.width * dpr))
    const height = Math.max(1, Math.round(rect.height * dpr))

    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width
      canvas.height = height
    }

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    ctx.setTransform(1, 0, 0, 1, 0, 0)
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    ctx.lineWidth = 2 * dpr
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    ctx.strokeStyle = '#0f172a'

    strokesRef.current.forEach(stroke => {
      if (stroke.points.length < 2) return
      ctx.beginPath()
      ctx.moveTo(
        stroke.points[0].x * canvas.width,
        stroke.points[0].y * canvas.height,
      )
      stroke.points.slice(1).forEach(point => {
        ctx.lineTo(point.x * canvas.width, point.y * canvas.height)
      })
      ctx.stroke()
    })
  }

  const undoScribbleStroke = () => {
    if (strokesRef.current.length === 0) return

    strokesRef.current = strokesRef.current.slice(0, -1)
    currentStrokeRef.current = null
    drawingRef.current = false
    setScribbleStrokeCount(strokesRef.current.length)
    resizeCanvas()
  }

  const drawPoint = (point: StrokePoint) => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return

    const stroke = currentStrokeRef.current
    if (!stroke) return

    const last = stroke.points[stroke.points.length - 2]
    const next = stroke.points[stroke.points.length - 1]
    if (!last || !next) return

    ctx.beginPath()
    ctx.moveTo(last.x * canvas.width, last.y * canvas.height)
    ctx.lineTo(next.x * canvas.width, next.y * canvas.height)
    ctx.stroke()
  }

  const startStroke = (e: PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current
    if (!canvas) return

    const rect = canvas.getBoundingClientRect()
    const point = {
      x: (e.clientX - rect.left) / rect.width,
      y: (e.clientY - rect.top) / rect.height,
    }

    drawingRef.current = true
    currentStrokeRef.current = { points: [point] }
    strokesRef.current.push(currentStrokeRef.current)
    setScribbleStrokeCount(strokesRef.current.length)
  }

  const addPoint = (e: PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return
    const canvas = canvasRef.current
    if (!canvas || !currentStrokeRef.current) return

    const rect = canvas.getBoundingClientRect()
    const point = {
      x: clamp((e.clientX - rect.left) / rect.width, 0, 1),
      y: clamp((e.clientY - rect.top) / rect.height, 0, 1),
    }

    currentStrokeRef.current.points.push(point)
    drawPoint(point)
  }

  const endStroke = () => {
    drawingRef.current = false
    currentStrokeRef.current = null
  }

  const makePromptContent = (
    text: string,
    nextAttachment: Attachment | null,
  ): string | PromptPart[] => {
    const parts: PromptPart[] = []
    if (text.trim()) {
      parts.push({ type: 'text', text: text.trim() })
    }
    if (nextAttachment?.kind === 'image') {
      const attachmentContext = buildAttachmentContext(nextAttachment)
      if (attachmentContext) {
        parts.push({ type: 'text', text: attachmentContext })
      }
      parts.push(buildImagePart(nextAttachment))
    }
    if (parts.length === 0) return ''
    if (parts.length === 1 && parts[0].type === 'text') {
      return parts[0].text
    }
    return parts
  }

  const buildRequestMessages = (
    transcript: ChatMessage[],
    extraUser?: string,
    extraAttachment?: Attachment | null,
  ) => {
    const convo = transcript.map<PromptMessage>(m => {
      const content = makePromptContent(
        stripInternalPromptMarkers(m.content),
        m.attachment ?? null,
      )
      return { role: m.role, content, id: m.id }
    })

    const out: PromptMessage[] = [
      {
        role: 'system',
        content: JSON.stringify({
          type: 'Aktuelle Aufgabenstellung',
          activePart: activePart ?? 'single',
          statement: taskContext,
          visuals: visualsTextOnly ? 'text_only' : 'not_present',
        }),
      },
      {
        role: 'system',
        content: JSON.stringify({
          type: 'Interne fachliche Referenz',
          notStudentWork: true,
          reference: solutionReferenceContext,
        }),
      },
      ...convo,
    ]

    if (extraUser || extraAttachment) {
      const content = makePromptContent(
        extraUser ?? '',
        extraAttachment ?? null,
      )
      out.push({
        role: 'user',
        content,
      })
    }

    return out
  }

  const resetComposer = () => {
    setInput('')
    setDraft('')
    setAttachment(null)
    setScribbleOpen(false)
    setCameraOpen(false)
    setCameraError(null)
    if (inputRef.current) inputRef.current.value = ''
    if (galleryInputRef.current) galleryInputRef.current.value = ''
  }

  const resetConversation = (keepMode = false) => {
    abortRef.current?.abort()
    streamMessageIdRef.current = null
    requestSeqRef.current += 1
    resetComposer()
    ExerciseViewStore.update(s => {
      s.chatMessages = []
      s.chatPending = false
      s.queuedChatSubmission = null
      if (!keepMode) s.chatMode = null
    })
    clearCanvas()
  }
  resetConversationRef.current = resetConversation

  const appendAssistantPlaceholder = (id: string) => {
    ExerciseViewStore.update(s => {
      s.chatPending = true
      s.chatMessages = [
        ...s.chatMessages,
        {
          id,
          role: 'assistant',
          content: '',
          createdAt: Date.now(),
        },
      ]
    })
  }

  const updateAssistantMessage = (nextContent: string) => {
    const streamId = streamMessageIdRef.current
    if (!streamId) return

    ExerciseViewStore.update(s => {
      s.chatMessages = s.chatMessages.map(msg =>
        msg.id === streamId ? { ...msg, content: nextContent } : msg,
      )
    })
  }

  const sendToAI = async (
    selectedMode: LearningMode,
    transcript: ChatMessage[],
    extraUser?: string,
    extraAttachment?: Attachment | null,
    extraUserMessageId?: string,
  ) => {
    if (!taskContext || !solutionReferenceContext) {
      if (selectedMode === TUTORIAL_DEMO_MODE)
        notifyTutorial('chat-demo-failed')
      return
    }

    abortRef.current?.abort()
    const controller = new AbortController()
    abortRef.current = controller
    const requestId = ++requestSeqRef.current

    const assistantId = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
    streamMessageIdRef.current = assistantId
    appendAssistantPlaceholder(assistantId)
    const wantsReview =
      selectedMode === 'pruefen' && !!extraAttachment && !!extraUserMessageId

    try {
      const requestBody = JSON.stringify({
        messages: buildRequestMessages(transcript, extraUser, extraAttachment),
        stream: !wantsReview,
        review: wantsReview,
        learningMode: selectedMode,
        courseId,
        exerciseId,
      })
      const requestAI = () =>
        fetch('/api/va89kjds', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          signal: controller.signal,
          body: requestBody,
        })

      const response = await requestAI()
      if (requestSeqRef.current !== requestId || controller.signal.aborted)
        return

      if (!response.ok) {
        let detail = `Request failed with status ${response.status}`
        try {
          const json = await response.json()
          detail = json?.detail ?? json?.error ?? detail
        } catch {}
        throw new Error(detail)
      }

      if (wantsReview) {
        const result = (await response.json()) as {
          text?: string
          imageAnalysis?: ImageAnalysis | null
          review?: ErrorReview | null
        }
        const feedback =
          result.text?.trim() ||
          'Ich kann deine Einreichung noch nicht sicher beurteilen. Bitte versuche es mit einer deutlicheren Darstellung.'

        updateAssistantMessage(feedback)
        if (result.review || result.imageAnalysis) {
          ExerciseViewStore.update(s => {
            s.chatMessages = s.chatMessages.map(message =>
              message.id === extraUserMessageId && message.attachment
                ? {
                    ...message,
                    attachment: {
                      ...message.attachment,
                      analysis: result.imageAnalysis ?? undefined,
                      review: result.review ?? undefined,
                    },
                  }
                : message,
            )
          })
        }

        if (requestSeqRef.current === requestId) {
          setDraft('')
          streamMessageIdRef.current = null
          ExerciseViewStore.update(s => {
            s.chatPending = false
          })
        }
        return
      }

      let accumulated = ''
      await readStreamingText(response, chunk => {
        if (requestSeqRef.current !== requestId || controller.signal.aborted)
          return
        accumulated += chunk
        setDraft(accumulated)
        updateAssistantMessage(accumulated)
      })
      if (requestSeqRef.current !== requestId || controller.signal.aborted)
        return

      if (hasDegenerateModelOutput(accumulated)) {
        const retryResponse = await requestAI()
        if (requestSeqRef.current !== requestId || controller.signal.aborted)
          return
        if (!retryResponse.ok) {
          throw new Error(`Retry failed with status ${retryResponse.status}`)
        }

        accumulated = ''
        setDraft('')
        updateAssistantMessage('')
        await readStreamingText(retryResponse, chunk => {
          if (requestSeqRef.current !== requestId || controller.signal.aborted)
            return
          accumulated += chunk
          setDraft(accumulated)
          updateAssistantMessage(accumulated)
        })

        if (hasDegenerateModelOutput(accumulated)) {
          throw new Error('Degenerate model output after retry')
        }
      }

      if (!accumulated.trim()) throw new Error('Empty model output')

      if (requestSeqRef.current === requestId && !controller.signal.aborted) {
        setDraft('')
        streamMessageIdRef.current = null
        ExerciseViewStore.update(s => {
          s.chatPending = false
        })
        if (selectedMode === TUTORIAL_DEMO_MODE)
          notifyTutorial('chat-demo-ready')
      }
    } catch (error: any) {
      if (error?.name === 'AbortError' || requestSeqRef.current !== requestId)
        return

      const errorMessage =
        typeof error?.message === 'string' ? error.message : ''
      const fallback =
        errorMessage.includes('nicht konfiguriert') ||
        errorMessage.includes('deaktiviert')
          ? errorMessage
          : 'Die KI-Antwort konnte gerade nicht geladen werden. Bitte versuche es noch einmal.'

      ExerciseViewStore.update(s => {
        s.chatMessages = s.chatMessages.map(msg =>
          msg.id === assistantId ? { ...msg, content: fallback } : msg,
        )
      })

      if (requestSeqRef.current === requestId) {
        setDraft('')
        streamMessageIdRef.current = null
        ExerciseViewStore.update(s => {
          s.chatPending = false
        })
        if (selectedMode === TUTORIAL_DEMO_MODE)
          notifyTutorial('chat-demo-failed')
      }
    }
  }

  const beginModeConversation = (selectedMode: LearningMode) => {
    if (selectedMode === 'pruefen') {
      ExerciseViewStore.update(s => {
        s.chatMessages = [
          ...s.chatMessages,
          {
            id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
            role: 'assistant',
            content: getLearningCopy(selectedMode).starter,
            createdAt: Date.now(),
          },
        ]
      })
      return
    }

    let starter = getLearningCopy(selectedMode).starter

    if (
      selectedMode === 'erklaeren' &&
      currentPage &&
      currentPage.index !== 'single'
    ) {
      starter += ` Erkläre ausschließlich die aktuell angezeigte Teilaufgabe ${currentPage.index}).`
    }

    if (selectedMode === 'humor') {
      if (humorContextQueueRef.current.length === 0) {
        humorContextQueueRef.current = shuffleHumorContexts(
          previousHumorContextRef.current,
        )
      }

      const humorContext = humorContextQueueRef.current.shift()
      if (humorContext) {
        previousHumorContextRef.current = humorContext
        starter += ` Verwende diesmal verbindlich diesen Kontext: ${humorContext}. Baue die notwendigen Angaben natürlich in diese Situation ein.`
      }
    }

    void sendToAI(selectedMode, [], starter)
  }

  const startMode = (selectedMode: LearningMode) => {
    resetConversation(false)
    setMode(selectedMode)
    if (selectedMode === TUTORIAL_DEMO_MODE) notifyTutorial('chat-demo-started')
    beginModeConversation(selectedMode)
  }
  startModeRef.current = startMode

  // Freie Frage aus der Übersicht: als Dialog (Schritt-Modus) beantworten.
  const askFreeQuestion = (text: string) => {
    const value = text.trim()
    if (!value || pending) return
    resetConversation(false)
    setMode('schritt')
    setFreeQuestion('')
    const userMessage: ChatMessage = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      role: 'user',
      content: value,
      createdAt: Date.now(),
    }
    ExerciseViewStore.update(s => {
      s.chatMessages = [userMessage]
    })
    void sendToAI('schritt', [], value, null, userMessage.id)
  }

  // Hilfe aus „Antwort prüfen“: Abgabe und Rückmeldung als Kontext mitgeben.
  const startWithSubmission = (
    selectedMode: 'tipp' | 'schritt',
    submission?: { images: string[]; feedback: string | null },
  ) => {
    resetConversation(false)
    setMode(selectedMode)
    const now = Date.now()
    const context: ChatMessage[] = []
    submission?.images.slice(0, 4).forEach((src, index) => {
      context.push({
        id: `${now}-abgabe-${index}`,
        role: 'user',
        content: index === 0 ? 'Meine Abgabe bei „Antwort prüfen“.' : '',
        createdAt: now,
        attachment: { kind: 'image', src, name: `Abgabe ${index + 1}` },
      })
    })
    if (submission?.feedback) {
      context.push({
        id: `${now}-rueckmeldung`,
        role: 'assistant',
        content: submission.feedback,
        createdAt: now,
      })
    }
    ExerciseViewStore.update(s => {
      s.chatMessages = context
    })
    const starter =
      getLearningCopy(selectedMode).starter +
      (context.length
        ? ' Knüpfe an meine eingereichte Lösung und die Rückmeldung dazu an, besonders an den genannten Fehler.'
        : '')
    void sendToAI(selectedMode, context, starter)
  }
  startWithSubmissionRef.current = startWithSubmission

  const submitReply = (
    text: string,
    nextAttachment: Attachment | null,
    replyMode: LearningMode | null = mode,
  ) => {
    const value = text.trim()
    if ((!value && !nextAttachment) || pending || !replyMode) return false

    const userMessage: ChatMessage = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      role: 'user',
      content: value,
      createdAt: Date.now(),
      attachment: nextAttachment ?? undefined,
    }

    ExerciseViewStore.update(s => {
      s.chatMessages = [...s.chatMessages, userMessage]
    })

    setInput('')
    setDraft('')
    setAttachment(null)
    setScribbleOpen(false)
    if (inputRef.current) inputRef.current.value = ''
    if (galleryInputRef.current) galleryInputRef.current.value = ''

    void sendToAI(
      replyMode,
      messages,
      value,
      userMessage.attachment,
      userMessage.id,
    )
    return true
  }
  submitReplyRef.current = (text, nextAttachment, replyMode) =>
    submitReply(text, nextAttachment, replyMode)

  const sendUserReply = () => {
    submitReply(input, attachment)
  }

  const sendImageImmediately = async (file: File | undefined) => {
    if (!file) return

    const src = await prepareImage(file)
    submitReply(input, { kind: 'image', src, name: file.name })
  }

  const openCamera = () => {
    if (pending || !mode) return
    setScribbleOpen(false)
    setCameraError(null)
    setCameraOpen(true)
  }

  const captureCameraPhoto = () => {
    const video = cameraVideoRef.current
    if (!video || video.videoWidth === 0 || video.videoHeight === 0) {
      setCameraError('Das Kamerabild ist noch nicht bereit. Bitte kurz warten.')
      return
    }

    const maxEdge = 1600
    const scale = Math.min(
      1,
      maxEdge / Math.max(video.videoWidth, video.videoHeight),
    )
    const canvas = document.createElement('canvas')
    canvas.width = Math.max(1, Math.round(video.videoWidth * scale))
    canvas.height = Math.max(1, Math.round(video.videoHeight * scale))

    const context = canvas.getContext('2d')
    if (!context) {
      setCameraError('Das Foto konnte nicht erstellt werden.')
      return
    }

    context.drawImage(video, 0, 0, canvas.width, canvas.height)
    const src = canvas.toDataURL('image/jpeg', 0.86)
    setCameraOpen(false)
    submitReply(input, { kind: 'image', src, name: 'Kamerafoto.jpg' })
  }

  useEffect(() => {
    setMounted(true)

    const mediaQuery = window.matchMedia('(min-width: 1250px)')
    const updateLayout = () => setUseSideChat(mediaQuery.matches)

    updateLayout()
    mediaQuery.addEventListener('change', updateLayout)

    return () => mediaQuery.removeEventListener('change', updateLayout)
  }, [])

  useEffect(() => {
    if (!cameraOpen) return

    let cancelled = false
    const videoElement = cameraVideoRef.current
    setCameraStarting(true)
    setCameraError(null)

    const startCamera = async () => {
      if (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia) {
        setCameraError(
          'Die Kamera ist in diesem Browser nicht verfügbar. Öffne die App über HTTPS oder localhost.',
        )
        setCameraStarting(false)
        return
      }

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          audio: false,
          video: {
            facingMode: { ideal: 'environment' },
            width: { ideal: 1920 },
            height: { ideal: 1080 },
          },
        })

        if (cancelled) {
          stream.getTracks().forEach(track => track.stop())
          return
        }

        cameraStreamRef.current = stream
        if (videoElement) {
          videoElement.srcObject = stream
          await videoElement.play()
        }
      } catch (error: any) {
        const message =
          error?.name === 'NotAllowedError'
            ? 'Der Kamerazugriff wurde nicht erlaubt. Bitte erlaube ihn in den Browser-Einstellungen.'
            : error?.name === 'NotFoundError'
              ? 'Auf diesem Gerät wurde keine Kamera gefunden.'
              : 'Die Kamera konnte nicht gestartet werden. Bitte versuche es erneut.'
        setCameraError(message)
      } finally {
        if (!cancelled) setCameraStarting(false)
      }
    }

    void startCamera()

    return () => {
      cancelled = true
      cameraStreamRef.current?.getTracks().forEach(track => track.stop())
      cameraStreamRef.current = null
      if (videoElement) videoElement.srcObject = null
    }
  }, [cameraOpen])

  useEffect(() => {
    const key = `${exerciseId}-${navIndicatorPosition}`

    if (conversationKeyRef.current && conversationKeyRef.current !== key) {
      resetConversationRef.current(false)
    }

    conversationKeyRef.current = key

    if (chatOverlay !== 'chat') {
      setCameraOpen(false)
      setScribbleOpen(false)
    }
  }, [chatOverlay, exerciseId, navIndicatorPosition])

  useEffect(() => {
    if (!queuedChatSubmission) return
    if (
      ExerciseViewStore.getRawState().queuedChatSubmission?.id !==
      queuedChatSubmission.id
    )
      return
    if ('kind' in queuedChatSubmission) {
      if (queuedChatSubmission.kind === 'start-mode') {
        startWithSubmissionRef.current(
          queuedChatSubmission.mode,
          queuedChatSubmission.submission,
        )
        return
      }
      startModeRef.current('erklaeren')
      return
    }
    if (pending) return

    const submission = queuedChatSubmission
    ExerciseViewStore.update(s => {
      if (s.queuedChatSubmission?.id === submission.id) {
        s.queuedChatSubmission = null
        s.chatMode = 'pruefen'
        s.chatOverlay = 'chat'
      }
    })

    submitReplyRef.current(submission.content, submission.attachment, 'pruefen')
  }, [queuedChatSubmission, pending])

  useEffect(() => {
    return () => {
      abortRef.current?.abort()
      ExerciseViewStore.update(s => {
        s.chatMessages = []
        s.chatPending = false
        s.chatMode = null
        s.queuedChatSubmission = null
      })
    }
  }, [])

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages.length, draft, pending])

  useEffect(() => {
    if (!scribbleOpen) return
    clearCanvas()
    const frame = requestAnimationFrame(() => {
      resizeCanvas()
    })

    const canvas = canvasRef.current
    if (!canvas) return () => cancelAnimationFrame(frame)

    resizeObserverRef.current?.disconnect()
    resizeObserverRef.current = new ResizeObserver(() => {
      resizeCanvas()
    })
    resizeObserverRef.current.observe(canvas)

    const onResize = () => resizeCanvas()
    window.addEventListener('resize', onResize)

    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('resize', onResize)
      resizeObserverRef.current?.disconnect()
    }
  }, [scribbleOpen])

  if (chatOverlay !== 'chat') return null

  const activeCopy = mode ? getLearningCopy(mode) : null
  const canSend = !pending && (!!input.trim() || !!attachment)

  const content = (
    <div
      data-tutorial="chat-content"
      className={clsx(useSideChat ? 'h-full' : 'px-3 pb-2')}
    >
      <div
        className={clsx(
          'flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white',
          useSideChat
            ? 'h-full shadow-[0_20px_60px_rgba(15,23,42,0.18)]'
            : 'shadow-inner',
        )}
        style={
          useSideChat
            ? undefined
            : {
                height: `${mobileHeightVh}dvh`,
                maxHeight: 'calc(100dvh - 7rem)',
              }
        }
      >
        {mode && (
          <div className="flex shrink-0 items-center justify-between px-3 py-2">
            <h2 className="sr-only">{activeCopy?.title}</h2>
            <button
              data-tutorial="chat-back"
              type="button"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-sm transition hover:bg-slate-100 active:scale-95"
              onClick={() => {
                resetConversation(false)
                notifyTutorial('chat-overview-open')
              }}
              aria-label="Zur Modusübersicht"
              title="Zur Modusübersicht"
            >
              <FaIcon icon={faArrowLeft} className="h-3.5 w-3.5" />
            </button>
            <button
              data-tutorial="chat-restart"
              type="button"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-sm transition hover:bg-slate-100 active:scale-95"
              onClick={() => {
                resetConversation(true)
                if (mode === TUTORIAL_DEMO_MODE)
                  notifyTutorial('chat-demo-started')
                beginModeConversation(mode)
              }}
              aria-label="Modus neu starten"
              title="Modus neu starten"
            >
              <FaIcon icon={faRotateRight} className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
        {!mode ? (
          <div className="min-h-0 flex-1 overflow-y-auto px-2.5 py-2.5">
            <div data-chat-welcome="true" className={styles.welcome}>
              <Gisela animated className={styles.welcomeGisela} />
              <div className={styles.welcomeBubble}>
                <h2>Wobei soll ich helfen?</h2>
              </div>
            </div>
            <div data-tutorial="chat-modes" className="grid grid-cols-1 gap-2">
              {HELP_MODES.map(helpMode => (
                <ModeCard key={helpMode} mode={helpMode} onClick={startMode} />
              ))}
              <form
                className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 py-1 pl-3 pr-1"
                onSubmit={event => {
                  event.preventDefault()
                  askFreeQuestion(freeQuestion)
                }}
              >
                <label htmlFor="gisela-free-question" className="sr-only">
                  Eigene Frage an Gisela
                </label>
                <input
                  id="gisela-free-question"
                  value={freeQuestion}
                  onChange={event => setFreeQuestion(event.target.value)}
                  placeholder="Eigene Frage an Gisela …"
                  className="min-w-0 flex-1 bg-transparent py-1.5 text-sm text-slate-900 outline-none placeholder:text-slate-500"
                />
                <button
                  type="submit"
                  disabled={!freeQuestion.trim()}
                  aria-label="Frage senden"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-600 text-white transition hover:bg-blue-700 disabled:bg-slate-300"
                >
                  <FaIcon icon={faPaperPlane} className="h-3.5 w-3.5" />
                </button>
              </form>
            </div>
          </div>
        ) : (
          <>
            <div
              data-tutorial="chat-messages"
              ref={scrollRef}
              className="flex-1 space-y-3 overflow-y-auto bg-slate-50 px-3 py-3"
            >
              {messages
                .filter(m => m.content || m.attachment)
                .map(m => (
                  <div
                    key={m.id}
                    className={clsx(
                      'flex',
                      m.role === 'user' ? 'justify-end' : 'justify-start',
                    )}
                  >
                    <MarkdownBubble
                      content={m.content}
                      user={m.role === 'user'}
                      attachment={m.attachment}
                    />
                  </div>
                ))}

              {pending && (
                <div
                  role="status"
                  aria-live="polite"
                  className="flex items-center gap-3 py-2"
                >
                  <GiselaAvatar
                    expression="thinking"
                    decorative
                    className="h-16 w-16"
                  />
                  <span className="text-sm text-slate-600">
                    Gisela denkt nach …
                  </span>
                </div>
              )}
            </div>

            {scribbleOpen && (
              <div className="border-t border-slate-200 bg-white px-3 py-3">
                <div className="mb-2 flex items-center justify-between">
                  <div className="text-xs font-semibold uppercase tracking-[0.18em] text-blue-700">
                    Scribble
                  </div>
                  <button
                    type="button"
                    className="rounded-full bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-200"
                    onClick={() => {
                      clearCanvas()
                      setScribbleOpen(false)
                    }}
                  >
                    Schließen
                  </button>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-2 shadow-sm">
                  <canvas
                    ref={canvasRef}
                    className="h-44 w-full touch-none rounded-xl bg-white"
                    onPointerDown={e => {
                      ;(e.currentTarget as HTMLCanvasElement).setPointerCapture(
                        e.pointerId,
                      )
                      startStroke(e)
                    }}
                    onPointerMove={addPoint}
                    onPointerUp={endStroke}
                    onPointerCancel={endStroke}
                    onPointerLeave={endStroke}
                  />
                  <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        className="rounded-full bg-white px-3 py-1.5 text-xs font-medium text-slate-700 shadow-sm transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
                        onClick={undoScribbleStroke}
                        disabled={scribbleStrokeCount === 0}
                      >
                        <FaIcon icon={faRotateLeft} className="mr-1" />
                        Undo
                      </button>
                      <button
                        type="button"
                        className="rounded-full bg-white px-3 py-1.5 text-xs font-medium text-slate-700 shadow-sm transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
                        onClick={clearCanvas}
                        disabled={scribbleStrokeCount === 0}
                      >
                        <FaIcon icon={faTrash} className="mr-1" />
                        Löschen
                      </button>
                    </div>
                    <button
                      type="button"
                      className="rounded-full bg-blue-600 px-3 py-1.5 text-xs font-medium text-white shadow-sm transition hover:bg-blue-700"
                      onClick={() => {
                        const canvas = canvasRef.current
                        if (!canvas) return
                        const src = canvas.toDataURL('image/png')
                        setMode('pruefen')
                        submitReply(
                          input,
                          { kind: 'image', src, name: 'Scribble' },
                          'pruefen',
                        )
                      }}
                    >
                      Scribble prüfen
                    </button>
                  </div>
                </div>
              </div>
            )}

            {attachment && (
              <div className="border-t border-slate-200 bg-white px-3 py-2">
                <div className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-2">
                  <img
                    src={attachment.src}
                    alt={attachment.name ?? 'Bildvorschau'}
                    className="h-20 w-20 rounded-xl border border-slate-200 object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-semibold uppercase tracking-[0.18em] text-blue-700">
                      Anhang
                    </div>
                    <div className="mt-1 text-sm text-slate-700">
                      {attachment.name ?? 'Bild oder Scribble'}
                    </div>
                  </div>
                  <button
                    type="button"
                    className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-slate-500 shadow-sm transition hover:bg-slate-100"
                    onClick={() => setAttachment(null)}
                  >
                    <FaIcon icon={faXmark} className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            )}

            <div className="border-t border-slate-200 bg-slate-50 px-3 py-2">
              <div className="rounded-2xl border border-slate-200 bg-white px-3 py-2 shadow-sm">
                <div className="mb-2 grid grid-cols-3 gap-1.5">
                  <button
                    type="button"
                    className={clsx(
                      'flex min-h-12 flex-col items-center justify-center gap-1 rounded-xl px-1.5 py-2 text-[11px] font-medium leading-3 transition',
                      scribbleOpen
                        ? 'bg-blue-100 text-blue-800'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200',
                    )}
                    onClick={() => setScribbleOpen(open => !open)}
                  >
                    <FaIcon icon={faPenNib} className="h-4 w-4" />
                    <span>Scribble</span>
                  </button>
                  <button
                    type="button"
                    className="flex min-h-12 flex-col items-center justify-center gap-1 rounded-xl bg-slate-100 px-1.5 py-2 text-[11px] font-medium leading-3 text-slate-700 transition hover:bg-slate-200 disabled:cursor-not-allowed disabled:opacity-50"
                    onClick={openCamera}
                    disabled={pending}
                  >
                    <FaIcon icon={faCamera} className="h-4 w-4" />
                    <span className="text-center">Foto aufnehmen</span>
                  </button>
                  <button
                    type="button"
                    className="flex min-h-12 flex-col items-center justify-center gap-1 rounded-xl bg-slate-100 px-1.5 py-2 text-[11px] font-medium leading-3 text-slate-700 transition hover:bg-slate-200 disabled:cursor-not-allowed disabled:opacity-50"
                    onClick={() => {
                      setScribbleOpen(false)
                      galleryInputRef.current?.click()
                    }}
                    disabled={pending}
                  >
                    <FaIcon icon={faImage} className="h-4 w-4" />
                    <span className="text-center">Foto hochladen</span>
                  </button>
                  <input
                    ref={galleryInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={async e => {
                      await sendImageImmediately(e.target.files?.[0])
                      e.target.value = ''
                    }}
                  />
                </div>

                <div className="flex items-end gap-2">
                  <TextareaAutosize
                    ref={inputRef}
                    minRows={1}
                    maxRows={6}
                    value={input}
                    onChange={e => setInput(e.target.value)}
                    spellCheck={false}
                    autoCorrect="off"
                    autoCapitalize="none"
                    autoComplete="off"
                    data-ms-editor="false"
                    data-lt-active="false"
                    data-gramm="false"
                    data-gramm_editor="false"
                    data-enable-grammarly="false"
                    className="w-full resize-none bg-transparent text-sm outline-none"
                    placeholder={
                      mode === 'schritt'
                        ? 'Schreibe deine Antwort oder einen kurzen Gedanken …'
                        : 'Schreibe eine Rückfrage oder ergänze ein Bild / Scribble …'
                    }
                    onKeyDown={e => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault()
                        if (canSend) sendUserReply()
                      }
                    }}
                  />

                  <button
                    type="button"
                    className="rounded-full bg-blue-600 p-2 text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                    onClick={sendUserReply}
                    disabled={!canSend}
                  >
                    <FaIcon icon={faPaperPlane} className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  )

  const cameraDialog =
    cameraOpen && mounted
      ? createPortal(
          <div
            className="fixed inset-0 z-[10050] flex flex-col bg-slate-950 text-white"
            role="dialog"
            aria-modal="true"
            aria-label="Foto aufnehmen"
          >
            <div className="absolute left-0 right-0 top-0 z-10 flex items-center justify-between bg-gradient-to-b from-black/70 to-transparent px-4 pb-10 pt-[max(1rem,env(safe-area-inset-top))]">
              <div className="text-sm font-semibold">Foto aufnehmen</div>
              <button
                type="button"
                className="flex h-10 w-10 items-center justify-center rounded-full bg-black/45 text-white backdrop-blur transition hover:bg-black/65"
                onClick={() => setCameraOpen(false)}
                aria-label="Kamera schließen"
              >
                <FaIcon icon={faXmark} className="h-5 w-5" />
              </button>
            </div>

            <div className="relative flex min-h-0 flex-1 items-center justify-center overflow-hidden bg-black">
              <video
                ref={cameraVideoRef}
                autoPlay
                muted
                playsInline
                className="h-full w-full object-contain"
              />

              {cameraStarting ? (
                <div className="absolute rounded-full bg-black/55 px-4 py-2 text-sm backdrop-blur">
                  Kamera wird gestartet …
                </div>
              ) : null}

              {cameraError ? (
                <div className="absolute mx-6 max-w-md rounded-2xl bg-slate-900/90 p-5 text-center shadow-2xl backdrop-blur">
                  <div className="text-sm leading-6 text-slate-100">
                    {cameraError}
                  </div>
                  <button
                    type="button"
                    className="mt-4 rounded-full bg-white px-4 py-2 text-sm font-semibold text-slate-900"
                    onClick={() => setCameraOpen(false)}
                  >
                    Schließen
                  </button>
                </div>
              ) : null}
            </div>

            <div className="flex items-center justify-center bg-black px-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-5">
              <button
                type="button"
                className="flex h-20 w-20 items-center justify-center rounded-full border-4 border-white bg-white/20 p-1 shadow-lg transition active:scale-95 disabled:opacity-40"
                onClick={captureCameraPhoto}
                disabled={cameraStarting || !!cameraError || pending}
                aria-label="Foto auslösen und senden"
              >
                <span className="h-14 w-14 rounded-full bg-white" />
              </button>
            </div>
          </div>,
          document.body,
        )
      : null

  if (useSideChat && mounted) {
    return (
      <>
        {createPortal(
          <aside
            className="fixed bottom-3 right-4 top-3 z-[9999]"
            style={{
              width: 'min(460px, calc((100vw - 375px) / 2 - 24px))',
            }}
            aria-label="Chat mit Gisela"
          >
            {content}
          </aside>,
          document.body,
        )}
        {cameraDialog}
      </>
    )
  }

  return (
    <>
      {content}
      {cameraDialog}
    </>
  )
}
