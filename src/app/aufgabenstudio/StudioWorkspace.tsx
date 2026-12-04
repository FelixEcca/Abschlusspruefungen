'use client'

import {
  faArrowRotateRight,
  faDownload,
  faFileLines,
  faFlask,
  faPaperclip,
  faPenToSquare,
  faWandMagicSparkles,
  faXmark,
} from '@fortawesome/free-solid-svg-icons'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { GiselaAvatar } from '@/components/gisela/GiselaAvatar'
import { FaIcon } from '@/components/ui/FaIcon'
import type { StudioSchool } from '@/studio/catalog'
import { parametricStudioDemo } from '@/studio/parametric-demo'
import { compileStudioExercise } from '@/studio/compile-exercise'
import { isStudioPlan, type StudioPlan } from '@/studio/parametric'
import { readStudioResponse, type StudioProgress } from '@/studio/progress'
import {
  MAX_ATTACHMENTS,
  MAX_ATTACHMENT_BYTES,
  MAX_PARTS,
  MAX_STUDIO_ID_LENGTH,
  parseStudioId,
  studioSource,
  uploadTypes,
  type StudioBrief,
} from '@/studio/draft'
import { downloadStudioFile } from './download'
import { StudioMailDraft } from './StudioMailDraft'
import { StudioPreview } from './StudioPreview'
import styles from './studio.module.css'

type PreviewEntry = {
  brief: StudioBrief
  draft: StudioPlan
  files: File[]
  subject: string
  version: number
  demo: boolean
}

function blankBrief(schools: StudioSchool[]): StudioBrief {
  const school = schools[0]
  return {
    school: school.shortName,
    subject: school.subjects[0].examId,
    kind: 'training',
    year: null,
    topic: '',
    title: '',
    useCalculator: true,
    parts: [''],
    variation: '',
    conditions: '',
    visuals: '',
  }
}

