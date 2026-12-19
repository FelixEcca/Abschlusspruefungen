'use client'

// Scribble-Feld für kurze Antworten im Test (z. B. „25 % = 0,25“): mit Finger
// oder Stift direkt auf den Bildschirm schreiben. Das Ergebnis ist ein Bild
// und läuft durch dieselbe Bewertung wie ein Kamerafoto.
// Aufbau wie ScribbleOverlay: auf schmalen Bildschirmen im Footer angedockt
// (Aufgabe bleibt oben sichtbar), ab 660 px als Seitenpanel rechts.

import { FaIcon } from '@/components/ui/FaIcon'
import {
  faCheck,
  faRotateLeft,
  faTrash,
  faXmark,
} from '@fortawesome/free-solid-svg-icons'
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent,
} from 'react'
import { createPortal } from 'react-dom'
import { drawScribbleGrid } from '@/helper/scribble-grid'
import { addTestPhotoDataUrl } from './state/test-actions'

type Point = { x: number; y: number }
type Stroke = Point[]

const LINE_WIDTH = 3.2
const INK = '#0f172a'

function drawStroke(ctx: CanvasRenderingContext2D, stroke: Stroke) {
  if (!stroke.length) return
  ctx.beginPath()
  ctx.moveTo(stroke[0].x, stroke[0].y)
  if (stroke.length === 1) {
    ctx.lineTo(stroke[0].x + 0.01, stroke[0].y + 0.01)
  } else {
    // Geglättete Linie über Mittelpunkte.
    for (let i = 1; i < stroke.length - 1; i++) {
      const mid = {
        x: (stroke[i].x + stroke[i + 1].x) / 2,
        y: (stroke[i].y + stroke[i + 1].y) / 2,
      }
      ctx.quadraticCurveTo(stroke[i].x, stroke[i].y, mid.x, mid.y)
    }
    const last = stroke[stroke.length - 1]
    ctx.lineTo(last.x, last.y)
  }
  ctx.stroke()
}

