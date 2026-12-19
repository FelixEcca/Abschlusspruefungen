'use client'

// Vollbild-Kamera für den Test-Modus: mehrere Fotos nacheinander aufnehmen,
// ohne die Kamera dazwischen zu schließen. Braucht HTTPS (oder localhost);
// ohne direkten Kamerazugriff greift die Testleiste auf die System-Kamera zurück.

import { FaIcon } from '@/components/ui/FaIcon'
import { MAX_TEST_IMAGES } from '@/helper/test-review'
import { faCheck, faXmark } from '@fortawesome/free-solid-svg-icons'
import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { ExerciseViewStore } from './state/exercise-view-store'
import { addTestPhotoDataUrl, removeTestPhoto } from './state/test-actions'

export function canUseLiveCamera() {
  return (
    typeof window !== 'undefined' &&
    window.isSecureContext &&
    !!navigator.mediaDevices?.getUserMedia
  )
}

function captureFrame(video: HTMLVideoElement) {
  // Handschrift braucht Auflösung: bis 2000 px lange Kante.
  const maxEdge = 2000
  const scale = Math.min(
    1,
    maxEdge / Math.max(video.videoWidth, video.videoHeight),
  )
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, Math.round(video.videoWidth * scale))
  canvas.height = Math.max(1, Math.round(video.videoHeight * scale))
  const context = canvas.getContext('2d')
  if (!context) return null
  context.drawImage(video, 0, 0, canvas.width, canvas.height)
  return canvas.toDataURL('image/jpeg', 0.85)
}

export function TestCamera({
  onClose,
  onUnavailable,
}: {
  onClose: () => void
  /** Kamera lässt sich nicht starten → System-Kamera/Datei als Ersatz. */
  onUnavailable: () => void
}) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const [starting, setStarting] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [flash, setFlash] = useState(false)
  const photos = ExerciseViewStore.useState(s => s.test?.photos ?? [])
  const full = photos.length >= MAX_TEST_IMAGES
  // Aktuellen Callback merken, ohne die Kamera bei jedem Rendern neu zu starten.
  const onCloseRef = useRef(onClose)
  onCloseRef.current = onClose

  useEffect(() => {
    let cancelled = false
    const video = videoRef.current

    const start = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          audio: false,
          video: {
            facingMode: { ideal: 'environment' },
            width: { ideal: 2560 },
            height: { ideal: 1440 },
          },
        })
        if (cancelled) {
          stream.getTracks().forEach(track => track.stop())
          return
        }
        streamRef.current = stream
        if (video) {
          video.srcObject = stream
          await video.play()
        }
      } catch (err: any) {
        if (cancelled) return
        setError(
          err?.name === 'NotAllowedError'
            ? 'Der Kamerazugriff wurde nicht erlaubt. Erlaube ihn in den Browser-Einstellungen oder nutze die Kamera-App.'
            : err?.name === 'NotFoundError'
              ? 'Auf diesem Gerät wurde keine Kamera gefunden.'
              : 'Die Kamera konnte nicht gestartet werden.',
        )
      } finally {
        if (!cancelled) setStarting(false)
      }
    }
    void start()

    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onCloseRef.current()
    }
    window.addEventListener('keydown', onKey)
    // Seite darunter nicht scrollen lassen.
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    return () => {
      cancelled = true
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = previousOverflow
      streamRef.current?.getTracks().forEach(track => track.stop())
      streamRef.current = null
      if (video) video.srcObject = null
    }
  }, [])

  const capture = () => {
    const video = videoRef.current
    if (!video || !video.videoWidth || full) return
    const src = captureFrame(video)
    if (!src) return
    setFlash(true)
    window.setTimeout(() => setFlash(false), 150)
    addTestPhotoDataUrl(src)
  }

  return createPortal(
    <div
      className="fixed inset-0 z-[10050] flex flex-col bg-black text-white"
      role="dialog"
      aria-modal="true"
      aria-label="Lösung fotografieren"
      // Klicks nicht an die Aufgabenansicht durchreichen (React-Portal).
      onClick={event => event.stopPropagation()}
    >
      <div className="absolute left-0 right-0 top-0 z-10 flex items-start justify-between gap-3 bg-gradient-to-b from-black/80 to-transparent px-4 pb-10 pt-[max(1rem,env(safe-area-inset-top))]">
        <div>
          <div className="text-sm font-semibold">Lösung fotografieren</div>
          <div className="text-xs text-white/75">
            Blatt flach hinlegen, gutes Licht, ganzer Rechenweg im Bild.
          </div>
        </div>
        <button
          type="button"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-black/45 backdrop-blur transition hover:bg-black/65"
          onClick={onClose}
          aria-label="Kamera schließen"
        >
          <FaIcon icon={faXmark} className="h-5 w-5" />
        </button>
      </div>

      <div className="relative flex min-h-0 flex-1 items-center justify-center overflow-hidden">
        <video
          ref={videoRef}
          autoPlay
          muted
          playsInline
          className="h-full w-full object-contain"
        />
        {flash && (
          <div className="pointer-events-none absolute inset-0 bg-white/70" />
        )}
        {starting && !error && (
          <div className="absolute rounded-full bg-black/55 px-4 py-2 text-sm backdrop-blur">
            Kamera wird gestartet …
          </div>
        )}
        {error && (
          <div className="absolute mx-6 max-w-sm space-y-3 rounded-2xl bg-slate-900/90 p-4 text-center text-sm">
            <p>{error}</p>
            <button
              type="button"
              className="w-full rounded-xl bg-white px-4 py-2 font-semibold text-slate-900"
              onClick={onUnavailable}
            >
              Mit Kamera-App fotografieren
            </button>
          </div>
        )}
      </div>

      <div className="bg-black/90 px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3">
        <div className="mb-3 flex min-h-[3.5rem] items-center gap-2 overflow-x-auto">
          {photos.map((photo, index) => (
            <div key={photo.id} className="relative shrink-0">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={photo.src}
                alt={`Foto ${index + 1}`}
                className="h-14 w-11 rounded-md object-cover ring-1 ring-white/30"
              />
              <button
                type="button"
                onClick={() => removeTestPhoto(photo.id)}
                className="absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-white text-[10px] text-slate-900"
                aria-label={`Foto ${index + 1} löschen`}
              >
                <FaIcon icon={faXmark} />
              </button>
            </div>
          ))}
          <span className="text-xs text-white/70">
            {photos.length}/{MAX_TEST_IMAGES} Fotos
            {photos.length === 0 &&
              ' · Mehrere Fotos für mehrere Teilaufgaben möglich'}
          </span>
        </div>

        <div className="grid grid-cols-3 items-center">
          <span />
          <button
            type="button"
            onClick={capture}
            disabled={starting || !!error || full}
            className="mx-auto flex h-[72px] w-[72px] items-center justify-center rounded-full border-4 border-white/80 transition active:scale-90 disabled:opacity-40 motion-reduce:transform-none"
            aria-label={
              full ? 'Maximale Anzahl Fotos erreicht' : 'Foto aufnehmen'
            }
          >
            <span className="h-[56px] w-[56px] rounded-full bg-white" />
          </button>
          <button
            type="button"
            onClick={onClose}
            disabled={!photos.length}
            className="ml-auto flex items-center gap-1.5 rounded-full bg-blue-600 px-4 py-2 text-sm font-semibold disabled:bg-white/20 disabled:text-white/50"
          >
            <FaIcon icon={faCheck} />
            Fertig
          </button>
        </div>
      </div>
    </div>,
    document.body,
  )
}
