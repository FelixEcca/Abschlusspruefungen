const { describe, test } = require('node:test')
const assert = require('node:assert/strict')
const { readFileSync } = require('node:fs')
const { resolve } = require('node:path')
const ts = require('typescript')

function load(file) {
  const module = { exports: {} }
  const { outputText } = ts.transpileModule(
    readFileSync(resolve(__dirname, '..', file), 'utf8'),
    { compilerOptions: { module: ts.ModuleKind.CommonJS } },
  )
  new Function('module', 'exports', outputText)(module, module.exports)
  return module.exports
}

const {
  decideTestOutcome,
  parseTestReview,
  normalizeTestIterations,
  TEST_REVIEW_RESPONSE_FORMAT,
  DEFAULT_TEST_ITERATIONS,
  pickDistinctVariant,
  normalizeAnswerFormat,
  normalizeTestInput,
  TEST_ANSWER_FORMATS,
} = load('src/helper/test-review.ts')

function part(id, overrides = {}) {
  return {
    part: id,
    verdict: 'correct',
    resultStatus: 'correct',
    workStatus: 'correct',
    workRequired: true,
    note: '',
    ...overrides,
  }
}

function review(parts, overrides = {}) {
  return {
    imageConfidence: 0.95,
    assessmentConfidence: 0.92,
    parts,
    uncertaintyQuestion: null,
    feedback: 'ok',
    ...overrides,
  }
}

describe('Test-Modus: Entscheidungsregel', () => {
  test('alle Teilaufgaben sicher richtig mit Weg → bestanden', () => {
    const d = decideTestOutcome(review([part('a'), part('b')]), ['a', 'b'])
    assert.equal(d.outcome, 'passed')
  })

  test('ein sicher erkannter Fehler → nicht bestanden', () => {
    const d = decideTestOutcome(
      review([
        part('a'),
        part('b', { verdict: 'incorrect', resultStatus: 'incorrect' }),
      ]),
      ['a', 'b'],
    )
    assert.equal(d.outcome, 'failed')
    assert.equal(d.reason, 'error_found')
  })

  test('richtiges Ergebnis mit falschem Rechenweg → nicht bestanden', () => {
    const d = decideTestOutcome(
      review([
        part('single', { verdict: 'incorrect', workStatus: 'incorrect' }),
      ]),
      ['single'],
    )
    assert.equal(d.outcome, 'failed')
  })

  test('Fehler auf unleserlichem Foto → kein Gelb, sondern neues Foto', () => {
    const d = decideTestOutcome(
      review(
        [part('single', { verdict: 'incorrect', resultStatus: 'incorrect' })],
        { imageConfidence: 0.4 },
      ),
      ['single'],
    )
    assert.equal(d.outcome, 'retake')
    assert.equal(d.reason, 'unreadable')
  })

  test('unsicheres Fehlerurteil → neues Foto statt Gelb', () => {
    const d = decideTestOutcome(
      review(
        [part('single', { verdict: 'incorrect', resultStatus: 'incorrect' })],
        { assessmentConfidence: 0.5 },
      ),
      ['single'],
    )
    assert.equal(d.outcome, 'retake')
  })

  test('richtiges Ergebnis ohne Rechenweg → Rechenweg nachreichen', () => {
    const d = decideTestOutcome(
      review([
        part('single', { verdict: 'uncertain', workStatus: 'not_provided' }),
      ]),
      ['single'],
    )
    assert.equal(d.outcome, 'retake')
  })

  test('reine Ablesefrage ohne Weg → bestanden', () => {
    const d = decideTestOutcome(
      review([
        part('single', { workStatus: 'not_provided', workRequired: false }),
      ]),
      ['single'],
    )
    assert.equal(d.outcome, 'passed')
  })

  test('fehlende Teilaufgabe → nachreichen, nicht Gelb', () => {
    const d = decideTestOutcome(
      review([
        part('a'),
        part('b', {
          verdict: 'missing',
          resultStatus: 'not_provided',
          workStatus: 'not_provided',
        }),
      ]),
      ['a', 'b'],
    )
    assert.equal(d.outcome, 'retake')
    assert.deepEqual(d.missingParts, ['b'])
  })

  test('vom Modell weggelassene Teilaufgabe zählt als fehlend', () => {
    const d = decideTestOutcome(review([part('a')]), ['a', 'b'])
    assert.equal(d.outcome, 'retake')
    assert.deepEqual(d.missingParts, ['b'])
  })

  test('geringe Gesamtsicherheit verhindert Grün', () => {
    const d = decideTestOutcome(
      review([part('a')], { assessmentConfidence: 0.6 }),
      ['a'],
    )
    assert.equal(d.outcome, 'retake')
  })

  test('uncertain-Urteil verhindert Grün', () => {
    const d = decideTestOutcome(
      review([part('a'), part('b', { verdict: 'uncertain' })]),
      ['a', 'b'],
    )
    assert.equal(d.outcome, 'retake')
  })

  test('Einzelaufgabe mit abweichender Kennung wird zugeordnet', () => {
    const d = decideTestOutcome(review([part('a')]), ['single'])
    assert.equal(d.outcome, 'passed')
  })
})