/** Exportiert nur den beschriebenen Bereich (mit Rand), weiß hinterlegt. */
function exportStrokes(strokes: Stroke[]) {
  const points = strokes.flat()
  if (!points.length) return null
  const pad = 24
  const minX = Math.min(...points.map(p => p.x)) - pad
  const minY = Math.min(...points.map(p => p.y)) - pad
  const maxX = Math.max(...points.map(p => p.x)) + pad
  const maxY = Math.max(...points.map(p => p.y)) + pad
  const width = Math.max(160, maxX - minX)
  const height = Math.max(120, maxY - minY)
  // Für gute Lesbarkeit hochskalieren, aber begrenzen.
  const scale = Math.min(3, 1600 / Math.max(width, height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(width * scale)
  canvas.height = Math.round(height * scale)
  const ctx = canvas.getContext('2d')
  if (!ctx) return null
  ctx.fillStyle = '#ffffff'
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.setTransform(scale, 0, 0, scale, -minX * scale, -minY * scale)
  ctx.strokeStyle = INK
  ctx.lineWidth = LINE_WIDTH
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  strokes.forEach(stroke => drawStroke(ctx, stroke))
  return canvas.toDataURL('image/png')
}

export const SCRIBBLE_SIDE_QUERY = '(min-width: 660px)'

export function TestScribble({
  onClose,
  hint,
  side,
  heightVh = 34,
}: {
  onClose: () => void
  hint?: string
  /** true: Seitenpanel rechts; false: im Footer angedockt. */
  side: boolean
  /** Höhe im Footer (Anteil der Bildschirmhöhe), folgt dem Griff der Leiste. */
  heightVh?: number
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const strokesRef = useRef<Stroke[]>([])
  const currentRef = useRef<Stroke | null>(null)
  const penSeenRef = useRef(false)
  const [count, setCount] = useState(0)
  const onCloseRef = useRef(onClose)
  onCloseRef.current = onClose

  const redraw = useCallback(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return
    const dpr = window.devicePixelRatio || 1
    drawScribbleGrid(ctx, canvas.width, canvas.height, dpr)
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.strokeStyle = INK
    ctx.lineWidth = LINE_WIDTH
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    strokesRef.current.forEach(stroke => drawStroke(ctx, stroke))
    if (currentRef.current) drawStroke(ctx, currentRef.current)
  }, [])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      const dpr = window.devicePixelRatio || 1
      canvas.width = Math.round(rect.width * dpr)
      canvas.height = Math.round(rect.height * dpr)
      redraw()
    }
    resize()
    const observer = new ResizeObserver(resize)
    observer.observe(canvas)

    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onCloseRef.current()
    }
    window.addEventListener('keydown', onKey)
    return () => {
      observer.disconnect()
      window.removeEventListener('keydown', onKey)
    }
  }, [redraw, side])

  const point = (event: PointerEvent<HTMLCanvasElement>): Point => {
    const rect = event.currentTarget.getBoundingClientRect()
    return { x: event.clientX - rect.left, y: event.clientY - rect.top }
  }

  const ignore = (event: PointerEvent<HTMLCanvasElement>) => {
    // Sobald ein Stift benutzt wurde, malt die aufgelegte Hand nicht mit.
    if (event.pointerType === 'pen') penSeenRef.current = true
    return penSeenRef.current && event.pointerType === 'touch'
  }

  const onDown = (event: PointerEvent<HTMLCanvasElement>) => {
    if (ignore(event)) return
    event.currentTarget.setPointerCapture(event.pointerId)
    currentRef.current = [point(event)]
    redraw()
  }
  const onMove = (event: PointerEvent<HTMLCanvasElement>) => {
    if (!currentRef.current || ignore(event)) return
    currentRef.current.push(point(event))
    redraw()
  }
  const onUp = () => {
    if (!currentRef.current) return
    strokesRef.current.push(currentRef.current)
    currentRef.current = null
    setCount(strokesRef.current.length)
    redraw()
  }

  const undo = () => {
    strokesRef.current.pop()
    setCount(strokesRef.current.length)
    redraw()
  }
  const clear = () => {
    strokesRef.current = []
    setCount(0)
    redraw()
  }
  const accept = () => {
    const src = exportStrokes(strokesRef.current)
    if (src) addTestPhotoDataUrl(src)
    onClose()
  }

  const toolClass =
    'flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-medium transition disabled:opacity-40'

  const content = (
    <div
      className="flex h-full select-none flex-col gap-1.5 rounded-2xl border border-gray-200 bg-white p-1.5 shadow-inner"
      role="group"
      aria-label="Antwort scribbeln"
      onClick={event => event.stopPropagation()}
    >
      <div className="flex items-start justify-between gap-2 px-1.5 pt-0.5">
        <p className="min-w-0 text-xs leading-snug text-slate-600">
          {hint ?? ''}
        </p>
        <button
          type="button"
          className="-mr-0.5 -mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
          onClick={onClose}
          aria-label="Scribble schließen"
        >
          <FaIcon icon={faXmark} />
        </button>
      </div>

      <div className="min-h-0 flex-1 touch-none select-none overflow-hidden rounded-xl border bg-white">
        <canvas
          ref={canvasRef}
          className="h-full min-h-0 w-full touch-none select-none"
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onUp}
          aria-label="Schreibfläche"
        />
      </div>

      <div className="flex items-center justify-between gap-2">
        <div className="flex gap-2">
          <button
            type="button"
            className={`${toolClass} bg-gray-100 text-slate-700 hover:bg-gray-200`}
            onClick={clear}
            disabled={!count}
          >
            <FaIcon icon={faTrash} /> Löschen
          </button>
          <button
            type="button"
            className={`${toolClass} bg-gray-100 text-slate-700 hover:bg-gray-200`}
            onClick={undo}
            disabled={!count}
          >
            <FaIcon icon={faRotateLeft} /> Undo
          </button>
        </div>
        <button
          type="button"
          className={`${toolClass} bg-blue-600 text-white hover:bg-blue-700`}
          onClick={accept}
          disabled={!count}
        >
          <FaIcon icon={faCheck} /> Übernehmen
        </button>
      </div>
    </div>
  )

  if (side) {
    return createPortal(
      <div className="fixed bottom-2 right-4 top-2 z-[9999] w-[360px]">
        {content}
      </div>,
      document.body,
    )
  }

  return (
    <div
      className="min-h-0"
      style={{ height: `${heightVh}dvh`, maxHeight: 'calc(100dvh - 9rem)' }}
    >
      {content}
    </div>
  )
}
