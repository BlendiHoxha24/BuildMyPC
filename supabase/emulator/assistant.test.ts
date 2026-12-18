// @vitest-environment node
import { createClient } from '@supabase/supabase-js'
import { afterEach, beforeAll, describe, expect, test, vi } from 'vitest'
import { createHandler } from '@/assistant/handler'
import { isGrounded } from '@/assistant/grounding'
import type { AssistantReply, AssistantRequest } from '@/assistant/protocol'
import { demoCatalogue } from '@/catalogue/demoData'
import { createSupabaseBackend } from '@/services/api/supabaseBackend'
import { createEmulator } from './emulator.ts'
import { fakeGemini, lastResult, say, use, type Script } from './fakeGemini.ts'

let emulator: Awaited<ReturnType<typeof createEmulator>>

const connect = (authorization = '') =>
  createClient('http://emulator.test', 'key', {
    global: { fetch: emulator.fetch, headers: { authorization } },
    auth: { persistSession: false, autoRefreshToken: false },
  })

async function signUp(email: string) {
  const { data } = await connect().auth.signUp({
    email,
    password: 'secret-123',
  })
  return `Bearer ${data.session!.access_token}`
}

const question: AssistantRequest = {
  requirements: {
    budget: 1200,
    usage: 'gaming',
    cpuPlatform: 'any',
    gpuBrand: 'any',
    priority: 'balanced',
    software: '',
    notes: '',
  },
  items: ['demo-cpu'],
  category: 'motherboard',
  rejected: [],
  messages: [{ role: 'user', text: 'Which motherboard?' }],
  locale: 'en',
  hasAgreed: true,
}

async function ask(
  script: Script,
  authorization: string,
  options: {
    body?: unknown
    stopReason?: string
    apiKey?: string
    status?: number
    now?: () => number
  } = {},
) {
  const gemini = fakeGemini(script, options.stopReason, options.status)
  const handler = createHandler({
    apiKey: 'apiKey' in options ? options.apiKey : 'test-key',
    fetch: gemini.fetch,
    now: options.now,
    takeQuota: async (headers) => {
      const client = connect(headers.get('authorization') ?? '')
      const result = await client.rpc('take_assistant_quota')
      return result.status === 403 ? 'signedOut' : (result.data as boolean)
    },
    loadCatalogue: (headers) =>
      createSupabaseBackend(
        connect(headers.get('authorization') ?? ''),
      ).catalogue(),
  })
  const response = await handler(
    new Request('http://emulator.test/functions/v1/assistant', {
      method: 'POST',
      headers: authorization ? { authorization } : {},
      body: JSON.stringify(options.body ?? question),
    }),
  )
  const reply = (await response.json()) as AssistantReply
  return { status: response.status, reply, requests: gemini.requests }
}

let ana: string

beforeAll(async () => {
  emulator = await createEmulator()
  ana = await signUp('ana@example.com')
  const admin = createSupabaseBackend(connect(await signUp('a@example.com')))
  await emulator.makeAdmin('a@example.com')
  for (const store of demoCatalogue.stores) await admin.saveStore(store)
  await admin.saveProducts(demoCatalogue.products)
  await admin.saveOffers(demoCatalogue.offers)
})

afterEach(() => vi.restoreAllMocks())

