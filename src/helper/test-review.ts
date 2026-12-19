// Test-Modus: strukturierte KI-Bewertung handschriftlicher Lösungen und eine
// feste, nachvollziehbare Entscheidungsregel. Die KI liefert Beobachtungen und
// Teilurteile; ob ein Test bestanden ist, entscheidet ausschließlich
// decideTestOutcome. Selbst gemeldete Sicherheiten des Modells sind nicht
// kalibriert und dienen nur als zusätzliche Bremse, nie als Freigabe allein.
//
// Bewusst ohne Imports, damit Server, Client und Node-Tests die Datei teilen.

export const DEFAULT_TEST_ITERATIONS = 2
export const MAX_TEST_ITERATIONS = 5
export const MAX_TEST_IMAGES = 4
/** Wie oft dieselbe Variante neu fotografiert werden darf, bevor abgebrochen wird. */
export const MAX_TEST_RETAKES = 3

/** Mindestwerte für ein Bestehen bzw. ein sicheres Nicht-Bestehen. */
export const PASS_MIN_IMAGE_CONFIDENCE = 0.75
export const PASS_MIN_ASSESSMENT_CONFIDENCE = 0.8
export const FAIL_MIN_ASSESSMENT_CONFIDENCE = 0.7

/** Vom Autor festgelegtes Antwortformat je Aufgabe bzw. Teilaufgabe. */
export type TestAnswerFormat = 'value' | 'work' | 'drawing' | 'explanation'
export type TestInput = 'camera' | 'scribble'
export const DEFAULT_TEST_ANSWER: TestAnswerFormat = 'work'

export const TEST_ANSWER_FORMATS: Record<
  TestAnswerFormat,
  {
    /** Kurzbezeichnung für SuS. */
    label: string
    /** Was die SuS abgeben sollen. */
    instruction: string
    /** Standard-Werkzeug, vom Autor per `input` überschreibbar. */
    input: TestInput
    /** Muss ein Lösungsweg sichtbar sein? Überstimmt die KI-Einschätzung. */
    workRequired: boolean
    /** Hinweis an die bewertende KI. */
    review: string
    /** Footer-Knopf beim Üben, z. B. „Rechnung prüfen“. */
    checkLabel: string
    /** Werkzeug-Knopf in der Abgabeleiste, z. B. „Rechnung fotografieren“. */
    toolLabel: string
  }
> = {
  value: {
    checkLabel: 'Ergebnis prüfen',
    toolLabel: 'Ergebnis scribbeln',
    label: 'Nur das Ergebnis',
    instruction: 'Schreib nur dein Ergebnis auf.',
    input: 'scribble',
    workRequired: false,
    review:
      'Nur das Ergebnis ist verlangt. Ein fehlender Lösungsweg ist kein Mangel; work_required=false.',
  },
  work: {
    checkLabel: 'Rechnung prüfen',
    toolLabel: 'Rechnung fotografieren',
    label: 'Ergebnis mit Rechenweg',
    instruction: 'Rechne mit vollständigem Rechenweg.',
    input: 'camera',
    workRequired: true,
    review:
      'Ein nachvollziehbarer Rechenweg ist verpflichtend; work_required=true.',
  },
  drawing: {
    checkLabel: 'Zeichnung prüfen',
    toolLabel: 'Zeichnung fotografieren',
    label: 'Zeichnung oder Skizze',
    instruction: 'Zeichne sauber und beschrifte das Wichtige.',
    input: 'camera',
    workRequired: false,
    review:
      'Verlangt ist eine Zeichnung/Skizze. Bewerte fachlich entscheidende Merkmale (Lage, Verlauf, Achsen, Beschriftung, Maßstab soweit gefordert), nicht die Zeichenqualität. result_status beschreibt die Korrektheit der Zeichnung; work_required=false.',
  },
  explanation: {
    checkLabel: 'Erklärung prüfen',
    toolLabel: 'Erklärung scribbeln',
    label: 'Erklärung in Worten',
    instruction: 'Erkläre in eigenen Worten, kurz und vollständig.',
    input: 'scribble',
    workRequired: false,
    review:
      'Verlangt ist eine Erklärung in Worten. Bewerte inhaltliche Richtigkeit und Vollständigkeit der Kernaussagen, nicht Rechtschreibung oder Stil. result_status beschreibt die fachliche Aussage; work_required=false.',
  },
}

