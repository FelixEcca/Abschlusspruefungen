const assert = require('node:assert/strict')
const { readFileSync } = require('node:fs')
const { resolve } = require('node:path')
const { test } = require('node:test')
const ts = require('typescript')
const { createElement, Fragment } = require('react')
const { renderToStaticMarkup } = require('react-dom/server')

function load(name, dependencies = {}, source) {
  const fileName = resolve(__dirname, '../src', name)
  const { outputText } = ts.transpileModule(
    source ?? readFileSync(fileName, 'utf8'),
    {
      fileName,
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        target: ts.ScriptTarget.ES2022,
        jsx: ts.JsxEmit.ReactJSX,
        esModuleInterop: true,
      },
    },
  )
  const loadedModule = { exports: {} }
  new Function('module', 'exports', 'require', outputText)(
    loadedModule,
    loadedModule.exports,
    id => (Object.hasOwn(dependencies, id) ? dependencies[id] : require(id)),
  )
  return loadedModule.exports
}

const draftModule = load('studio/draft.ts')
const progressModule = load('studio/progress.ts')
const planProgressModule = load('studio/plan-progress.ts')
const { isStudioBrief, isStudioDraft, parseStudioId, exportStudioTsx } =
  draftModule
const { studioDemo } = load('studio/demo.ts')
const server = load('studio/server.ts')
const mailDraft = load('studio/mail-draft.ts', { './draft': draftModule })
const rngModule = load('helper/rng.ts')
const operations = load('studio/operations.ts', {
  '@/helper/round-to-digits': load('helper/round-to-digits.tsx'),
})
const parametric = load('studio/parametric.ts', {
  './draft': draftModule,
  './operations': operations,
})
const { compileStudioExercise } = load('studio/compile-exercise.ts', {
  './parametric': parametric,
  './operations': operations,
})
const { parametricStudioDemo } = load('studio/parametric-demo.ts')
const trainingPlan = parametricStudioDemo('training', 'Kinematik')
const examPlan = parametricStudioDemo('exam', '')
const training = studioDemo('training', 'Kinematik')
const exam = studioDemo('exam', '')
const accessCode = 'fake-studio-code-for-tests'
const print = load('helper/pretty-print.tsx', { './math-builder': {} })
const valueTable = load('components/exercise-view/ValueTable.tsx')
const diagramView = load('studio/StudioDiagramView.tsx')
const { previewStudioExercise } = load('studio/parametric-exercise.tsx', {
  '@/components/exercise-view/ValueTable': valueTable,
  '@/helper/pretty-print': print,
  './StudioDiagramView': diagramView,
  './parametric': parametric,
})
const render = element =>
  renderToStaticMarkup(element).replace(/:[Rr][0-9a-z]+:/g, ':svg:')
const downloadDeps = {
  '@/components/exercise-view/ValueTable': valueTable,
  '@/studio/StudioDiagramView': diagramView,
  '@/studio/draft': draftModule,
  '@/helper/pretty-print': print,
  '@/helper/round-to-digits': load('helper/round-to-digits.tsx'),
}
const paragraph = value => ({
  kind: 'paragraph',
  content: [{ kind: 'text', value }],
})
const material = (...blocks) => ({ blocks, diagram: null })

test('Outlook draft contains the unchanged TSX, fixed recipient and UTF-8 note', () => {
  const { draft, brief } = trainingPlan
  const file = compileStudioExercise(17000, draft, brief, 'Training')
  const options = {
    recipient: 'studio+test@example.invalid',
    sender: '  Thomas Möller ',
    message: 'Hier ist die Lösung.\nKosten: 12 €.',
    title: draft.title,
    file,
  }
  const email = mailDraft.createStudioMailDraft(options)
  assert.equal(email.filename, 'Aufgabe-17000.eml')
  assert.match(
    email.source,
    /^X-Unsent: 1\r\nTo: studio\+test@example\.invalid\r\n/,
  )
  assert.match(email.source, /Subject: Gisela-Aufgabenstudio: Aufgabe 17000/)
  const boundary = email.source.match(/boundary="([^"]+)"/)[1]
  const [, message, attachment, end] = email.source.split(`--${boundary}`)
  assert.equal(end, '--\r\n')
  const decode = part => {
    const body = part.split('\r\n\r\n')[1].trim()
    assert.ok(body.split('\r\n').every(line => line.length <= 76))
    return Buffer.from(body, 'base64').toString('utf8')
  }
  assert.equal(
    decode(message),
    `Eingereicht von: Thomas Möller\r\nAufgabe 17000: ${draft.title}\r\n\r\nHier ist die Lösung.\r\nKosten: 12 €.`,
  )
  assert.match(
    attachment,
    /Content-Disposition: attachment; filename="17000\.tsx"/,
  )
  assert.equal(decode(attachment), file.source)
  assert.throws(() =>
    mailDraft.createStudioMailDraft({ ...options, sender: ' ' }),
  )
  assert.throws(() =>
    mailDraft.createStudioMailDraft({ ...options, message: ' ' }),
  )
  assert.throws(() =>
    mailDraft.createStudioMailDraft({
      ...options,
      recipient: 'studio@example.invalid\r\nBcc: other@example.invalid',
    }),
  )
  assert.throws(() =>
    mailDraft.createStudioMailDraft({
      ...options,
      file: { ...file, filename: 'invalid".tsx' },
    }),
  )
})

test('the draft recipient is only available to an authorized studio user', async t => {
  const recipient = 'studio@example.invalid'
  t.mock.method(mailDraft, 'studioMailAddress', () => recipient)
  const makeRoute = code =>
    load('app/api/aufgabenstudio/mail-recipient/route.ts', {
      '@/studio/mail-draft': mailDraft,
      '@/studio/server': { ...server, studioAccessCode: () => code },
    }).GET
  const makeRequest = (code = '') =>
    new Request('http://localhost/api/aufgabenstudio/mail-recipient', {
      headers: { 'x-gisela-studio-access': code },
    })
  const GET = makeRoute(accessCode)
  const denied = GET(makeRequest('incorrect'))
  assert.equal(denied.status, 401)
  assert.equal((await denied.json()).recipient, undefined)
  assert.equal(GET(makeRequest()).status, 401)
  assert.equal(makeRoute(null)(makeRequest(accessCode)).status, 503)
  const allowed = GET(makeRequest(accessCode))
  assert.equal(allowed.status, 200)
  assert.equal(allowed.headers.get('cache-control'), 'private, no-store')
  assert.deepEqual(await allowed.json(), { recipient })
})

