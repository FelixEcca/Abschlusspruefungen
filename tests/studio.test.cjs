const assert = require('node:assert/strict')
const { readFileSync } = require('node:fs')
const { resolve } = require('node:path')
const { test } = require('node:test')
const ts = require('typescript')

function load(name, dependencies = {}) {
  const fileName = resolve(__dirname, '../src', name)
  const { outputText } = ts.transpileModule(readFileSync(fileName, 'utf8'), {
    fileName,
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
    },
  })
  const module = { exports: {} }
  new Function('module', 'exports', 'require', outputText)(
    module,
    module.exports,
    id => (Object.hasOwn(dependencies, id) ? dependencies[id] : require(id)),
  )
  return module.exports
}

const draftModule = load('studio/draft.ts')
const { isStudioBrief, isStudioDraft, exportStudioTsx } = draftModule
const { studioDemo } = load('studio/demo.ts')
const server = load('studio/server.ts')
const training = studioDemo('training', 'Kinematik')
const exam = studioDemo('exam', '')
const accessCode = 'fake-studio-code-for-tests'

function loadStudioRoute(studioSettings) {
  return load('app/api/aufgabenstudio/route.ts', {
    '@/studio/draft': draftModule,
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
  code = accessCode,
  file,
  previous,
  revision,
} = {}) {
  const body = new FormData()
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
  const source = exportStudioTsx(draft, exam.brief, 'Prüfung 2023')
  const ast = ts.createSourceFile(
    'exercise.tsx',
    source,
    ts.ScriptTarget.Latest,
    true,
  )
  assert.equal(ast.parseDiagnostics.length, 0)
  assert.equal(ast.statements.length, 4)
  assert.equal(
    ast.statements[3].declarationList.declarations[0].name.getText(ast),
    'exercise',
  )
  const dataLiteral =
    ast.statements[2].declarationList.declarations[0].initializer.getText(ast)
  const restored = JSON.parse(dataLiteral)
  assert.deepEqual(restored.original, draft.original)
  assert.deepEqual(restored.reviewNotes, [])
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
            { type: 'output_text', text: JSON.stringify(training.draft) },
          ],
        },
      ],
    })
  })

  assert.equal((await POST(formRequest({ code: 'wrong' }))).status, 401)
  assert.equal(provider.mock.callCount(), 0)
  const response = await POST(formRequest())
  assert.equal(response.status, 200)
  assert.deepEqual(await response.json(), { draft: training.draft })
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
          content: [{ type: 'output_text', text: JSON.stringify(exam.draft) }],
        },
      ],
    }),
  )
  for (const { file } of cases) {
    const response = await route(true)(
      formRequest({
        brief: exam.brief,
        file,
        previous: exam.draft,
        revision: 'Vereinfache Teilaufgabe b).',
      }),
    )
    assert.equal(response.status, 200)
    assert.deepEqual(
      (await response.json()).draft.original,
      exam.draft.original,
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
    assert.equal(
      JSON.parse(input[0].text).revision,
      'Vereinfache Teilaufgabe b).',
    )
    assert.deepEqual(
      JSON.parse(input[0].text).previous.original,
      exam.draft.original,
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
            { type: 'output_text', text: JSON.stringify(training.draft) },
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
          previous: training.draft,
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
    training.draft,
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