/** Einheitliches Format aller Teilaufgaben oder null bei gemischten Formaten. */
export function commonAnswerFormat(
  formats: TestAnswerFormat[],
): TestAnswerFormat | null {
  return formats.length && formats.every(format => format === formats[0])
    ? formats[0]
    : null
}

/** Beschriftung des Prüf-Knopfs beim Üben. */
export function checkButtonLabel(formats: TestAnswerFormat[]) {
  const common = commonAnswerFormat(formats)
  return common ? TEST_ANSWER_FORMATS[common].checkLabel : 'Antwort prüfen'
}

export function normalizeAnswerFormat(value: unknown): TestAnswerFormat {
  return typeof value === 'string' &&
    Object.prototype.hasOwnProperty.call(TEST_ANSWER_FORMATS, value)
    ? (value as TestAnswerFormat)
    : DEFAULT_TEST_ANSWER
}

export function normalizeTestInput(
  value: unknown,
  format: TestAnswerFormat,
): TestInput {
  return value === 'camera' || value === 'scribble'
    ? value
    : TEST_ANSWER_FORMATS[format].input
}

export function normalizeTestIterations(value: unknown): number {
  if (typeof value !== 'number' || !Number.isFinite(value))
    return DEFAULT_TEST_ITERATIONS
  return Math.min(MAX_TEST_ITERATIONS, Math.max(1, Math.round(value)))
}

type Status = 'correct' | 'incorrect' | 'not_provided' | 'uncertain'
const STATUSES: Status[] = ['correct', 'incorrect', 'not_provided', 'uncertain']

export type TestPartReview = {
  part: string
  verdict: 'correct' | 'incorrect' | 'missing' | 'uncertain'
  resultStatus: Status
  workStatus: Status
  workRequired: boolean
  note: string
}

export type TestReview = {
  imageConfidence: number
  assessmentConfidence: number
  parts: TestPartReview[]
  uncertaintyQuestion: string | null
  feedback: string
}

export type TestOutcome = 'passed' | 'failed' | 'retake'
export type TestDecision = {
  outcome: TestOutcome
  /** Kurzer, technischer Grund (für Anzeige-Logik und Tests, nicht für Lernende). */
  reason:
    | 'all_correct'
    | 'error_found'
    | 'unreadable'
    | 'missing_parts'
    | 'uncertain'
    | 'work_missing'
    | 'low_confidence'
    | 'no_parts'
  missingParts: string[]
}