describe('Test-Modus: Parser und Konfiguration', () => {
  test('Parser setzt unbekannte Werte vorsichtig', () => {
    const parsed = parseTestReview(
      JSON.stringify({
        image_observation: '',
        image_confidence: 7,
        assessment_confidence: 'hoch',
        uncertainty_question: null,
        feedback: 'x',
        parts: [{ part: 'a', verdict: 'super', result_status: 'yes' }],
      }),
    )
    assert.equal(parsed.imageConfidence, 0)
    assert.equal(parsed.assessmentConfidence, 0)
    assert.equal(parsed.parts[0].verdict, 'uncertain')
    assert.equal(parsed.parts[0].resultStatus, 'uncertain')
    // Im Zweifel wird ein Rechenweg verlangt.
    assert.equal(parsed.parts[0].workRequired, true)
    assert.equal(
      decideTestOutcome(parsed, ['a']).outcome,
      'retake',
      'Unklare Modellausgabe darf nie zu Grün oder Gelb führen',
    )
  })

  test('Parser lehnt Ausgabe ohne Teilurteile ab', () => {
    assert.throws(() => parseTestReview('{"feedback":"x"}'))
  })

  test('Iterationen: Standard 2, Grenzen 1 bis 5', () => {
    assert.equal(DEFAULT_TEST_ITERATIONS, 2)
    assert.equal(normalizeTestIterations(undefined), 2)
    assert.equal(normalizeTestIterations(0), 1)
    assert.equal(normalizeTestIterations(3.4), 3)
    assert.equal(normalizeTestIterations(12), 5)
  })

  test('Antwortschema ist strikt und verlangt alle Felder', () => {
    const schema = TEST_REVIEW_RESPONSE_FORMAT.json_schema.schema
    assert.equal(TEST_REVIEW_RESPONSE_FORMAT.json_schema.strict, true)
    assert.deepEqual(
      [...schema.required].sort(),
      Object.keys(schema.properties).sort(),
    )
    const item = schema.properties.parts.items
    assert.deepEqual(
      [...item.required].sort(),
      Object.keys(item.properties).sort(),
    )
  })
})

describe('Test-Modus: Variantenwahl', () => {
  const pool = [12.49, 18.95, 27.51, 43.89, 68.12]
  let i = 0
  const draw = () => pool[i++ % pool.length]
  const same = (a, b) => a === b

  test('meidet alle bereits gezeigten Werte (kleiner Vorrat wie Aufgabe 9608)', () => {
    const shown = [12.49, 18.95]
    for (let round = 0; round < 3; round++) {
      const { value, tier } = pickDistinctVariant(draw, [shown], same)
      assert.equal(tier, 0)
      assert.ok(!shown.includes(value), `${value} wurde wiederholt`)
      shown.push(value)
    }
    assert.equal(new Set(shown).size, 5)
  })

  test('weicht auf lockere Stufe aus, wenn ältere Tests den Vorrat erschöpfen', () => {
    const strict = [12.49, 18.95]
    const recent = [27.51, 43.89, 68.12]
    const { value, tier } = pickDistinctVariant(
      draw,
      [[...strict, ...recent], strict],
      same,
      50,
    )
    assert.equal(tier, 1)
    assert.ok(!strict.includes(value))
  })

  test('liefert trotzdem eine Variante, wenn gar nichts Neues möglich ist', () => {
    const { tier } = pickDistinctVariant(() => 1, [[1]], same, 20)
    assert.equal(tier, -1)
  })
})

describe('Test-Modus: Antwortformate', () => {
  test('„Nur das Ergebnis“ besteht ohne Rechenweg, auch wenn die KI einen verlangt', () => {
    const d = decideTestOutcome(
      review([
        part('single', { workStatus: 'not_provided', workRequired: true }),
      ]),
      ['single'],
      { single: 'value' },
    )
    assert.equal(d.outcome, 'passed')
  })

  test('„Rechenweg“ verlangt den Weg, auch wenn die KI ihn für entbehrlich hält', () => {
    const d = decideTestOutcome(
      review([
        part('single', { workStatus: 'not_provided', workRequired: false }),
      ]),
      ['single'],
      { single: 'work' },
    )
    assert.equal(d.outcome, 'retake')
    assert.equal(d.reason, 'work_missing')
  })

  test('gemischte Formate je Teilaufgabe', () => {
    const d = decideTestOutcome(
      review([part('a', { workStatus: 'not_provided' }), part('b')]),
      ['a', 'b'],
      { a: 'value', b: 'work' },
    )
    assert.equal(d.outcome, 'passed')
  })

  test('Standardformat und Werkzeuge', () => {
    assert.equal(normalizeAnswerFormat(undefined), 'work')
    assert.equal(normalizeAnswerFormat('quatsch'), 'work')
    assert.equal(normalizeTestInput(undefined, 'value'), 'scribble')
    assert.equal(normalizeTestInput(undefined, 'work'), 'camera')
    assert.equal(normalizeTestInput(undefined, 'drawing'), 'camera')
    assert.equal(normalizeTestInput(undefined, 'explanation'), 'scribble')
    assert.equal(normalizeTestInput('scribble', 'work'), 'scribble')
    for (const meta of Object.values(TEST_ANSWER_FORMATS)) {
      assert.ok(meta.label && meta.instruction && meta.review)
    }
  })
})

describe('Test-Modus: Beschriftung nach Format', () => {
  const { checkButtonLabel, commonAnswerFormat } = load(
    'src/helper/test-review.ts',
  )
  test('Knopf sagt, was geprüft wird', () => {
    assert.equal(checkButtonLabel(['work']), 'Rechnung prüfen')
    assert.equal(checkButtonLabel(['value', 'value']), 'Ergebnis prüfen')
    assert.equal(checkButtonLabel(['drawing']), 'Zeichnung prüfen')
    assert.equal(checkButtonLabel(['explanation']), 'Erklärung prüfen')
    assert.equal(checkButtonLabel(['value', 'work']), 'Antwort prüfen')
    assert.equal(checkButtonLabel([]), 'Antwort prüfen')
    assert.equal(commonAnswerFormat(['work', 'value']), null)
  })
})
