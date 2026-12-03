'use client'

import { faEnvelope } from '@fortawesome/free-solid-svg-icons'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { FaIcon } from '@/components/ui/FaIcon'
import {
  createStudioMailDraft,
  MAX_STUDIO_MESSAGE_LENGTH,
  MAX_STUDIO_SENDER_LENGTH,
  studioMailAddress,
} from '@/studio/mail-draft'
import { downloadStudioFile } from './download'
import styles from './studio.module.css'

type ExerciseFile = { filename: string; source: string }

export function StudioMailDraft({
  access,
  disabled,
  title,
  exerciseFile,
  announce,
}: {
  access: string
  disabled: boolean
  title: string
  exerciseFile: () => ExerciseFile | null
  announce: (message: string) => void
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const request = useRef<AbortController | null>(null)
  const [sender, setSender] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [prepared, setPrepared] = useState<{
    recipient: string
    file: ExerciseFile
    draft: ReturnType<typeof createStudioMailDraft>
  } | null>(null)

  useEffect(() => {
    if (prepared) heading.current?.focus()
  }, [prepared])

  function open() {
    setError('')
    setPrepared(null)
    dialog.current?.showModal()
  }

  function reset() {
    request.current?.abort()
    request.current = null
    setLoading(false)
    setPrepared(null)
  }

  async function review(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (request.current || disabled || !sender.trim() || !message.trim()) return
    setError('')
    if (!access.trim()) {
      setError('Gib zuerst den Studio-Zugangscode ein.')
      return
    }

    const controller = new AbortController()
    request.current = controller
    setLoading(true)
    try {
      const file = exerciseFile()
      if (!file) throw new Error('Die Aufgabe ist noch nicht exportierbar.')
      const response = await fetch('/api/aufgabenstudio/mail-recipient', {
        headers: { 'x-gisela-studio-access': access.trim() },
        cache: 'no-store',
        signal: controller.signal,
      })
      const result = await response.json()
      if (controller.signal.aborted) return
      if (!response.ok)
        throw new Error(
          result.error ?? 'Der Empfänger konnte nicht geladen werden.',
        )
      const recipient = studioMailAddress(result.recipient)
      if (!recipient) throw new Error('Die Empfängeradresse ist ungültig.')
      const draft = createStudioMailDraft({
        recipient,
        sender,
        message,
        title,
        file,
      })
      setPrepared({ recipient, file, draft })
    } catch (issue) {
      if (!controller.signal.aborted) {
        setError(
          issue instanceof Error &&
            !(issue instanceof TypeError || issue instanceof SyntaxError)
            ? issue.message
            : 'Der Empfänger konnte nicht geladen werden. Versuche es erneut.',
        )
      }
    } finally {
      if (request.current === controller) {
        request.current = null
        setLoading(false)
      }
    }
  }

  function save() {
    if (!prepared) return
    const { filename, source } = prepared.draft
    downloadStudioFile(filename, source, 'message/rfc822')
    dialog.current?.close()
    setMessage('')
    announce(
      'Outlook-Entwurf heruntergeladen. Die E-Mail wurde noch nicht gesendet.',
    )
  }

  function openMailApp() {
    if (!prepared) return
    const { file, draft } = prepared
    downloadStudioFile(file.filename, file.source, 'text/plain;charset=utf-8')
    dialog.current?.close()
    announce(
      `Datei ${file.filename} heruntergeladen. Hänge sie in der E-Mail an.`,
    )
    window.location.href = draft.mailto
  }

  return (
    <>
      <button
        type="button"
        className={styles.iconButton}
        onClick={open}
        disabled={disabled}
        title="Outlook-Entwurf erstellen"
        aria-label="Outlook-Entwurf erstellen"
        aria-haspopup="dialog"
      >
        <FaIcon icon={faEnvelope} />
      </button>
      <dialog
        ref={dialog}
        className={styles.mailDialog}
        aria-labelledby="studio-mail-title"
        onClose={reset}
      >
        <h3
          ref={heading}
          id="studio-mail-title"
          tabIndex={-1}
          className={styles.sectionTitle}
        >
          {prepared ? 'E-Mail-Entwurf prüfen' : 'Outlook-Entwurf'}
        </h3>
        {prepared ? (
          <div className={styles.mailFields}>
            <dl className={styles.mailSummary}>
              <dt>An</dt>
              <dd>{prepared.recipient}</dd>
              <dt>Eingereicht von</dt>
              <dd>{sender.trim()}</dd>
              <dt>Anhang</dt>
              <dd>{prepared.file.filename}</dd>
              <dt>Nachricht</dt>
              <dd className="whitespace-pre-wrap">{message.trim()}</dd>
            </dl>
            <p className="text-sm text-slate-600">
              Gesendet wird erst in Outlook.
            </p>
            <div className={styles.mailActions}>
              <button
                type="button"
                className={styles.secondary}
                onClick={() => setPrepared(null)}
              >
                Zurück
              </button>
              <button type="button" className={styles.primary} onClick={save}>
                Entwurf herunterladen
              </button>
            </div>
            <button
              type="button"
              className={styles.secondary}
              onClick={openMailApp}
            >
              Mailprogramm öffnen und Anhang separat laden
            </button>
          </div>
        ) : (
          <form onSubmit={review} className={styles.mailFields}>
            <label>
              Dein Name
              <input
                type="text"
                autoComplete="name"
                maxLength={MAX_STUDIO_SENDER_LENGTH}
                value={sender}
                onChange={event => setSender(event.target.value)}
                required
                disabled={loading}
              />
            </label>
            <label>
              Kurze Nachricht
              <textarea
                rows={4}
                maxLength={MAX_STUDIO_MESSAGE_LENGTH}
                value={message}
                onChange={event => setMessage(event.target.value)}
                required
                disabled={loading}
              />
            </label>
            {error && (
              <p role="alert" className="text-sm text-red-800">
                {error}
              </p>
            )}
            <div className={styles.mailActions}>
              <button
                type="button"
                className={styles.secondary}
                onClick={() => dialog.current?.close()}
              >
                Abbrechen
              </button>
              <button
                type="submit"
                className={styles.primary}
                disabled={loading || !sender.trim() || !message.trim()}
              >
                {loading ? 'Empfänger wird geladen …' : 'Entwurf prüfen'}
              </button>
            </div>
          </form>
        )}
      </dialog>
    </>
  )
}