export const TEST_REVIEW_RESPONSE_FORMAT = {
  type: 'json_schema',
  json_schema: {
    name: 'student_test_review',
    strict: true,
    schema: {
      type: 'object',
      additionalProperties: false,
      properties: {
        image_observation: {
          type: 'string',
          description:
            'Kurze Klartext-Beschreibung, was auf den Bildern sicher erkennbar ist, ohne LaTeX. Unleserliche Stellen ausdrücklich nennen.',
        },
        image_confidence: {
          type: 'number',
          description:
            'Lesbarkeit der für die Bewertung entscheidenden Zeichen, 0 bis 1.',
        },
        parts: {
          type: 'array',
          description:
            'Genau ein Eintrag je verlangter Teilaufgabe in der Reihenfolge der Aufgabenstellung.',
          items: {
            type: 'object',
            additionalProperties: false,
            properties: {
              part: {
                type: 'string',
                description: 'Kennung der Teilaufgabe, z. B. a, b oder single.',
              },
              student_work: {
                type: 'string',
                description:
                  'Nur tatsächlich sichtbare Arbeit zu dieser Teilaufgabe, knapp transkribiert.',
              },
              reference_check: {
                type: 'string',
                description:
                  'Knappes fachliches Prüfergebnis gegen die interne Referenz, inkl. Äquivalenz, Einheiten, Rundung.',
              },
              work_required: {
                type: 'boolean',
                description:
                  'true, wenn diese Teilaufgabe einen Rechen- oder Lösungsweg verlangt; false nur bei reinen Ablese-, Nenn- oder Ankreuzfragen.',
              },
              result_status: { type: 'string', enum: STATUSES },
              work_status: { type: 'string', enum: STATUSES },
              verdict: {
                type: 'string',
                enum: ['correct', 'incorrect', 'missing', 'uncertain'],
              },
              note: {
                type: 'string',
                description:
                  'Ein kurzer Satz an die lernende Person zu dieser Teilaufgabe, ohne Musterlösung zu verraten.',
              },
            },
            required: [
              'part',
              'student_work',
              'reference_check',
              'work_required',
              'result_status',
              'work_status',
              'verdict',
              'note',
            ],
          },
        },
        assessment_confidence: {
          type: 'number',
          description: 'Sicherheit der fachlichen Gesamtbeurteilung, 0 bis 1.',
        },
        uncertainty_question: {
          type: ['string', 'null'],
          description:
            'Bei unleserlicher oder mehrdeutiger Einreichung genau eine konkrete Bitte (z. B. neues Foto einer Stelle), sonst null.',
        },
        feedback: {
          type: 'string',
          description:
            'Kurzes Feedback (2 bis 4 Sätze) an die lernende Person, passend zu den Teilurteilen. Verrät bei Fehlern nicht die vollständige Lösung.',
        },
      },
      required: [
        'image_observation',
        'image_confidence',
        'parts',
        'assessment_confidence',
        'uncertainty_question',
        'feedback',
      ],
    },
  },
}

function unit(value: unknown) {
  return typeof value === 'number' &&
    Number.isFinite(value) &&
    value >= 0 &&
    value <= 1
    ? value
    : 0
}
function text(value: unknown, limit: number) {
  return typeof value === 'string' ? value.trim().slice(0, limit) : ''
}
function status(value: unknown): Status {
  return STATUSES.includes(value as Status) ? (value as Status) : 'uncertain'
}

export function parseTestReview(raw: string): TestReview {
  const value: unknown = JSON.parse(raw)
  if (!value || typeof value !== 'object' || Array.isArray(value))
    throw new Error('Ungültige Testbewertung')
  const data = value as Record<string, unknown>
  if (!Array.isArray(data.parts)) throw new Error('Teilurteile fehlen')

  const parts: TestPartReview[] = data.parts.slice(0, 26).map(entry => {
    const part =
      entry && typeof entry === 'object'
        ? (entry as Record<string, unknown>)
        : {}
    const verdict = ['correct', 'incorrect', 'missing', 'uncertain'].includes(
      part.verdict as string,
    )
      ? (part.verdict as TestPartReview['verdict'])
      : 'uncertain'
    return {
      part: text(part.part, 12) || '?',
      verdict,
      resultStatus: status(part.result_status),
      workStatus: status(part.work_status),
      // Im Zweifel wird ein Rechenweg verlangt.
      workRequired: part.work_required !== false,
      note: text(part.note, 400),
    }
  })

  return {
    imageConfidence: unit(data.image_confidence),
    assessmentConfidence: unit(data.assessment_confidence),
    parts,
    uncertaintyQuestion: text(data.uncertainty_question, 400) || null,
    feedback: text(data.feedback, 1200),
  }
}

function partIsCorrect(part: TestPartReview) {
  return (
    part.verdict === 'correct' &&
    part.resultStatus === 'correct' &&
    (part.workStatus === 'correct' ||
      (!part.workRequired && part.workStatus === 'not_provided'))
  )
}

function partIsSurelyWrong(part: TestPartReview) {
  return (
    part.verdict === 'incorrect' &&
    (part.resultStatus === 'incorrect' || part.workStatus === 'incorrect')
  )
}