export function StudioWorkspace({
  schools,
  configured,
  mailConfigured,
}: {
  schools: StudioSchool[]
  configured: boolean
  mailConfigured: boolean
}) {
  const [brief, setBrief] = useState(() => blankBrief(schools))
  const [idText, setIdText] = useState('')
  const [year, setYear] = useState('')
  const [count, setCount] = useState('1')
  const [files, setFiles] = useState<File[]>([])
  const [uploadError, setUploadError] = useState('')
  const [access, setAccess] = useState('')
  const [revision, setRevision] = useState('')
  const [recheckFiles, setRecheckFiles] = useState(false)
  const [preview, setPreview] = useState<PreviewEntry | null>(null)
  const [busy, setBusy] = useState<'create' | 'revise' | null>(null)
  const [issue, setIssue] = useState('')
  const [issueMode, setIssueMode] = useState<'create' | 'revise'>('create')
  const [announcement, setAnnouncement] = useState('')
  const [progress, setProgress] = useState<StudioProgress[]>([])
  const generationRequest = useRef<AbortController | null>(null)
  const previewHeading = useRef<HTMLHeadingElement>(null)
  const jumpToPreview = useRef(false)

  const exerciseId = parseStudioId(idText)
  const school =
    schools.find(item => item.shortName === brief.school) ?? schools[0]
  const subject =
    school.subjects.find(item => item.examId === brief.subject) ??
    school.subjects[0]
  const candidate = {
    ...brief,
    year: brief.kind === 'exam' && year ? Number(year) : null,
  }
  const changed =
    !!preview &&
    (JSON.stringify(candidate) !== JSON.stringify(preview.brief) ||
      files !== preview.files)
  const source =
    preview &&
    (preview.demo && preview.brief.kind === 'exam'
      ? 'Fiktive Beispielprüfung'
      : studioSource(preview.brief, preview.subject))
  const needsOriginal =
    preview?.brief.kind === 'exam' && !preview.draft.original
  const canExport = !busy && exerciseId !== null && !needsOriginal

  function set<K extends keyof StudioBrief>(key: K, value: StudioBrief[K]) {
    setBrief(current => ({ ...current, [key]: value }))
  }

  useEffect(() => {
    if (preview && jumpToPreview.current) {
      previewHeading.current?.focus()
      jumpToPreview.current = false
    }
  }, [preview])

  useEffect(() => () => generationRequest.current?.abort(), [])

  function addFiles(selected: File[]) {
    if (!selected.length) return
    const next = [...files, ...selected]
    if (
      next.length > MAX_ATTACHMENTS ||
      next.reduce((sum, file) => sum + file.size, 0) > MAX_ATTACHMENT_BYTES
    ) {
      setUploadError(
        'Höchstens vier Dateien mit insgesamt 3,5 MB sind möglich.',
      )
      return
    }
    if (
      selected.some(
        file => !file.size || !uploadTypes.some(type => type === file.type),
      )
    ) {
      setUploadError(
        'Bitte wähle lesbare Dateien im Format PDF, PNG, JPG oder WebP.',
      )
      return
    }
    setUploadError('')
    setFiles(next)
  }

  function loadDemo() {
    const topic =
      schools
        .find(item => item.shortName === 'TG11')
        ?.subjects.find(item => item.examId === 4)
        ?.topics.find(item => /kinematik|bewegung/i.test(item)) ?? ''
    const example = parametricStudioDemo(brief.kind, topic)
    const empty: File[] = []
    setBrief(example.brief)
    setCount(String(example.brief.parts.length))
    setYear(String(example.brief.year ?? ''))
    setFiles(empty)
    setIssue('')
    setUploadError('')
    setRevision('')
    setRecheckFiles(false)
    jumpToPreview.current = true
    setPreview(current => ({
      ...example,
      version: (current?.version ?? 0) + 1,
      files: empty,
      demo: true,
      subject: 'Physik',
    }))
    setAnnouncement('Beispiel geladen.')
  }

  async function submit(
    event: FormEvent<HTMLFormElement>,
    mode: 'create' | 'revise',
  ) {
    event.preventDefault()
    if (!configured || busy || generationRequest.current) return
    const revising = mode === 'revise'
    if (revising && (!preview || changed || !revision.trim())) return
    setIssueMode(mode)
    if (exerciseId === null) {
      setIssue('Bitte gib eine gültige Aufgaben-ID als positive ganze Zahl an.')
      document.getElementById('studio-exercise-id')?.focus()
      return
    }
    if (!access.trim()) {
      setIssue('Bitte gib zuerst den Studio-Zugangscode ein.')
      document.getElementById('studio-access')?.focus()
      return
    }
    if (!revising && !files.length && brief.parts.some(part => !part.trim())) {
      setIssue('Bitte fülle jede Teilaufgabe aus oder füge eine Vorlage hinzu.')
      return
    }

    const data = new FormData()
    data.set('id', String(exerciseId))
    data.set('brief', JSON.stringify(candidate))
    if (!revising || recheckFiles || needsOriginal) {
      files.forEach(file => data.append('attachments', file))
    }
    if (revising && preview) {
      data.set('revision', revision.trim())
      data.set('previous', JSON.stringify(preview.draft))
    }
    setIssue('')
    setProgress([])
    setBusy(mode)
    const controller = new AbortController()
    generationRequest.current = controller
    setAnnouncement(
      revising ? 'Entwurf wird überarbeitet.' : 'Entwurf wird erstellt.',
    )
    try {
      const response = await fetch('/api/aufgabenstudio', {
        method: 'POST',
        headers: {
          'x-gisela-studio-access': access.trim(),
          accept: 'text/event-stream',
        },
        body: data,
        signal: controller.signal,
      })
      if (response.status === 413)
        throw new Error('Die Anfrage ist zu groß. Bitte kürze die Anhänge.')
      const draft = await readStudioResponse(response, update => {
        setProgress(current =>
          [
            ...current.filter(item => item.message !== update.message),
            update,
          ].slice(-4),
        )
        setAnnouncement(update.message)
      })
      if (!isStudioPlan(draft, candidate))
        throw new Error('Die Vorschau hat keinen gültigen Entwurf erhalten.')
      jumpToPreview.current = !revising
      setPreview(current => ({
        brief: candidate,
        draft,
        files,
        subject: subject.label,
        version: (current?.version ?? 0) + 1,
        demo: false,
      }))
      setRevision('')
      setRecheckFiles(false)
      setAnnouncement(
        revising ? 'Überarbeiteter Entwurf verfügbar.' : 'Entwurf verfügbar.',
      )
    } catch (error) {
      setIssue(
        controller.signal.aborted
          ? 'Die Erstellung wurde abgebrochen. Dein bisheriger Entwurf bleibt erhalten.'
          : error instanceof Error &&
              !(error instanceof TypeError || error instanceof SyntaxError)
            ? error.message
            : 'Die Verbindung zum Studio wurde unterbrochen. Versuche es erneut.',
      )
      setAnnouncement('')
    } finally {
      if (generationRequest.current === controller)
        generationRequest.current = null
      setBusy(null)
    }
  }

  function exerciseFile() {
    if (!preview || !source || exerciseId === null || !canExport) return null
    return compileStudioExercise(
      exerciseId,
      preview.draft,
      preview.brief,
      source,
    )
  }

  function download() {
    const file = exerciseFile()
    if (file)
      downloadStudioFile(file.filename, file.source, 'text/plain;charset=utf-8')
  }

  const progressDisplay = busy && (
    <section
      className={styles.progress}
      aria-label="Fortschritt der KI-Erstellung"
      aria-busy="true"
    >
      <div className={styles.progressCurrent}>
        <span className={styles.progressPulse} aria-hidden="true" />
        <p>
          {progress.at(-1)?.message ??
            'Die Eingaben werden an das Studio übermittelt …'}
        </p>
      </div>
      {progress.length > 1 && (
        <ol className={styles.progressHistory} aria-label="Bisherige Schritte">
          {progress.slice(0, -1).map(item => (
            <li key={item.message}>{item.message}</li>
          ))}
        </ol>
      )}
      <div className={styles.progressFooter}>
        <span>Größere Aufgaben können bis zu fünf Minuten benötigen.</span>
        <button
          type="button"
          className={styles.progressCancel}
          onClick={() => generationRequest.current?.abort()}
        >
          Abbrechen
        </button>
      </div>
    </section>
  )

  return (
    <div data-gisela-studio className={styles.studio}>
      <header className={styles.top}>
        <div className={styles.topInner}>
          <div className="flex min-w-0 items-center gap-2.5">
            <GiselaAvatar decorative className="h-10 w-10" />
            <div className="min-w-0">
              <div className="text-sm font-bold text-slate-950">Gisela</div>
              <div className="text-xs text-slate-600">
                Gewerbliche Schule Lahr
              </div>
            </div>
          </div>
          <span className={styles.badge}>
            {configured ? 'Kollegium' : 'Demomodus'}
          </span>
        </div>
      </header>

      <main className={styles.main}>
        <div className={styles.pageTitle}>
          <h1 className="text-2xl font-bold text-slate-950">Aufgabenstudio</h1>
          <button
            type="button"
            className={styles.secondary}
            disabled={!!busy}
            onClick={loadDemo}
          >
            <FaIcon icon={faFlask} /> Beispiel laden
          </button>
        </div>
        <p role="status" className="sr-only">
          {announcement}
        </p>

        <div className={styles.workspace}>
          <form
            onSubmit={event => submit(event, 'create')}
            className={styles.brief}
          >
            <fieldset disabled={!!busy} className="min-w-0">
              <section
                className={styles.section}
                aria-labelledby="studio-details"
              >
                <div className={styles.sectionHead}>
                  <h2 id="studio-details" className={styles.sectionTitle}>
                    Kenndaten
                  </h2>
                  <label className={styles.idField}>
                    Aufgaben-ID
                    <input
                      id="studio-exercise-id"
                      type="text"
                      inputMode="numeric"
                      pattern="[1-9][0-9]*"
                      title="Positive ganze Zahl ohne führende Null"
                      maxLength={MAX_STUDIO_ID_LENGTH}
                      placeholder="z. B. 17000"
                      value={idText}
                      onChange={event => setIdText(event.target.value)}
                      required
                    />
                  </label>
                </div>
                <div className={styles.detailsGrid}>
                  <label>
                    Klasse / Schulform
                    <select
                      value={brief.school}
                      onChange={event => {
                        const next = schools.find(
                          item => item.shortName === event.target.value,
                        )
                        if (next)
                          setBrief(current => ({
                            ...current,
                            school: next.shortName,
                            subject: next.subjects[0].examId,
                            topic: '',
                          }))
                      }}
                    >
                      {schools.map(item => (
                        <option key={item.shortName} value={item.shortName}>
                          {item.name}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label>
                    Fach
                    <select
                      value={brief.subject}
                      onChange={event => {
                        const id = Number(event.target.value)
                        setBrief(current => ({
                          ...current,
                          subject: id,
                          topic: '',
                        }))
                      }}
                    >
                      {school.subjects.map(item => (
                        <option key={item.examId} value={item.examId}>
                          {item.label}
                        </option>
                      ))}
                    </select>
                  </label>
                  <fieldset className={styles.kind}>
                    <legend>Aufgabenart</legend>
                    <div className={styles.toggle}>
                      {(
                        [
                          ['training', 'Training'],
                          ['exam', 'Prüfungsaufgabe'],
                        ] as const
                      ).map(([kind, label]) => (
                        <label key={kind}>
                          <input
                            type="radio"
                            name="studio-kind"
                            value={kind}
                            checked={brief.kind === kind}
                            onChange={() =>
                              setBrief(current => ({
                                ...current,
                                kind,
                                topic: '',
                                year: null,
                              }))
                            }
                          />
                          <span>{label}</span>
                        </label>
                      ))}
                    </div>
                  </fieldset>
                  {brief.kind === 'exam' ? (
                    <label>
                      Prüfungsjahr
                      <input
                        type="number"
                        placeholder="z. B. 2023"
                        min="1900"
                        max="2100"
                        step="1"
                        value={year}
                        onChange={event => setYear(event.target.value)}
                        required
                      />
                    </label>
                  ) : (
                    <label>
                      Thema
                      <select
                        value={brief.topic}
                        required
                        onChange={event => set('topic', event.target.value)}
                      >
                        <option value="">Thema wählen</option>
                        {subject.topics.map(topic => (
                          <option key={topic} value={topic}>
                            {topic}
                          </option>
                        ))}
                      </select>
                    </label>
                  )}
                  <label>
                    Aufgabentitel{' '}
                    <span className={styles.optional}>optional</span>
                    <input
                      type="text"
                      maxLength={120}
                      value={brief.title}
                      onChange={event => set('title', event.target.value)}
                      placeholder="z. B. Weg aus einem Diagramm ablesen"
                    />
                  </label>
                  <label className={styles.check}>
                    <input
                      type="checkbox"
                      checked={brief.useCalculator}
                      onChange={event =>
                        set('useCalculator', event.target.checked)
                      }
                    />
                    Taschenrechner erlaubt
                  </label>
                </div>
              </section>

              <section className={styles.section} aria-labelledby="studio-task">
                <div className={styles.sectionHead}>
                  <h2 id="studio-task" className={styles.sectionTitle}>
                    Aufgabenstellung
                  </h2>
                  <label className={styles.partCount}>
                    Teilaufgaben
                    <input
                      type="number"
                      min={1}
                      max={MAX_PARTS}
                      step={1}
                      value={count}
                      required
                      onBlur={() => setCount(String(brief.parts.length))}
                      onChange={event => {
                        const raw = event.target.value
                        const value = Number(raw)
                        setCount(raw)
                        if (
                          Number.isInteger(value) &&
                          value >= 1 &&
                          value <= MAX_PARTS
                        ) {
                          setBrief(current => ({
                            ...current,
                            parts: Array.from(
                              { length: value },
                              (_, i) => current.parts[i] ?? '',
                            ),
                          }))
                        }
                      }}
                    />
                  </label>
                </div>
                <div className={styles.taskGrid}>
                  {brief.kind === 'exam' && (
                    <p className={`${styles.taskHint} text-sm text-slate-600`}>
                      Originalwortlaut eingeben oder als Vorlage beilegen.
                    </p>
                  )}
                  {brief.parts.map((part, index) => (
                    <label key={index}>
                      {brief.parts.length === 1
                        ? 'Aufgabentext'
                        : `Teilaufgabe ${String.fromCharCode(97 + index)})`}
                      <textarea
                        rows={2}
                        maxLength={2400}
                        value={part}
                        onChange={event => {
                          const value = event.target.value
                          setBrief(current => ({
                            ...current,
                            parts: current.parts.map((item, i) =>
                              i === index ? value : item,
                            ),
                          }))
                        }}
                      />
                    </label>
                  ))}
                </div>
                <label className={styles.upload}>
                  <input
                    type="file"
                    className="sr-only"
                    multiple
                    accept={uploadTypes.join(',')}
                    onChange={event => {
                      addFiles(Array.from(event.target.files ?? []))
                      event.target.value = ''
                    }}
                  />
                  <FaIcon icon={faPaperclip} />
                  <span className="min-w-0">
                    <span className="block font-semibold">
                      Bilder oder PDF hinzufügen
                    </span>
                    <span className="mt-0.5 block text-xs font-normal text-slate-600">
                      PDF, PNG, JPG, WebP · insgesamt max. 3,5 MB
                    </span>
                    <span className="mt-0.5 block text-xs font-normal text-slate-600">
                      Bitte keine personenbezogenen Daten hochladen.
                    </span>
                  </span>
                </label>
                {uploadError && (
                  <p role="alert" className="mt-2 text-sm text-red-800">
                    {uploadError}
                  </p>
                )}
                {!!files.length && (
                  <ul className={styles.attachments}>
                    {files.map((file, index) => (
                      <li key={index}>
                        <FaIcon
                          icon={faFileLines}
                          className="shrink-0 text-slate-500"
                        />
                        <span
                          className="min-w-0 flex-1 truncate"
                          title={file.name}
                        >
                          {file.name}
                        </span>
                        <button
                          type="button"
                          title="Datei entfernen"
                          aria-label={`${file.name} entfernen`}
                          className={styles.iconButton}
                          onClick={() => {
                            setFiles(current =>
                              current.filter((_, i) => i !== index),
                            )
                            setUploadError('')
                          }}
                        >
                          <FaIcon icon={faXmark} />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </section>

              <section
                className={styles.section}
                aria-labelledby="studio-requirements"
              >
                <h2 id="studio-requirements" className={styles.sectionTitle}>
                  Vorgaben für die Varianten
                </h2>
                <div className={styles.requirementsGrid}>
                  <label>
                    Variation <span className={styles.optional}>optional</span>
                    <textarea
                      rows={2}
                      maxLength={2400}
                      value={brief.variation}
                      onChange={event => set('variation', event.target.value)}
                      placeholder="Welche Kontexte und Zahlenbereiche sollen wechseln?"
                    />
                  </label>
                  <label>
                    Bedingungen{' '}
                    <span className={styles.optional}>optional</span>
                    <textarea
                      rows={2}
                      maxLength={2400}
                      value={brief.conditions}
                      onChange={event => set('conditions', event.target.value)}
                      placeholder="Was soll nicht vorkommen?"
                    />
                  </label>
                  <label>
                    Darstellungen{' '}
                    <span className={styles.optional}>optional</span>
                    <textarea
                      rows={2}
                      maxLength={2400}
                      value={brief.visuals}
                      onChange={event => set('visuals', event.target.value)}
                      placeholder="Diagramme, Tabellen oder Grafiken in Aufgabe und Lösung"
                    />
                  </label>
                </div>
              </section>

              <div className={styles.submit}>
                {configured || mailConfigured ? (
                  <label>
                    Studio-Zugangscode
                    <input
                      id="studio-access"
                      type="password"
                      autoComplete="current-password"
                      maxLength={200}
                      required
                      value={access}
                      onChange={event => setAccess(event.target.value)}
                    />
                  </label>
                ) : (
                  <p className="text-sm text-slate-600">
                    Die KI-Erstellung ist noch nicht freigeschaltet.
                  </p>
                )}
                <button
                  type="submit"
                  className={styles.primary}
                  disabled={!configured || !!busy}
                >
                  <FaIcon icon={faWandMagicSparkles} />{' '}
                  {busy === 'create'
                    ? 'Entwurf wird erstellt …'
                    : 'Entwurf erstellen'}
                </button>
              </div>
              {issue && issueMode === 'create' && (
                <p role="alert" className={styles.issue}>
                  {issue}
                </p>
              )}
            </fieldset>
            {busy === 'create' && progressDisplay}
          </form>

          <aside className={styles.preview} aria-labelledby="studio-preview">
            <div className={styles.previewHeading}>
              <div>
                <h2
                  id="studio-preview"
                  ref={previewHeading}
                  tabIndex={-1}
                  className="text-lg font-bold text-slate-950"
                >
                  Gisela-Vorschau
                </h2>
                <p className="mt-0.5 text-xs text-slate-600">
                  {preview
                    ? preview.demo
                      ? 'Beispielentwurf'
                      : `Entwurf · Version ${preview.version}`
                    : 'Noch kein Entwurf'}
                </p>
                {preview && exerciseId === null && (
                  <p className="mt-0.5 text-xs text-slate-600">
                    Aufgaben-ID für den Download eingeben.
                  </p>
                )}
              </div>
              {preview && (
                <div className="flex shrink-0 gap-2">
                  {mailConfigured && (
                    <StudioMailDraft
                      access={access}
                      disabled={!canExport}
                      title={preview.draft.title}
                      exerciseFile={exerciseFile}
                      announce={setAnnouncement}
                    />
                  )}
                  <button
                    type="button"
                    className={styles.iconButton}
                    onClick={download}
                    disabled={!canExport}
                    title={
                      exerciseId === null
                        ? 'Aufgaben-ID fehlt oder ist ungültig'
                        : `${exerciseId}.tsx herunterladen`
                    }
                    aria-label="TSX-Datei herunterladen"
                  >
                    <FaIcon icon={faDownload} />
                  </button>
                </div>
              )}
            </div>
            {preview && source ? (
              <>
                <form
                  className={styles.revision}
                  onSubmit={event => submit(event, 'revise')}
                >
                  <label>
                    <span className="flex items-center gap-2 text-base font-bold text-slate-950">
                      <FaIcon icon={faPenToSquare} className="text-blue-700" />{' '}
                      Was möchtest du ändern?
                    </span>
                    <textarea
                      rows={2}
                      maxLength={2400}
                      value={revision}
                      onChange={event => setRevision(event.target.value)}
                      disabled={!!busy}
                      placeholder="z. B. Teilaufgabe b) vereinfachen"
                    />
                  </label>
                  {files.length > 0 && !changed && (
                    <label className={styles.check}>
                      <input
                        type="checkbox"
                        checked={recheckFiles || needsOriginal}
                        disabled={!!busy || needsOriginal}
                        onChange={event =>
                          setRecheckFiles(event.target.checked)
                        }
                      />
                      {needsOriginal
                        ? 'Vorlagen zum fehlenden Original erneut prüfen'
                        : 'Bilder und PDFs erneut mitgeben'}
                    </label>
                  )}
                  <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                    <button
                      type="submit"
                      className={styles.secondary}
                      disabled={
                        !configured || changed || !revision.trim() || !!busy
                      }
                    >
                      <FaIcon icon={faArrowRotateRight} />{' '}
                      {busy === 'revise'
                        ? 'Wird überarbeitet …'
                        : 'Entwurf überarbeiten'}
                    </button>
                    {(!configured || changed) && (
                      <span className="text-xs text-slate-600">
                        {changed
                          ? 'Kenndaten geändert. Bitte neu erstellen.'
                          : 'Im Demomodus ohne KI.'}
                      </span>
                    )}
                  </div>
                  {busy === 'revise' && progressDisplay}
                  {issue && issueMode === 'revise' && (
                    <p role="alert" className="mt-2 text-sm text-red-800">
                      {issue}
                    </p>
                  )}
                </form>
                {(preview.draft.reviewNotes.length > 0 ||
                  (preview.brief.kind === 'exam' &&
                    !preview.draft.original)) && (
                  <div className={styles.notes}>
                    <div className="font-semibold">Vor dem Einsatz prüfen</div>
                    {preview.brief.kind === 'exam' &&
                      !preview.draft.original && (
                        <p>
                          Originaldaten fehlen. Der Download bleibt gesperrt.
                        </p>
                      )}
                    <ul>
                      {preview.draft.reviewNotes.map((note, index) => (
                        <li key={index}>{note}</li>
                      ))}
                    </ul>
                  </div>
                )}
                <StudioPreview
                  key={preview.version}
                  draft={preview.draft}
                  source={source}
                  isExam={preview.brief.kind === 'exam'}
                  useCalculator={preview.brief.useCalculator}
                />
              </>
            ) : (
              <div className={styles.empty}>
                <GiselaAvatar decorative className="h-20 w-20" />
                <p className="text-sm font-semibold text-slate-700">
                  Noch keine Aufgabe in der Vorschau
                </p>
              </div>
            )}
          </aside>
        </div>
      </main>
    </div>
  )
}