describe('suggestions', () => {
  test('a part is proposed after looking it up', async () => {
    const { reply, requests } = await ask((_, turn) => {
      if (turn === 0)
        return use('suggest_candidates', { category: 'motherboard' })
      if (turn === 1)
        return use('propose_component', { productId: 'demo-board' })
      return say('This board suits your processor.')
    }, ana)
    expect(reply).toEqual({
      text: 'This board suits your processor.',
      productId: 'demo-board',
    })
    expect(requests).toHaveLength(3)
    expect(lastResult(requests[1]!)).toContain('demo-board')
    expect(lastResult(requests[1]!)).not.toContain('demo-board-intel')
  })

  test('the model cannot propose an incompatible or invented part', async () => {
    for (const productId of ['demo-board-intel', 'made-up']) {
      const { reply, requests } = await ask(
        (_, turn) =>
          turn === 0
            ? use('propose_component', { productId })
            : say('I could not find a suitable board.'),
        ana,
      )
      expect(reply).toMatchObject({ productId: null })
      expect(lastResult(requests[1]!)).toContain('error')
    }
  })

  test('an answer with an invented price is not shown', async () => {
    const answer = (text: string) => () => say(text)
    const invented = await ask(answer('It costs €77.'), ana)
    expect(invented.reply).toEqual({ error: 'failed' })
    const given = await ask(answer('Your budget is €1,200.'), ana)
    expect(given.reply).toMatchObject({ text: 'Your budget is €1,200.' })
  })

  test('tools cover details, offers, compatibility and the budget', async () => {
    const productId = 'demo-board-intel'
    const { requests } = await ask((_, turn) => {
      const calls = [
        use('get_current_build', {}),
        use('search_products', { query: 'lga1700', category: 'motherboard' }),
        use('get_product_details', { productId }),
        use('compare_product_offers', { productId }),
        use('check_compatibility', { productId }),
      ]
      return calls[turn] ?? say('Done.')
    }, ana)
    const results = requests.slice(1).map(lastResult)
    expect(results[0]).toContain('remainingEur":1010')
    expect(results[1]).toContain(productId)
    expect(results[2]).toContain('LGA1700')
    expect(results[3]).toContain('Demo store A')
    expect(results[4]).toContain('incompatible')
  })
})

describe('limits', () => {
  const ok: Script = () => say('Hello.')

  test('visitors, missing keys and bad requests are turned away', async () => {
    expect(await ask(ok, '')).toMatchObject({ status: 401, requests: [] })
    const visitor = await ask(ok, 'Bearer ')
    expect(visitor).toMatchObject({ status: 401, requests: [] })
    const noKey = await ask(ok, ana, { apiKey: undefined })
    expect(noKey.reply).toEqual({ error: 'notConfigured' })
    const body = { ...question, messages: [] }
    expect(await ask(ok, ana, { body })).toMatchObject({
      status: 400,
      requests: [],
    })
  })

  test('refused and unfinished answers are reported as such', async () => {
    const refused = await ask(ok, ana, { stopReason: 'SAFETY' })
    expect(refused.reply).toEqual({ error: 'refused' })
    const cut = await ask(ok, ana, { stopReason: 'MAX_TOKENS' })
    expect(cut.reply).toEqual({ error: 'failed' })
  })

  test('provider errors stay on the server', async () => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => undefined)
    const { status, reply } = await ask(() => {
      throw new Error('secret detail')
    }, ana)
    expect(status).toBe(502)
    expect(reply).toEqual({ error: 'failed' })
    expect(log).toHaveBeenCalled()
  })

  test('an overloaded model is reported as busy', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined)
    const { status, reply } = await ask(ok, ana, { status: 503 })
    expect(status).toBe(429)
    expect(reply).toEqual({ error: 'limit' })
  })

  test('a slow answer stops at the deadline', async () => {
    let clock = 0
    // Each round of tool calls takes 20 seconds.
    const { status, reply, requests } = await ask(
      (_, turn) => {
        clock += 20_000
        return use('get_current_build', { turn })
      },
      ana,
      { now: () => clock },
    )
    expect(reply).toEqual({ error: 'limit' })
    expect(status).toBe(429)
    expect(requests).toHaveLength(3)
  })

  test('the model is asked to think briefly', async () => {
    const { requests } = await ask(ok, ana)
    expect(JSON.stringify(requests[0])).toContain('"thinkingLevel":"LOW"')
  })

  test('each person has an hourly allowance', async () => {
    const ben = await signUp('ben@example.com')
    const statuses = []
    for (let i = 0; i < 41; i += 1) statuses.push((await ask(ok, ben)).status)
    expect(statuses.slice(0, 40).every((status) => status === 200)).toBe(true)
    expect(statuses[40]).toBe(429)
  })
})

test('numbers are compared whatever their format', () => {
  expect(isGrounded('1.299,00 €', ['price 1299'])).toBe(true)
  expect(isGrounded('the Ryzen 7 7800X3D', ['Ryzen 7 7800X3D'])).toBe(true)
  expect(isGrounded('2 options', [])).toBe(true)
  expect(isGrounded('850 W', ['750 W'])).toBe(false)
})
