// Serves the production build twice for the browser tests, with the headers it
// gets when deployed: once in demo mode, and once connected to the Supabase
// emulator with a scripted stand-in for the Gemini API.
import { readFile } from 'node:fs/promises'
import { createServer } from 'node:http'
import { extname, join } from 'node:path'
import { createClient } from '@supabase/supabase-js'
import { build } from 'vite'
import { createHandler } from '@/assistant/handler'
import { demoCatalogue } from '@/catalogue/demoData'
import { createSupabaseBackend } from '@/services/api/supabaseBackend'
import { createEmulator } from '../supabase/emulator/emulator.ts'
import { fakeGemini, say, use } from '../supabase/emulator/fakeGemini.ts'
import { ACCOUNTS, ADMIN, API, DEMO } from './addresses.ts'

const MIME: Record<string, string> = {
  '.css': 'text/css',
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.svg': 'image/svg+xml',
  '.wasm': 'application/wasm',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
}

function listen(
  address: string,
  handle: (request: Request) => Promise<Response>,
) {
  createServer((incoming, outgoing) => {
    void (async () => {
      const chunks: Buffer[] = []
      for await (const chunk of incoming) chunks.push(chunk as Buffer)
      const { method } = incoming
      const response = await handle(
        new Request(new URL(incoming.url ?? '/', address), {
          method,
          headers: incoming.headers as Record<string, string>,
          body: chunks.length > 0 ? Buffer.concat(chunks) : undefined,
        }),
      )
      outgoing.writeHead(response.status, Object.fromEntries(response.headers))
      outgoing.end(Buffer.from(await response.arrayBuffer()))
    })().catch((error: unknown) => {
      console.error(error)
      outgoing.writeHead(500).end()
    })
  }).listen(Number(new URL(address).port))
}

async function serveApp(address: string, supabaseUrl: string) {
  // Set even when empty, so that a developer's own .env.local is not used.
  process.env.VITE_SUPABASE_URL = supabaseUrl
  process.env.VITE_SUPABASE_PUBLISHABLE_KEY = supabaseUrl && 'publishable-key'
  const outDir = join('node_modules/.cache/e2e', new URL(address).port)
  await build({ logLevel: 'error', build: { outDir, emptyOutDir: true } })

  const netlify = await readFile('netlify.toml', 'utf8')
  // The first block of headers applies to every page.
  const block = netlify.split('[headers.values]')[1]?.split('[[')[0] ?? ''
  const headers = Object.fromEntries(
    Array.from(block.matchAll(/(S+) = "(.*)"/g), ([, key = '', value = '']) => [
      key,
      value.replace('https://*.supabase.co', supabaseUrl),
    ]),
  )
  listen(address, async (request) => {
    const { pathname } = new URL(request.url)
    const file = extname(pathname) ? pathname : '/index.html'
    const body = await readFile(join(outDir, file)).catch(() => null)
    return new Response(body, {
      status: body ? 200 : 404,
      headers: { ...headers, 'Content-Type': MIME[extname(file)] ?? '' },
    })
  })
}

const emulator = await createEmulator()
const connect = (headers = new Headers()) =>
  createClient(API, 'publishable-key', {
    global: {
      fetch: emulator.fetch,
      headers: { authorization: headers.get('authorization') ?? '' },
    },
    auth: { persistSession: false, autoRefreshToken: false },
  })

// Fill the empty database through the same calls the admin pages use.
const { data, error } = await connect().auth.signUp(ADMIN)
if (error) throw error
await emulator.makeAdmin(ADMIN.email)
const admin = createSupabaseBackend(
  connect(
    new Headers({ authorization: `Bearer ${data.session?.access_token}` }),
  ),
)
for (const store of demoCatalogue.stores) await admin.saveStore(store)
await admin.saveProducts(demoCatalogue.products)
await admin.saveOffers(demoCatalogue.offers)

const assistant = createHandler({
  apiKey: 'test-key',
  fetch: fakeGemini((_, turn) =>
    turn === 0
      ? use('propose_component', { productId: 'demo-cpu' })
      : say('This processor suits your budget.'),
  ).fetch,
  takeQuota: async (headers) => {
    const result = await connect(headers).rpc('take_assistant_quota')
    return result.status === 403 ? 'signedOut' : (result.data as boolean)
  },
  loadCatalogue: (headers) =>
    createSupabaseBackend(connect(headers)).catalogue(),
})

listen(API, async (request) => {
  // The function answers with its own CORS headers, as it must when deployed.
  if (new URL(request.url).pathname === '/functions/v1/assistant') {
    return assistant(request)
  }
  const response =
    request.method === 'OPTIONS'
      ? new Response()
      : await emulator.handle(request)
  response.headers.set('Access-Control-Allow-Origin', '*')
  response.headers.set('Access-Control-Allow-Headers', '*, authorization')
  response.headers.set('Access-Control-Allow-Methods', '*')
  return response
})

await serveApp(DEMO, '')
await serveApp(ACCOUNTS, API)
