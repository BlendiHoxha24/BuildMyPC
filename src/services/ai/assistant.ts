import { FunctionsHttpError } from '@supabase/supabase-js'
import {
  assistantReplySchema,
  type AssistantReply,
  type AssistantRequest,
} from '@/assistant/protocol'
import { supabase } from '@/services/api/supabase'

/** Asks the Edge Function, which holds the AI provider's key. */
export async function askAssistant(
  request: AssistantRequest,
): Promise<AssistantReply> {
  if (!supabase) return { error: 'notConfigured' }
  const result = await supabase.functions.invoke<unknown>('assistant', {
    body: request,
  })
  const error: unknown = result.error
  // Failures carry their reason in the body, except when nothing answered.
  const body: unknown =
    error instanceof FunctionsHttpError
      ? await (error.context as Response).json().catch(() => null)
      : result.data
  return assistantReplySchema.safeParse(body).data ?? { error: 'failed' }
}
