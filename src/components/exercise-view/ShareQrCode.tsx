'use client'

// QR-Code zum Teilen der aktuellen Aufgabe (z. B. per Beamer an die Klasse).
// Schmale Bildschirme: großes Popup über der Seite.
// Breite Bildschirme: Panel links neben der Aufgabenspalte (375 px),
// gespiegelt zum Seiten-Chat rechts (siehe ChatOverlay).

import {
  faCheck,
  faImage,
  faLink,
  faXmark,
} from '@fortawesome/free-solid-svg-icons'
import qrcode from 'qrcode-generator'
import { useEffect, useMemo, useState } from 'react'
import { createPortal } from 'react-dom'
import { FaIcon } from '../ui/FaIcon'

// Ab dieser Breite ist links neben der 375-px-Spalte genug Platz für den Code.
const SIDE_PANEL_QUERY = '(min-width: 960px)'
const SIDE_PANEL_WIDTH = 'min(460px, calc((100vw - 375px) / 2 - 24px))'

export function exerciseShareUrl(exerciseId: number) {
  if (typeof window === 'undefined') return ''
  return `${window.location.origin}/exercise/${exerciseId}`
}

function isLocalHost() {
  if (typeof window === 'undefined') return false
  return ['localhost', '127.0.0.1', '[::1]'].includes(window.location.hostname)
}

// Eigenes QR-Symbol: drei Finder-Muster mit Kern und ein angedeutetes
// Datenfeld. Wirkt in kleiner Größe klarer als das Font-Awesome-Icon.
function QrGlyph({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden
      focusable={false}
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinejoin="round"
    >
      <rect x="3" y="3" width="7" height="7" rx="1.5" />
      <rect x="14" y="3" width="7" height="7" rx="1.5" />
      <rect x="3" y="14" width="7" height="7" rx="1.5" />
      <g fill="currentColor" stroke="none">
        <rect x="5.5" y="5.5" width="2" height="2" rx="0.5" />
        <rect x="16.5" y="5.5" width="2" height="2" rx="0.5" />
        <rect x="5.5" y="16.5" width="2" height="2" rx="0.5" />
        <rect x="13" y="13" width="3" height="3" rx="0.75" />
        <rect x="18" y="13" width="3" height="3" rx="0.75" />
        <rect x="15.5" y="15.5" width="3" height="3" rx="0.75" />
        <rect x="13" y="18" width="3" height="3" rx="0.75" />
        <rect x="18" y="18" width="3" height="3" rx="0.75" />
      </g>
    </svg>
  )
}

// 4 Module Ruhezone gemäß QR-Standard.
const QUIET_ZONE = 4
const QR_DARK = '#0f172a'

type QrMatrix = { count: number; isDark: (row: number, col: number) => boolean }

function createQrMatrix(value: string): QrMatrix {
  const qr = qrcode(0, 'M')
  qr.addData(value, 'Byte')
  qr.make()
  return {
    count: qr.getModuleCount(),
    isDark: (row, col) => qr.isDark(row, col),
  }
}

export function QrCodeSvg({ value, label }: { value: string; label: string }) {
  const { size, path } = useMemo(() => {
    const { count, isDark } = createQrMatrix(value)
    let d = ''
    for (let row = 0; row < count; row++) {
      for (let col = 0; col < count; col++) {
        if (isDark(row, col)) d += `M${col} ${row}h1v1h-1z`
      }
    }
    return { size: count, path: d }
  }, [value])

  const full = size + 2 * QUIET_ZONE
  return (
    <svg
      viewBox={`${-QUIET_ZONE} ${-QUIET_ZONE} ${full} ${full}`}
      role="img"
      aria-label={label}
      shapeRendering="crispEdges"
      className="block h-auto w-full"
    >
      <rect
        x={-QUIET_ZONE}
        y={-QUIET_ZONE}
        width={full}
        height={full}
        fill="#fff"
      />
      <path d={path} fill={QR_DARK} />
    </svg>
  )
}