test('changing lengths and kerfs produces real variation and correct derived results', () => {
  const { Rng } = rngModule
  const brief = {
    ...examPlan.brief,
    parts: ['Berechne die Anzahl und die Restlänge.'],
  }
  const plan = {
    title: 'Teilen von Längen',
    duration: 5,
    parameters: [
      { kind: 'integer', name: 'stange', min: 1800, max: 3200, step: 100 },
      { kind: 'integer', name: 'teil', min: 85, max: 155, step: 5 },
      { kind: 'integer', name: 'schnitt', min: 2, max: 4, step: 1 },
    ],
    calculations: [
      { name: 'bedarf', op: 'add', args: ['teil', 'schnitt'] },
      { name: 'quotient', op: 'div', args: ['stange', 'bedarf'] },
      { name: 'anzahl', op: 'floor', args: ['quotient'] },
      { name: 'rest', op: 'mod', args: ['stange', 'bedarf'] },
    ],
    constraints: [{ op: '>=', left: 'anzahl', right: 1 }],
    original: [
      { name: 'stange', value: 3000 },
      { name: 'teil', value: 148 },
      { name: 'schnitt', value: 2 },
    ],
    intro: material(),
    parts: [
      {
        points: 2,
        duration: null,
        question: material(
          paragraph(
            'Länge {{stange}} mm, Teilstück {{teil}} mm und Sägeschnitt {{schnitt}} mm.',
          ),
        ),
        solution: material(
          paragraph(
            'Es passen {{anzahl}} Teilstücke hinein. Übrig bleiben {{rest}} mm.',
          ),
        ),
      },
    ],
    reviewNotes: [],
  }
  assert.equal(parametric.isStudioPlan(plan, brief), true)
  assert.equal(
    parametric.validateStudioGeneration(plan, new Rng('samples')),
    null,
  )
  const data = parametric.originalStudioParameters(plan)
  const original = parametric.calculateStudioFields(plan, data)
  assert.equal(original.anzahl, 20)
  assert.equal(original.rest, 0)
  const questions = new Set()
  for (let i = 0; i < 160; i++) {
    const data = parametric.drawStudioParameters(plan, new Rng(`length-${i}`))
    const fields = parametric.calculateStudioFields(plan, data)
    assert.equal(
      fields.anzahl,
      Math.floor(data.stange / (data.teil + data.schnitt)),
    )
    assert.equal(
      fields.anzahl * (data.teil + data.schnitt) + fields.rest,
      data.stange,
    )
    assert.ok(fields.rest >= 0 && fields.rest < fields.bedarf)
    questions.add(parametric.studioQuestionKey(plan, fields))
  }
  assert.ok(questions.size > 100)
  const narrow = structuredClone(plan)
  narrow.parameters.forEach(p => {
    p.max = p.min
  })
  assert.match(
    parametric.validateStudioGeneration(narrow, new Rng('samples')),
    /zu wenige unterschiedliche/,
  )
  const invalid = structuredClone(plan)
  invalid.calculations[1].args[1] = 'nichtDefiniert'
  assert.equal(parametric.isStudioPlan(invalid, brief), false)
  assert.equal(parametric.isStudioPlan(exam.draft, brief), false)
  const file = compileStudioExercise(17000, plan, brief, 'Prüfung')
  assert.match(
    file.source,
    /originalData: \{\s+stange: 3000,\s+teil: 148,\s+schnitt: 2,/,
  )
  assert.match(file.source, /Math.floor\(_quotient\)/)
  assert.match(file.source, /fields.anzahl\) >= \(1\)/)
  assert.match(file.source, /task\(\{ data \}\)/)
  assert.doesNotMatch(file.source, /tasks:|buildStudioExercise|variants:/)
})

