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
  const module = { exports: {} }
  new Function('module', 'exports', 'require', outputText)(
    module,
    module.exports,
    id => (Object.hasOwn(dependencies, id) ? dependencies[id] : require(id)),
  )
  return module.exports
}

const draftModule = load('studio/draft.ts')
const { isStudioBrief, isStudioDraft, parseStudioId, exportStudioTsx } =
  draftModule
const { studioDemo } = load('studio/demo.ts')
const server = load('studio/server.ts')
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

test('changing lengths and kerfs produces real variation and correct derived results', () => {
  const { Rng } = rngModule
  const md = markdown => ({ markdown, diagram: null })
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
    intro: md(''),
    parts: [
      {
        points: 2,
        duration: null,
        question: md(
          'Länge {{stange}} mm, Teilstück {{teil}} mm und Sägeschnitt {{schnitt}} mm.',
        ),
        solution: md(
          'Es passen {{anzahl}} Teilstücke hinein. Übrig bleiben {{rest}} mm.',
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

test('the normal TSX export runs the same generator and renders the same material as the studio', async () => {
  const deps = {}
  for (const id of [
    'react-markdown',
    'rehype-katex',
    'remark-gfm',
    'remark-math',
  ])
    deps[id] = { __esModule: true, ...(await import(id)) }
  const material = load('studio/exercise.tsx', {
    ...deps,
    '@/helper/markdown-math': load('helper/markdown-math.ts'),
    './StudioDiagramView': load('studio/StudioDiagramView.tsx'),
  })
  const print = load('helper/pretty-print.tsx', { './math-builder': {} })
  const { previewStudioExercise } = load('studio/parametric-exercise.tsx', {
    '@/helper/pretty-print': print,
    './exercise': material,
    './parametric': parametric,
  })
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
  assert.doesNotMatch(file.source, /variants:|buildStudioExercise/)
  const { exercise17000: downloaded } = load(
    'studio/17000.tsx',
    {
      '@/studio/exercise': material,
      '@/studio/draft': draftModule,
      '@/helper/pretty-print': print,
    },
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
  const render = element =>
    renderToStaticMarkup(element).replace(/:R[0-9a-z]+:/g, ':svg:')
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

function formRequest({
  brief = training.brief,
  id = '17000',
  code = accessCode,
  file,
  previous,
  revision,
} = {}) {
  const body = new FormData()
  if (id !== null) body.set('id', id)
  body.set('brief', JSON.stringify(brief))
  if (file) body.append('attachments', file)
  if (previous) body.set('previous', JSON.stringify(previous))
  if (revision) body.set('revision', revision)
  return new Request('http://localhost/api/aufgabenstudio', {
    method: 'POST',
    headers: { 'x-gisela-studio-access': code },
    body,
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
  assert.equal(maxDuration, 60)
  const controller = new AbortController()
  const timeout = t.mock.method(AbortSignal, 'timeout', () => controller.signal)
  t.mock.method(globalThis, 'fetch', async (_url, options) => {
    assert.equal(options.signal, controller.signal)
    controller.abort()
    throw new DOMException('Aborted', 'AbortError')
  })

  const response = await POST(formRequest())
  const [budget] = timeout.mock.calls[0].arguments
  assert.ok(budget > 0 && budget <= 55_000)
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