// Druckfähiges PNG (ca. 1000 px, ganzzahlige Modulgröße → scharfe Kanten).
function renderQrPng(value: string): Promise<Blob> {
  const { count, isDark } = createQrMatrix(value)
  const full = count + 2 * QUIET_ZONE
  const scale = Math.max(8, Math.ceil(1000 / full))
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = full * scale
  const ctx = canvas.getContext('2d')
  if (!ctx) return Promise.reject(new Error('Canvas nicht verfügbar'))
  ctx.fillStyle = '#fff'
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.fillStyle = QR_DARK
  for (let row = 0; row < count; row++) {
    for (let col = 0; col < count; col++) {
      if (isDark(row, col)) {
        ctx.fillRect(
          (col + QUIET_ZONE) * scale,
          (row + QUIET_ZONE) * scale,
          scale,
          scale,
        )
      }
    }
  }
  return new Promise((resolve, reject) =>
    canvas.toBlob(
      blob => (blob ? resolve(blob) : reject(new Error('PNG fehlgeschlagen'))),
      'image/png',
    ),
  )
}

function downloadBlob(blob: Blob, filename: string) {
  const href = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = href
  link.download = filename
  document.body.appendChild(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(href), 1000)
}

// Kopiert das Bild in die Zwischenablage. Wo das nicht geht (ältere Browser,
// kein HTTPS), wird das PNG stattdessen heruntergeladen.
async function copyQrImage(
  value: string,
  filename: string,
): Promise<'copied' | 'downloaded'> {
  const canWriteImage =
    typeof window.ClipboardItem !== 'undefined' &&
    !!navigator.clipboard?.write &&
    window.isSecureContext
  if (canWriteImage) {
    try {
      // Safari verlangt, dass ClipboardItem synchron im Klick entsteht;
      // das Bild darf als Promise nachgereicht werden.
      await navigator.clipboard.write([
        new ClipboardItem({ 'image/png': renderQrPng(value) }),
      ])
      return 'copied'
    } catch {
      // weiter zum Download
    }
  }
  downloadBlob(await renderQrPng(value), filename)
  return 'downloaded'
}

