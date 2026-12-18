'use client'

// QR-Code zum Teilen der aktuellen Aufgabe (z. B. per Beamer an die Klasse).
// Schmale Bildschirme: großes Popup über der Seite.
// Breite Bildschirme: Panel links neben der Aufgabenspalte (375 px),
// gespiegelt zum Seiten-Chat rechts (siehe ChatOverlay).

import {
  faCheck,
  faCopy,
  faQrcode,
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

export function QrCodeSvg({ value, label }: { value: string; label: string }) {
  const { size, path } = useMemo(() => {
    const qr = qrcode(0, 'M')
    qr.addData(value, 'Byte')
    qr.make()
    const count = qr.getModuleCount()
    let d = ''
    for (let row = 0; row < count; row++) {
      for (let col = 0; col < count; col++) {
        if (qr.isDark(row, col)) d += `M${col} ${row}h1v1h-1z`
      }
    }
    return { size: count, path: d }
  }, [value])

  // 4 Module Ruhezone gemäß QR-Standard.
  const quiet = 4
  return (
    <svg
      viewBox={`${-quiet} ${-quiet} ${size + 2 * quiet} ${size + 2 * quiet}`}
      role="img"
      aria-label={label}
      shapeRendering="crispEdges"
      className="block h-auto w-full"
    >
      <rect
        x={-quiet}
        y={-quiet}
        width={size + 2 * quiet}
        height={size + 2 * quiet}
        fill="#fff"
      />
      <path d={path} fill="#0f172a" />
    </svg>
  )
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
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!copied) return
    const timer = window.setTimeout(() => setCopied(false), 2000)
    return () => window.clearTimeout(timer)
  }, [copied])

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
    } catch {
      // Zwischenablage nicht verfügbar (z. B. ohne HTTPS) – Link bleibt sichtbar.
    }
  }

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

      <div className="mt-3 flex items-center gap-2 rounded-xl bg-slate-100 p-1 pl-3">
        <span
          className="min-w-0 flex-1 truncate text-xs text-slate-600"
          title={url}
        >
          {url.replace(/^https?:\/\//, '')}
        </span>
        <button
          type="button"
          onClick={copy}
          className="flex shrink-0 items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 text-sm font-medium text-slate-700 shadow-sm transition hover:text-slate-950"
        >
          <FaIcon icon={copied ? faCheck : faCopy} />
          {copied ? 'Kopiert' : 'Link kopieren'}
        </button>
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