/**
 * Feste Entscheidungsregel. Grundsätze:
 * - Grün nur, wenn jede erwartete Teilaufgabe sicher korrekt ist, inkl. Weg.
 * - Gelb nur bei einem eindeutig erkannten Fehler auf lesbarer Grundlage.
 * - Alles andere: neues Foto / Ergänzung, ohne Markierung.
 */
export function decideTestOutcome(
  review: TestReview,
  expectedParts: string[],
  formats: Record<string, TestAnswerFormat> = {},
): TestDecision {
  const byPart = new Map(review.parts.map(part => [part.part, part]))
  const parts = (
    expectedParts.length
      ? expectedParts.map(
          id =>
            byPart.get(id) ??
            (expectedParts.length === 1 && review.parts.length === 1
              ? review.parts[0]
              : undefined),
        )
      : review.parts
  ).map((part, index) => {
    // Das Autorenformat entscheidet, ob ein Weg verlangt ist – nicht die KI.
    const format = formats[expectedParts[index]]
    return part && format
      ? { ...part, workRequired: TEST_ANSWER_FORMATS[format].workRequired }
      : part
  })

  if (!parts.length)
    return { outcome: 'retake', reason: 'no_parts', missingParts: [] }

  const readable = review.imageConfidence >= PASS_MIN_IMAGE_CONFIDENCE

  // Ein sicher erkannter Fehler entscheidet, auch wenn andere Teile fehlen.
  const wrong = parts.some(part => part && partIsSurelyWrong(part))
  if (
    wrong &&
    readable &&
    review.assessmentConfidence >= FAIL_MIN_ASSESSMENT_CONFIDENCE
  ) {
    return { outcome: 'failed', reason: 'error_found', missingParts: [] }
  }

  if (!readable)
    return { outcome: 'retake', reason: 'unreadable', missingParts: [] }

  const missingParts = expectedParts.filter((id, index) => {
    const part = parts[index]
    return !part || part.verdict === 'missing'
  })
  if (missingParts.length)
    return { outcome: 'retake', reason: 'missing_parts', missingParts }

  if (wrong)
    return { outcome: 'retake', reason: 'low_confidence', missingParts: [] }

  const resolved = parts as TestPartReview[]
  if (
    resolved.some(
      part =>
        part.verdict === 'correct' &&
        part.resultStatus === 'correct' &&
        part.workRequired &&
        part.workStatus === 'not_provided',
    )
  ) {
    return { outcome: 'retake', reason: 'work_missing', missingParts: [] }
  }

  if (!resolved.every(partIsCorrect))
    return { outcome: 'retake', reason: 'uncertain', missingParts: [] }

  if (review.assessmentConfidence < PASS_MIN_ASSESSMENT_CONFIDENCE)
    return { outcome: 'retake', reason: 'low_confidence', missingParts: [] }

  return { outcome: 'passed', reason: 'all_correct', missingParts: [] }
}

/**
 * Zieht eine Variante, die keinem der zu meidenden Datensätze gleicht.
 * avoidTiers ist von streng nach locker sortiert: Lässt sich die strengste
 * Stufe nicht erfüllen (kleiner Wertevorrat), wird die nächste versucht.
 * tier = -1 bedeutet: nichts Neues gefunden, letzte Ziehung zurückgegeben.
 */
export function pickDistinctVariant<T>(
  draw: () => T,
  avoidTiers: T[][],
  isEqual: (a: T, b: T) => boolean,
  triesPerTier = 300,
): { value: T; tier: number } {
  let last = draw()
  for (let tier = 0; tier < avoidTiers.length; tier++) {
    const avoid = avoidTiers[tier]
    for (let attempt = 0; attempt < triesPerTier; attempt++) {
      const candidate = attempt === 0 && tier === 0 ? last : draw()
      last = candidate
      if (!avoid.some(entry => isEqual(entry, candidate)))
        return { value: candidate, tier }
    }
  }
  return { value: last, tier: -1 }
}