function useSidePanelLayout() {
  const [side, setSide] = useState(false)
  useEffect(() => {
    const media = window.matchMedia(SIDE_PANEL_QUERY)
    const update = () => setSide(media.matches)
    update()
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [])
  return side
}

function ShareQrCard({
  url,
  title,
  onClose,
  large,
}: {
  url: string
  title: string
  onClose: () => void
  large: boolean
}) {
  const [feedback, setFeedback] = useState<
    null | 'link' | 'image' | 'downloaded' | 'error'
  >(null)

  useEffect(() => {
    if (!feedback) return
    const timer = window.setTimeout(() => setFeedback(null), 2200)
    return () => window.clearTimeout(timer)
  }, [feedback])

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(url)
      setFeedback('link')
    } catch {
      // Zwischenablage nicht verfügbar (z. B. ohne HTTPS) – Link bleibt sichtbar.
      setFeedback('error')
    }
  }

  const copyImage = async () => {
    try {
      const id = url.split('/').pop() ?? 'aufgabe'
      const result = await copyQrImage(url, `QR-Aufgabe-${id}.png`)
      setFeedback(result === 'copied' ? 'image' : 'downloaded')
    } catch {
      setFeedback('error')
    }
  }

  const actionClass =
    'flex min-w-0 flex-1 basis-[8.5rem] items-center justify-center gap-1.5 rounded-lg bg-white px-2 py-2 text-sm font-medium text-slate-700 shadow-sm transition hover:text-slate-950 active:scale-[0.98] motion-reduce:transform-none'

  return (
    <div
      className="flex max-h-full flex-col overflow-y-auto rounded-2xl border border-slate-200 bg-white p-4 text-slate-900 shadow-2xl"
      onClick={event => event.stopPropagation()}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="line-clamp-2 font-semibold leading-snug">{title}</div>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="-mr-1 -mt-1 shrink-0 rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
          aria-label="QR-Code schließen"
        >
          <FaIcon icon={faXmark} className="text-lg" />
        </button>
      </div>

      <div
        className={`mx-auto mt-3 w-full ${large ? 'max-w-[min(80vw,60vh)]' : ''}`}
      >
        <QrCodeSvg value={url} label={`QR-Code für ${url}`} />
      </div>

      {isLocalHost() && (
        <p className="mt-2 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800">
          Hinweis: Dieser Link zeigt auf deinen lokalen Rechner und funktioniert
          auf anderen Geräten nicht.
        </p>
      )}

      <div className="mt-3 rounded-xl bg-slate-100 p-1">
        <div className="flex flex-wrap gap-1">
          <button type="button" onClick={copyImage} className={actionClass}>
            <FaIcon
              icon={
                feedback === 'image' || feedback === 'downloaded'
                  ? faCheck
                  : faImage
              }
              className="shrink-0"
            />
            <span className="truncate">
              {feedback === 'image'
                ? 'Bild kopiert'
                : feedback === 'downloaded'
                  ? 'Gespeichert'
                  : 'QR kopieren'}
            </span>
          </button>
          <button type="button" onClick={copyLink} className={actionClass}>
            <FaIcon
              icon={feedback === 'link' ? faCheck : faLink}
              className="shrink-0"
            />
            <span className="truncate">
              {feedback === 'link' ? 'Link kopiert' : 'Link kopieren'}
            </span>
          </button>
        </div>
        <div
          className="truncate px-2 pb-0.5 pt-1.5 text-center text-xs text-slate-500"
          title={url}
          aria-live="polite"
        >
          {feedback === 'error'
            ? 'Kopieren nicht möglich – bitte Link markieren.'
            : feedback === 'downloaded'
              ? 'Bild als PNG heruntergeladen.'
              : url.replace(/^https?:\/\//, '')}
        </div>
      </div>
    </div>
  )
}

export function ShareQrButton({
  exerciseId,
  title,
}: {
  exerciseId: number
  title: string
}) {
  const [open, setOpen] = useState(false)
  const [mounted, setMounted] = useState(false)
  const side = useSidePanelLayout()

  useEffect(() => setMounted(true), [])

  // Beim Wechsel der Aufgabe (Teilaufgabe aus anderem Kontext) bleibt das Panel
  // offen und zeigt automatisch den neuen Link.
  const url = useMemo(() => exerciseShareUrl(exerciseId), [exerciseId])

  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  const close = () => setOpen(false)

  // React-Events aus dem Portal laufen im Komponentenbaum weiter nach oben
  // (z. B. zum Klick-Handler der Aufgabenansicht). Deshalb hier abfangen.
  const stop = (event: { stopPropagation: () => void }) =>
    event.stopPropagation()

  const panel =
    open && mounted && url
      ? createPortal(
          side ? (
            <aside
              className="fixed left-4 top-3 z-[9999] flex max-h-[calc(100dvh-1.5rem)] flex-col"
              style={{ width: SIDE_PANEL_WIDTH }}
              aria-label="QR-Code zur Aufgabe"
              onClick={stop}
            >
              <ShareQrCard
                url={url}
                title={title}
                onClose={close}
                large={false}
              />
            </aside>
          ) : (
            <div
              className="fixed inset-0 z-[10000] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
              role="dialog"
              aria-modal="true"
              aria-label="QR-Code zur Aufgabe"
              onClick={event => {
                stop(event)
                close()
              }}
            >
              <div className="flex max-h-full w-full max-w-[520px] flex-col">
                <ShareQrCard url={url} title={title} onClose={close} large />
              </div>
            </div>
          ),
          document.body,
        )
      : null

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(value => !value)}
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition ${
          open
            ? 'bg-blue-100 text-blue-800'
            : 'text-slate-600 hover:bg-black/5 hover:text-slate-900'
        }`}
        aria-label="QR-Code zur Aufgabe anzeigen"
        aria-pressed={open}
        title="QR-Code zum Teilen"
        data-tutorial="exercise-share-qr"
      >
        <QrGlyph className="block h-5 w-5" />
      </button>
      {panel}
    </>
  )
}