test('the normal TSX export runs the same generator and renders the same material as the studio', () => {
  const { brief, draft } = examPlan
  const source = 'Prüfung 2023'
  assert.equal(parametric.isStudioPlan(draft, brief), true)
  assert.equal(
    parametric.validateStudioGeneration(draft, new rngModule.Rng('validation')),
    null,
  )
  const preview = previewStudioExercise(draft, {
    source,
    useCalculator: brief.useCalculator,
  })
  const file = compileStudioExercise(17000, draft, brief, source)
  const ast = ts.createSourceFile(
    file.filename,
    file.source,
    ts.ScriptTarget.Latest,
    true,
  )
  assert.deepEqual(ast.parseDiagnostics, [])
  assert.equal(file.filename, '17000.tsx')
  assert.match(file.source, /interface DATA \{/)
  assert.match(file.source, /export const exercise17000: Exercise<DATA> = \{/)
  assert.match(file.source, /rng.randomIntBetween/)
  assert.match(file.source, /rng.randomItemFromArray/)
  assert.match(file.source, /tasks: \[/)
  assert.match(
    file.source,
    /<p>Bestimme die Geschwindigkeit <InlineMath math=\{"v"\} \/> aus der Tabelle\.<\/p>/,
  )
  assert.match(file.source, /<ValueTable/)
  assert.match(file.source, /<BlockMath/)
  assert.match(file.source, /<StudioDiagramView/)
  assert.doesNotMatch(
    file.source,
    /variants:|buildStudioExercise|StudioMaterial|markdown/,
  )
  const { exercise17000: downloaded } = load(
    'studio/17000.tsx',
    downloadDeps,
    file.source,
  )
  const visible = new Set()
  for (let i = 0; i < 80; i++) {
    const rng = new rngModule.Rng(`draw-${i}`)
    const data = preview.generator(rng)
    assert.deepEqual(downloaded.generator(new rngModule.Rng(`draw-${i}`)), data)
    assert.equal(
      preview.constraint({ data, rng }),
      downloaded.constraint({ data, rng }),
    )
    visible.add(
      parametric.studioQuestionKey(
        draft,
        parametric.calculateStudioFields(draft, data),
      ),
    )
  }
  assert.ok(visible.size > 65)
  assert.deepEqual(preview.originalData, downloaded.originalData)
  const original = { data: preview.originalData }
  for (const [i, task] of preview.tasks.entries()) {
    assert.equal(
      render(task.task(original)),
      render(downloaded.tasks[i].task(original)),
    )
    assert.equal(
      render(task.solution(original)),
      render(downloaded.tasks[i].solution(original)),
    )
  }
  assert.match(render(downloaded.tasks[0].task(original)), /<table>/)
  assert.match(render(downloaded.tasks[1].task(original)), /<polyline/)
  assert.match(render(downloaded.tasks[1].solution(original)), /class="katex"/)
})

test('Metall zuschneiden exports paragraphs, a KaTeX calculation and a bold result', () => {
  const brief = { ...training.brief, parts: ['Berechne den Metallbedarf.'] }
  const plan = {
    title: 'Metall zuschneiden',
    duration: 5,
    parameters: [
      { kind: 'integer', name: 'stueckzahl', min: 3, max: 8, step: 1 },
      { kind: 'choice', name: 'laenge', values: [0.3, 0.4, 0.5, 0.6, 0.8, 1] },
    ],
    calculations: [
      { name: 'rohlaenge', op: 'mul', args: ['stueckzahl', 'laenge'] },
      { name: 'gesamtlaenge', op: 'round', args: ['rohlaenge', 2] },
    ],
    constraints: [],
    original: [
      { name: 'stueckzahl', value: 4 },
      { name: 'laenge', value: 0.5 },
    ],
    intro: material(paragraph('Bearbeite die Aufgabe zum Zuschnitt.')),
    parts: [
      {
        points: 2,
        duration: null,
        question: material(
          paragraph(
            'Wie viel Metall braucht man für {{stueckzahl}} Werkstücke à {{laenge}} m?',
          ),
        ),
        solution: material(
          paragraph(
            'Multipliziere die Anzahl der Werkstücke mit der Länge eines Werkstücks:',
          ),
          {
            kind: 'blockMath',
            math: String.raw`{{stueckzahl}} \cdot {{laenge}}\,\mathrm{m} = {{gesamtlaenge}}\,\mathrm{m}`,
          },
          {
            kind: 'paragraph',
            content: [
              { kind: 'text', value: 'Es werden insgesamt ' },
              { kind: 'strong', value: '{{gesamtlaenge}} m' },
              { kind: 'text', value: ' Metall benötigt.' },
            ],
          },
        ),
      },
    ],
    reviewNotes: [],
  }
  const source = '[Grundlagen]'
  const file = compileStudioExercise(25000, plan, brief, source)
  assert.match(
    file.source,
    /<p>Wie viel Metall braucht man für \{pp\(fields.stueckzahl\)\}/,
  )
  assert.match(file.source, /<BlockMath math=/)
  assert.match(file.source, /<strong>\{pp\(fields.gesamtlaenge\)\} m<\/strong>/)
  assert.doesNotMatch(file.source, /InlineMath|StudioMaterial|markdown/)
  const { exercise25000: exercise } = load(
    'studio/25000.tsx',
    downloadDeps,
    file.source,
  )
  const preview = previewStudioExercise(plan, { source, useCalculator: true })
  const original = { data: exercise.originalData }
  assert.equal(render(exercise.task(original)), render(preview.task(original)))
  assert.equal(
    render(exercise.solution(original)),
    render(preview.solution(original)),
  )
  assert.match(render(exercise.task(original)), /4 Werkstücke à 0,5 m/)
  assert.match(render(exercise.solution(original)), /class="katex-display"/)
  assert.match(
    render(exercise.solution(original)),
    /insgesamt <strong>2 m<\/strong> Metall/,
  )
})

test('native JSX escapes model text and rejects invalid structures or math references', () => {
  const { draft, brief } = trainingPlan
  const unsafeText = 'Vergleiche <img src=x>, 1 < 2 & 2 > 1, {x}, &lt; und €.'
  const plan = structuredClone(draft)
  plan.intro = material(paragraph(unsafeText))
  const file = compileStudioExercise(17000, plan, brief, 'Training')
  const { exercise17000: downloaded } = load(
    'studio/17000.tsx',
    downloadDeps,
    file.source,
  )
  const preview = previewStudioExercise(plan, {
    source: 'Training',
    useCalculator: true,
  })
  assert.equal(
    render(downloaded.intro({})),
    render(preview.intro({ data: {} })),
  )
  assert.doesNotMatch(render(downloaded.intro({})), /<img/)
  assert.match(render(downloaded.intro({})), /&lt;img/)
  const invalid = [
    { markdown: 'old Markdown text', diagram: null },
    material({ kind: 'blockMath', math: '$$x$$' }),
    material({ kind: 'blockMath', math: '{{context}}' }),
    material({ kind: 'unknown', value: 'content' }),
    material({ kind: 'table', headers: ['A', 'B'], rows: [['2']] }),
  ]
  for (const intro of invalid) {
    assert.equal(parametric.isStudioPlan({ ...draft, intro }, brief), false)
  }
})

test('migrated training exercises generate varied inputs and render native JSX and KaTeX', () => {
  const paths = {
    12001: 'Mathe1_3BKGD3/12001',
    12002: 'Mathe1_3BKGD3/12002',
    19500: 'AV_BFK_Metall/19500',
    27000: 'Mathe_Vorbereitungskurs_Techniker/27000',
  }
  const exercises = {}
  const samples = {}
  for (const [id, path] of Object.entries(paths)) {
    const modulePath = `content/implementations/${path}.tsx`
    const source = readFileSync(
      resolve(__dirname, '../src', modulePath),
      'utf8',
    )
    assert.doesNotMatch(source, /buildStudioExercise|StudioMaterial|markdown:/)
    const exercise = load(modulePath, downloadDeps)[`exercise${id}`]
    exercises[id] = exercise
    const draw = i =>
      exercise.generator(new rngModule.Rng(`exercise-${id}-${i}`))
    samples[id] = Array.from({ length: 96 }, (_, i) => draw(i))
    assert.deepEqual(draw(0), samples[id][0])
    assert.ok(new Set(samples[id].map(data => JSON.stringify(data))).size > 80)
    assert.equal(exercise.originalData, undefined)
    for (const data of samples[id].slice(0, 4)) {
      const tasks = exercise.tasks ?? [exercise]
      const html = tasks.map(t => [
        render(t.task({ data })),
        render(t.solution({ data })),
      ])
      assert.ok(html.flat().every(markup => !/katex-error/.test(markup)))
      assert.ok(html.every(([, solution]) => /class="katex"/.test(solution)))
    }
  }

  const [kosten, deckung, laenge, technik] = [12001, 12002, 19500, 27000].map(
    id => exercises[id],
  )
  assert.equal(
    new Set(samples[12001].map(data => data.kontext.produkt)).size,
    5,
  )
  const kostenFall = {
    data: {
      ...samples[12001][0],
      stueckzahl: 180,
      fixkostenCent: 4200,
      stueckkostenCent: 135,
    },
  }
  assert.match(render(kosten.task(kostenFall)), /42,00 € Fixkosten/)
  assert.match(render(kosten.solution(kostenFall)), /285\{,\}00/)

  const produktIndizes = new Set()
  for (const data of samples[12002]) {
    const negative = data.produkte.flatMap(({ preis, kosten }, i) =>
      preis < kosten ? [i] : [],
    )
    assert.equal(negative.length, 1)
    produktIndizes.add(negative[0])
  }
  assert.equal(produktIndizes.size, 3)
  const verlustFall = {
    data: {
      produkte: [
        { preis: 27, kosten: 15, menge: 180 },
        { preis: 16, kosten: 19, menge: 300 },
        { preis: 40, kosten: 31, menge: 90 },
      ],
      fixkosten: 2500,
    },
  }
  assert.match(render(deckung.intro(verlustFall)), /<table>/)
  assert.match(render(deckung.tasks[0].solution(verlustFall)), /430 € Verlust/)
  assert.match(
    render(deckung.tasks[1].solution(verlustFall)),
    /<strong>Produkt B<\/strong>/,
  )

  assert.equal(new Set(samples[19500].map(data => data.material)).size, 4)
  const saegeFall = {
    data: {
      ...samples[19500][0],
      gesamtlaenge: 3000,
      teilstuecklaenge: 148,
      saegeschnitt: 2,
    },
  }
  assert.match(render(laenge.solution(saegeFall)), /20 ganze Teilstücke/)
  assert.ok(
    render(laenge.solution(saegeFall)).includes(
      String.raw`3000\,\mathrm{mm}-20\cdot150\,\mathrm{mm}=0\,\mathrm{mm}`,
    ),
  )
  const restFall = {
    data: {
      ...saegeFall.data,
      gesamtlaenge: 2500,
      teilstuecklaenge: 120,
      saegeschnitt: 3,
    },
  }
  assert.ok(
    render(laenge.solution(restFall)).includes(
      String.raw`2500\,\mathrm{mm}-20\cdot123\,\mathrm{mm}=40\,\mathrm{mm}`,
    ),
  )

  assert.deepEqual(
    technik.tasks.map(t => t.points),
    [6, 6, 12],
  )
  const technikFall = { data: samples[27000][0] }
  technikFall.data.technik.welle = {
    neuHundertstel: 1860,
    abnahmeHundertstel: 40,
  }
  for (const part of technik.tasks) {
    assert.equal(
      (render(part.task(technikFall)).match(/<li>/g) ?? []).length,
      6,
    )
    assert.equal(
      (render(part.solution(technikFall)).match(/class="katex-display"/g) ?? [])
        .length,
      6,
    )
  }
  assert.ok(
    render(technik.tasks[2].solution(technikFall)).includes(
      String.raw`d&amp;=19\,\mathrm{mm}`,
    ),
  )
})

test('a slope chart has arrowheads, one origin label and the same scale for x and y', () => {
  const { StudioDiagramView } = load('studio/StudioDiagramView.tsx')
  const diagram = {
    caption: 'Gerade g',
    xLabel: 'x',
    yLabel: 'y',
    xMin: -3,
    xMax: 5,
    yMin: -3,
    yMax: 6,
    xStep: 1,
    yStep: 1,
    series: [
      {
        label: 'g',
        kind: 'line',
        points: [
          { x: -2, y: -3 },
          { x: 2.5, y: 6 },
        ],
      },
    ],
  }
  const html = renderToStaticMarkup(
    createElement(StudioDiagramView, { diagram }),
  )
  const [, x1, y1, x2, y2] = html.match(
    /<polyline points="([\d.]+),([\d.]+) ([\d.]+),([\d.]+)"/,
  )
  assert.ok(Math.abs((y1 - y2) / (x2 - x1) - 2) < 1e-10)
  assert.match(html, /m-6 -3l6 3l-6 3/)
  assert.match(html, /m-3 6l3 -6l3 6/)
  assert.equal((html.match(/>0<\/text>/g) ?? []).length, 1)
  assert.doesNotMatch(html, /<li\b/)
})

test('a downloaded exercise renders the same questions, original diagram and solution as the preview', async () => {
  const esmModules = {}
  for (const id of [
    'react-markdown',
    'rehype-katex',
    'remark-gfm',
    'remark-math',
  ])
    esmModules[id] = { __esModule: true, ...(await import(id)) }
  const material = load('studio/exercise.tsx', {
    ...esmModules,
    '@/helper/markdown-math': load('helper/markdown-math.ts'),
    './StudioDiagramView': load('studio/StudioDiagramView.tsx'),
  })
  const pageModel = load('components/exercise-view/exercise-pages.ts', {
    '@/helper/count-letter': load('helper/count-letter.ts'),
  })
  const prose = load('helper/prose-wrapper.tsx')
  const presentation = load('components/exercise-view/presentation.ts')
  const components = {
    '@/helper/prose-wrapper': prose,
    '../ui/FaIcon': { FaIcon: () => null },
    './presentation': presentation,
    './exercise-pages': pageModel,
  }
  const { ExercisePages } = load(
    'components/exercise-view/ExercisePages.tsx',
    components,
  )
  const { ExerciseSolutionPanel } = load(
    'components/exercise-view/ExerciseChrome.tsx',
    components,
  )
  const { brief, draft } = exam
  const source = 'Prüfung 2023'
  const preview = material.buildStudioExercise(draft, {
    source,
    useCalculator: brief.useCalculator,
  })
  const downloaded = load(
    'studio/17000.tsx',
    { '@/studio/exercise': material },
    exportStudioTsx(17000, draft, brief, source).source,
  ).exercise17000

  function render(exercise) {
    const data = exercise.originalData
    const pages = pageModel.defaultExercisePages(exercise)
    return renderToStaticMarkup(
      createElement(
        Fragment,
        null,
        createElement(ExercisePages, {
          entries: pages.map(page => ({
            key: page.index,
            page,
            exercise,
            data,
          })),
          active: 1,
          useCalculator: exercise.useCalculator,
          onSelect: () => {},
        }),
        createElement(ExerciseSolutionPanel, {
          solution: pageModel
            .exercisePageTask(exercise, pages[1])
            .solution({ data }),
          height: '240px',
        }),
      ),
    )
  }
  const html = render(preview)
  assert.match(html, /Ein Modellzug/)
  assert.match(html, /<polyline/)
  assert.match(html, /Aufgabe b\)/)
  assert.match(html, /class="katex"/)
  assert.equal(render(downloaded), html)
})

function loadStudioRoute(studioSettings) {
  return load('app/api/aufgabenstudio/route.ts', {
    '@/studio/progress': progressModule,
    '@/studio/plan-progress': planProgressModule,
    '@/studio/draft': draftModule,
    '@/studio/parametric': parametric,
    '@/helper/rng': rngModule,
    '@/studio/catalog': {
      getStudioSubject: brief =>
        brief.school === 'TG11' && brief.subject === 4
          ? { label: 'Physik', topics: ['Kinematik'] }
          : undefined,
    },
    '@/studio/server': {
      ...server,
      studioSettings,
    },
  })
}

const configuredRoute = (enabled, model = 'gpt-6-luna') =>
  loadStudioRoute(() =>
    enabled ? { key: 'fake-key', accessCode, model } : null,
  )
const route = (...args) => configuredRoute(...args).POST

function sseResponse(events, { bytewise = false } = {}) {
  const text = events
    .map(event => `data: ${JSON.stringify(event)}\r\n\r\n`)
    .join('')
  const bytes = new TextEncoder().encode(`: keep-alive\r\n\r\n${text}`)
  return new Response(
    new ReadableStream({
      start(controller) {
        if (bytewise)
          for (const byte of bytes) controller.enqueue(Uint8Array.of(byte))
        else controller.enqueue(bytes)
        controller.close()
      },
    }),
    { headers: { 'content-type': 'text/event-stream' } },
  )
}

function modelStream(draft, status = 'completed') {
  const text = JSON.stringify(draft)
  const events = []
  for (let i = 0; i < text.length; i += 83)
    events.push({
      type: 'response.output_text.delta',
      delta: text.slice(i, i + 83),
    })
  events.push({
    type: `response.${status}`,
    response: {
      status,
      output: [{ content: [{ type: 'output_text', text }] }],
    },
  })
  return sseResponse(events)
}

async function streamEvents(response) {
  const events = []
  for await (const event of progressModule.readSseData(response.body))
    events.push(event)
  return events
}

test('Fluid Compute allows the configured five-minute Studio duration', () => {
  const config = JSON.parse(
    readFileSync(resolve(__dirname, '../vercel.json'), 'utf8'),
  )
  assert.equal(config.fluid, true)
  assert.equal(configuredRoute(true).maxDuration, 300)
})

test('milestones follow JSON structure, not quoted content, across arbitrary chunks', () => {
  const updates = []
  const observe = planProgressModule.trackStudioPlanProgress(2, update =>
    updates.push(update),
  )
  const plan = {
    title: 'Ignore \\"parts\\": [{"solution": {}}] and braces {}',
    parameters: [],
    intro: { blocks: [], diagram: null },
    parts: [
      {
        question: { blocks: [], diagram: {} },
        solution: { blocks: [], diagram: null },
      },
      {
        question: { blocks: [], diagram: null },
        solution: { blocks: [], diagram: {} },
      },
    ],
  }
  for (const char of JSON.stringify(plan)) observe(char)
  assert.deepEqual(
    updates.map(update => update.stage),
    [
      'parameters',
      'question',
      'diagram',
      'solution',
      'part',
      'question',
      'solution',
      'diagram',
      'part',
    ],
  )
  assert.deepEqual(
    updates
      .filter(update => update.stage === 'part')
      .map(update => update.part),
    [1, 2],
  )
  assert.ok(updates.every(update => !update.message.includes('Ignore')))
  assert.match(updates.at(-1).message, /2\/2/)
})

test('SSE reader handles UTF-8 bytes, CRLF, comments and multiline data', async () => {
  const value = { message: 'Lösung für Größe prüfen' }
  assert.deepEqual(
    await streamEvents(sseResponse([value], { bytewise: true })),
    [value],
  )
  const body = new Response(
    'event: progress\ndata: {\ndata: "part": 3}\n\ndata: [DONE]\n\n',
  ).body
  const events = []
  for await (const event of progressModule.readSseData(body)) events.push(event)
  assert.deepEqual(events, [{ part: 3 }])
  await assert.rejects(async () => {
    for await (const _event of progressModule.readSseData(
      new Response('data: {"part":3}').body,
    )) {
    }
  }, /unterbrochen/)
  await assert.rejects(async () => {
    for await (const _event of progressModule.readSseData(
      new Response('data: ' + 'x'.repeat(1_000_001)).body,
    )) {
    }
  }, /zu groß/)
})

test('client accepts only bounded progress and a final result, retaining JSON compatibility', async () => {
  const updates = []
  const draft = { title: 'Prüfung' }
  const valid = {
    type: 'progress',
    stage: 'solution',
    message: 'Lösung 3/7 wird erstellt.',
    part: 3,
    total: 7,
  }
  const response = sseResponse([
    { ...valid, stage: 'injected' },
    { ...valid, part: 900 },
    { ...valid, message: 'x'.repeat(241) },
    valid,
    { type: 'result', draft },
  ])
  assert.deepEqual(
    await progressModule.readStudioResponse(response, update =>
      updates.push(update),
    ),
    draft,
  )
  assert.equal(updates.length, 1)
  assert.equal(updates[0].part, 3)
  assert.deepEqual(
    await progressModule.readStudioResponse(Response.json({ draft }), () => {}),
    draft,
  )
  await assert.rejects(
    progressModule.readStudioResponse(sseResponse([valid]), () => {}),
    /bisheriger Entwurf bleibt erhalten/,
  )
  await assert.rejects(
    progressModule.readStudioResponse(
      sseResponse([
        valid,
        { type: 'error', status: 504, error: 'Zeitlimit erreicht' },
      ]),
      () => {},
    ),
    /Zeitlimit erreicht/,
  )
})

test('stream starts before the provider responds and reports real creation milestones', async t => {
  let release
  const pending = new Promise(resolve => {
    release = resolve
  })
  const provider = t.mock.method(globalThis, 'fetch', async (_url, options) => {
    assert.equal(JSON.parse(options.body).stream, true)
    await pending
    return modelStream(trainingPlan.draft)
  })
  const response = await route(true)(formRequest({ stream: true }))
  assert.match(response.headers.get('content-type'), /text\/event-stream/)
  assert.match(response.headers.get('cache-control'), /no-store/)
  const iterator = progressModule.readSseData(response.body)
  const first = await iterator.next()
  assert.equal(first.value.stage, 'planning')
  assert.equal(provider.mock.callCount(), 1)
  release()
  const events = [first.value]
  for await (const event of iterator) events.push(event)
  assert.deepEqual(events.at(-1), { type: 'result', draft: trainingPlan.draft })
  assert.ok(
    events.some(event => event.stage === 'question' && event.part === 2),
  )
  assert.ok(
    events.some(event => event.stage === 'solution' && event.part === 2),
  )
  assert.ok(events.some(event => event.stage === 'validation'))
  assert.equal(events.filter(event => event.type === 'result').length, 1)
  const progressText = JSON.stringify(
    events.filter(event => event.type === 'progress'),
  )
  assert.equal(progressText.includes(accessCode), false)
  assert.equal(progressText.includes(trainingPlan.draft.title), false)
})

test('seven-part creation reaches the client as progress and one validated draft', async t => {
  const draft = structuredClone(trainingPlan.draft)
  draft.parts = Array.from({ length: 7 }, (_, index) =>
    structuredClone(
      trainingPlan.draft.parts[index % trainingPlan.draft.parts.length],
    ),
  )
  const brief = {
    ...training.brief,
    parts: Array.from({ length: 7 }, (_, i) => `Teilaufgabe ${i + 1}`),
  }
  t.mock.method(globalThis, 'fetch', async () => modelStream(draft))
  const updates = []
  const response = await route(true)(formRequest({ brief, stream: true }))
  const result = await progressModule.readStudioResponse(response, update =>
    updates.push(update),
  )
  assert.deepEqual(result, draft)
  assert.ok(
    updates.some(
      update =>
        update.stage === 'solution' && update.part === 3 && update.total === 7,
    ),
  )
  assert.deepEqual(
    updates
      .filter(update => update.stage === 'part')
      .map(update => update.part),
    [1, 2, 3, 4, 5, 6, 7],
  )
  assert.equal(updates.at(-1).stage, 'validation')
})

test('stream errors remain sanitized and invalid or incomplete plans never become results', async t => {
  let upstream = () => modelStream({ ...trainingPlan.draft, parts: [] })
  t.mock.method(console, 'warn', () => {})
  t.mock.method(globalThis, 'fetch', async () => upstream())
  for (const makeResponse of [
    () => modelStream({ ...trainingPlan.draft, parts: [] }),
    () => modelStream(trainingPlan.draft, 'incomplete'),
    () => sseResponse([{ type: 'response.output_text.delta', delta: '{' }]),
    () => Response.json({ error: 'private provider detail' }, { status: 429 }),
    () => sseResponse([{ type: 'error', message: 'private provider detail' }]),
  ]) {
    upstream = makeResponse
    const events = await streamEvents(
      await route(true)(formRequest({ stream: true })),
    )
    assert.equal(events[0].stage, 'planning')
    assert.equal(events.at(-1).type, 'error')
    assert.equal(
      events.some(event => event.type === 'result'),
      false,
    )
    assert.equal(
      JSON.stringify(events).includes('private provider detail'),
      false,
    )
  }
})

test('a stream timeout sends a final error instead of silently closing', async t => {
  const timeout = new AbortController()
  t.mock.method(AbortSignal, 'timeout', () => timeout.signal)
  t.mock.method(globalThis, 'fetch', async (_url, options) => {
    timeout.abort()
    assert.equal(options.signal.aborted, true)
    throw new DOMException('Aborted', 'AbortError')
  })
  const events = await streamEvents(
    await route(true)(formRequest({ stream: true })),
  )
  assert.equal(events.at(-1).type, 'error')
  assert.equal(events.at(-1).status, 504)
  assert.match(events.at(-1).error, /bisherige Entwurf bleibt erhalten/)
})

test('closing a progress stream aborts upstream work and stops its heartbeat', async t => {
  let signal
  let finish
  const pending = new Promise(resolve => {
    finish = resolve
  })
  const cleared = t.mock.method(globalThis, 'clearInterval', () => {})
  t.mock.method(globalThis, 'setInterval', () => 'heartbeat')
  t.mock.method(globalThis, 'fetch', async (_url, options) => {
    signal = options.signal
    await pending
    throw new DOMException('Aborted', 'AbortError')
  })
  const response = await route(true)(formRequest({ stream: true }))
  const reader = response.body.getReader()
  await reader.read()
  const cancelled = reader.cancel()
  assert.equal(signal.aborted, true)
  assert.ok(cleared.mock.calls.some(call => call.arguments[0] === 'heartbeat'))
  finish()
  await cancelled
})

test('leaving the page aborts upstream work through the request signal', async t => {
  const client = new AbortController()
  let signal
  t.mock.method(globalThis, 'fetch', async (_url, options) => {
    signal = options.signal
    await new Promise(resolve =>
      signal.addEventListener('abort', resolve, { once: true }),
    )
    throw new DOMException('Aborted', 'AbortError')
  })
  const response = await route(true)(
    formRequest({ stream: true, signal: client.signal }),
  )
  client.abort()
  assert.equal(signal.aborted, true)
  const events = await streamEvents(response)
  assert.equal(
    events.some(event => event.type === 'result'),
    false,
  )
})

function formRequest({
  brief = training.brief,
  id = '17000',
  code = accessCode,
  file,
  previous,
  revision,
  stream = false,
  signal,
} = {}) {
  const body = new FormData()
  if (id !== null) body.set('id', id)
  body.set('brief', JSON.stringify(brief))
  if (file) body.append('attachments', file)
  if (previous) body.set('previous', JSON.stringify(previous))
  if (revision) body.set('revision', revision)
  return new Request('http://localhost/api/aufgabenstudio', {
    method: 'POST',
    headers: {
      'x-gisela-studio-access': code,
      ...(stream ? { accept: 'text/event-stream' } : {}),
    },
    body,
    signal,
  })
}

test('validates school task fields and expected part count', () => {
  assert.equal(isStudioBrief(training.brief), true)
  assert.equal(isStudioBrief(exam.brief), true)
  assert.equal(isStudioBrief({ ...exam.brief, year: null }), false)
  assert.equal(isStudioDraft(training.draft, training.brief), true)
  assert.equal(isStudioDraft(exam.draft, exam.brief), true)
  assert.equal(isStudioDraft(exam.draft, training.brief), false)
  assert.equal(
    isStudioDraft(training.draft, { ...training.brief, parts: ['one'] }),
    false,
  )
})

test('rejects duplicate variants, invalid points and unexpected code fields', () => {
  const { brief, draft } = training
  const modified = structuredClone(draft)
  modified.variants[1] = structuredClone(modified.variants[0])
  modified.variants[1].parts[0].solution.markdown = 'Different solution only'
  assert.equal(isStudioDraft(modified, brief), false)
  const offscreen = structuredClone(draft)
  offscreen.variants[0].intro.diagram.series[0].points[0].x = -100
  assert.equal(isStudioDraft(offscreen, brief), false)
  const injected = structuredClone(draft)
  injected.variants[0].parts[0].question.code = 'alert(1)'
  assert.equal(isStudioDraft(injected, brief), false)
})

test('TSX exports typed data with original and no executable model text', () => {
  const draft = structuredClone(exam.draft)
  draft.original.parts[0].question.markdown =
    'Aufgabe: `"${neverExecute()}\u2028</script>'
  const file = exportStudioTsx(17000, draft, exam.brief, 'Prüfung 2023')
  assert.equal(file.filename, '17000.tsx')
  const ast = ts.createSourceFile(
    file.filename,
    file.source,
    ts.ScriptTarget.Latest,
    true,
  )
  assert.equal(ast.parseDiagnostics.length, 0)
  assert.equal(ast.statements.length, 4)
  assert.equal(
    ast.statements[3].declarationList.declarations[0].name.getText(ast),
    'exercise17000',
  )
  const dataLiteral =
    ast.statements[2].declarationList.declarations[0].initializer.getText(ast)
  const restored = JSON.parse(dataLiteral)
  assert.deepEqual(restored.original, draft.original)
  assert.deepEqual(restored.reviewNotes, [])
})

test('requires a valid ID before generating a draft or naming the exported TSX', async t => {
  const provider = t.mock.method(globalThis, 'fetch', () =>
    assert.fail('Unexpected provider request'),
  )
  const POST = route(true)
  assert.equal(parseStudioId('17000'), 17000)
  for (const id of [
    null,
    '',
    '0',
    '-1',
    '017000',
    '1e4',
    '17000.5',
    '17000\n',
    '9007199254740992',
  ]) {
    assert.equal(parseStudioId(id), null)
    const response = await POST(formRequest({ id }))
    assert.equal(response.status, 400)
    assert.match((await response.json()).error, /Aufgaben-ID/)
  }
  assert.equal(provider.mock.callCount(), 0)
  assert.throws(
    () => exportStudioTsx(17.5, training.draft, training.brief, 'Training'),
    /Aufgaben-ID/,
  )
})

test('unconfigured or unauthorized Studio cannot call the model', async t => {
  const request = t.mock.method(globalThis, 'fetch', () =>
    assert.fail('Unexpected provider request'),
  )
  assert.equal((await route(false)(formRequest())).status, 503)
  assert.equal((await route(true)(formRequest({ code: 'wrong' }))).status, 401)
  assert.equal(
    (
      await route(true)(
        formRequest({ brief: { ...training.brief, topic: 'Not in catalog' } }),
      )
    ).status,
    400,
  )
  const fakePdf = new File(['Not a PDF'], 'fake.pdf', {
    type: 'application/pdf',
  })
  assert.equal((await route(true)(formRequest({ file: fakePdf }))).status, 400)
  assert.equal(request.mock.callCount(), 0)
})

test('requires a valid Studio access code even with the shared Gisela key', () => {
  const env = { OPENAI_API_KEY: 'shared-test-key' }
  assert.equal(server.studioSettings(env), null)
  assert.equal(
    server.studioSettings({ ...env, GISELA_STUDIO_ACCESS_CODE: 'short' }),
    null,
  )

  const configured = { ...env, GISELA_STUDIO_ACCESS_CODE: accessCode }
  assert.equal(
    server.studioSettings({ ...configured, OPENAI_API_ENABLED: 'false' }),
    null,
  )
  assert.equal(
    server.studioSettings({
      ...configured,
      GISELA_STUDIO_OPENAI_KEY: 'override-test-key',
    })?.key,
    'override-test-key',
  )
})

test('creates a Luna draft using the existing Gisela API key', async t => {
  const env = {
    OPENAI_API_KEY: 'shared-test-key',
    GISELA_STUDIO_OPENAI_KEY: ' ',
    GISELA_STUDIO_ACCESS_CODE: accessCode,
  }
  const { POST } = loadStudioRoute(() => server.studioSettings(env))
  const provider = t.mock.method(globalThis, 'fetch', async (_url, options) => {
    assert.equal(options.headers.authorization, 'Bearer shared-test-key')
    assert.equal(JSON.parse(options.body).model, 'gpt-6-luna')
    return Response.json({
      status: 'completed',
      output: [
        {
          content: [
            { type: 'output_text', text: JSON.stringify(trainingPlan.draft) },
          ],
        },
      ],
    })
  })

  assert.equal((await POST(formRequest({ code: 'wrong' }))).status, 401)
  assert.equal(provider.mock.callCount(), 0)
  const response = await POST(formRequest())
  assert.equal(response.status, 200)
  assert.deepEqual(await response.json(), { draft: trainingPlan.draft })
  assert.equal(provider.mock.callCount(), 1)
})

test('explains provider access and quota failures without exposing provider messages', async t => {
  let upstreamStatus = 403
  t.mock.method(console, 'warn', () => {})
  t.mock.method(globalThis, 'fetch', async () =>
    Response.json(
      { error: 'internal provider details' },
      { status: upstreamStatus },
    ),
  )
  const POST = route(true)
  const denied = await POST(formRequest())
  assert.equal(denied.status, 502)
  assert.match((await denied.json()).error, /Freigabe für das Studiomodell/)

  upstreamStatus = 429
  const limited = await POST(formRequest())
  assert.equal(limited.status, 429)
  assert.match((await limited.json()).error, /API-Kontingent/)
})

test('responds to model timeouts before the Vercel execution limit', async t => {
  const { maxDuration, POST } = configuredRoute(true)
  assert.equal(maxDuration, 300)
  const controller = new AbortController()
  const timeout = t.mock.method(AbortSignal, 'timeout', () => controller.signal)
  t.mock.method(globalThis, 'fetch', async (_url, options) => {
    assert.equal(options.signal, controller.signal)
    controller.abort()
    throw new DOMException('Aborted', 'AbortError')
  })

  const response = await POST(formRequest())
  const [budget] = timeout.mock.calls[0].arguments
  assert.ok(budget > 240_000 && budget <= 295_000)
  assert.equal(response.status, 504)
  assert.match(
    (await response.json()).error,
    /bisherige Entwurf bleibt erhalten/,
  )
})

test('passes attachments and revision to the provider and returns a validated draft', async t => {
  const cases = [
    {
      file: new File(['%PDF-1.6'], 'source.pdf', { type: 'application/pdf' }),
      input: 'input_file',
    },
    {
      file: new File([Buffer.from('89504e470d0a1a0a', 'hex')], 'source.png', {
        type: 'image/png',
      }),
      input: 'input_image',
    },
  ]
  const request = t.mock.method(globalThis, 'fetch', async () =>
    Response.json({
      status: 'completed',
      output: [
        {
          content: [
            { type: 'output_text', text: JSON.stringify(examPlan.draft) },
          ],
        },
      ],
    }),
  )
  for (const { file } of cases) {
    const response = await route(true)(
      formRequest({
        brief: examPlan.brief,
        file,
        previous: examPlan.draft,
        revision: 'Vereinfache Teilaufgabe b).',
      }),
    )
    assert.equal(response.status, 200)
    assert.deepEqual(
      (await response.json()).draft.original,
      examPlan.draft.original,
    )
  }
  for (const [index, call] of request.mock.calls.entries()) {
    const [url, options] = call.arguments
    const payload = JSON.parse(options.body)
    assert.equal(url, 'https://api.openai.com/v1/responses')
    assert.equal(payload.store, false)
    assert.equal(payload.text.format.strict, true)
    const input = payload.input[1].content
    assert.equal(input[1].type, cases[index].input)
    assert.equal(JSON.parse(input[0].text).id, undefined)
    assert.equal(
      JSON.parse(input[0].text).revision,
      'Vereinfache Teilaufgabe b).',
    )
    assert.deepEqual(
      JSON.parse(input[0].text).previous.original,
      examPlan.draft.original,
    )
    assert.equal(JSON.stringify(payload).includes(accessCode), false)
  }
})

test('Luna caches the same master instructions on creation and revision, without caching files or task data', async t => {
  const request = t.mock.method(globalThis, 'fetch', async () =>
    Response.json({
      status: 'completed',
      output: [
        {
          content: [
            { type: 'output_text', text: JSON.stringify(trainingPlan.draft) },
          ],
        },
      ],
    }),
  )
  const brief = { ...training.brief, parts: ['', ''] }
  const file = new File(['%PDF-1.6'], 'source.pdf', { type: 'application/pdf' })
  const post = route(true)
  assert.equal((await post(formRequest({ brief, file }))).status, 200)
  assert.equal(
    (
      await post(
        formRequest({
          brief,
          previous: trainingPlan.draft,
          revision: 'Verändere die Situationen.',
        }),
      )
    ).status,
    200,
  )
  assert.equal((await post(formRequest({ brief }))).status, 400)

  const [first, second] = request.mock.calls.map(call =>
    JSON.parse(call.arguments[1].body),
  )
  assert.equal(first.model, 'gpt-6-luna')
  assert.deepEqual(first.prompt_cache_options, { mode: 'explicit', ttl: '30m' })
  assert.deepEqual(second.prompt_cache_options, first.prompt_cache_options)
  assert.equal(first.instructions, undefined)
  assert.deepEqual(first.input[0], second.input[0])
  assert.equal(first.input[0].role, 'developer')
  assert.deepEqual(first.input[0].content[0].prompt_cache_breakpoint, {
    mode: 'explicit',
  })
  assert.match(first.input[0].content[0].text, /Kompetenz und Aufbau/)
  assert.match(first.input[0].content[0].text, /Erfinde keine Angaben/)
  assert.equal(first.input[1].content[1].type, 'input_file')
  assert.equal(JSON.parse(first.input[1].content[0].text).previous, undefined)
  assert.equal(second.input.length, 2)
  assert.equal(second.input[1].content.length, 1)
  assert.deepEqual(
    JSON.parse(second.input[1].content[0].text).previous,
    trainingPlan.draft,
  )

  const legacy = route(true, 'gpt-4o')
  assert.equal((await legacy(formRequest())).status, 200)
  const plainRequest = JSON.parse(request.mock.calls[2].arguments[1].body)
  assert.equal(plainRequest.prompt_cache_options, undefined)
  assert.equal(
    plainRequest.input[0].content[0].prompt_cache_breakpoint,
    undefined,
  )
})
