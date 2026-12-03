// Entry point of the Supabase Edge Function "assistant".
// Bundled into supabase/functions/assistant/index.js by `npm run build:functions`.
import { createClient } from '@supabase/supabase-js'
import { z } from 'zod'
import { createHandler } from '@/assistant/handler'
import { createSupabaseBackend } from '@/services/api/supabaseBackend'

declare const Deno: {
  env: { get: (name: string) => string | undefined }
  serve: (handler: (request: Request) => Promise<Response>) => void
}

/** Acts as the person asking, so Row Level Security applies here too. */
function connect(headers: Headers) {
  const url = Deno.env.get('SUPABASE_URL') ?? ''
  // The publishable key the browser sent. It is public and grants nothing.
  const key = headers.get('apikey') ?? ''
  const authorization = headers.get('authorization') ?? ''
  return createClient(url, key, {
    global: { headers: { authorization } },
    auth: { persistSession: false, autoRefreshToken: false },
  })
}

Deno.serve(
  createHandler({
    apiKey: Deno.env.get('ANTHROPIC_API_KEY'),
    model: Deno.env.get('ASSISTANT_MODEL'),
    takeQuota: async (headers) => {
      const result = await connect(headers).rpc('take_assistant_quota')
      // Visitors may not call this function at all.
      if ([401, 403].includes(result.status)) return 'signedOut'
      if (result.error) throw result.error
      return z.boolean().parse(result.data)
    },
    loadCatalogue: (headers) =>
      createSupabaseBackend(connect(headers)).catalogue(),
  }),
)
