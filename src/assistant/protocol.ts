import { z } from 'zod'
import { buildRequirementsSchema, chatMessageSchema } from '@/types/build'
import { COMPONENT_CATEGORIES } from '@/types/component'

export const MAX_QUESTION_LENGTH = 1000
/** Older messages are left out of the request. */
export const MAX_HISTORY = 12

const productId = z.string().max(120)

/** What the browser sends to the assistant. */
export const assistantRequestSchema = z.object({
  requirements: buildRequirementsSchema.extend({
    software: z.string().max(500),
    notes: z.string().max(500),
  }),
  /** Products already in the build. */
  items: z.array(productId).max(COMPONENT_CATEGORIES.length),
  category: z.enum(COMPONENT_CATEGORIES),
  /** Suggestions the person has turned down. */
  rejected: z.array(productId).max(50),
  messages: z
    .array(chatMessageSchema.extend({ text: z.string().min(1).max(4000) }))
    .min(1)
    .max(MAX_HISTORY)
    .refine((messages) => messages.at(-1)?.role === 'user'),
  locale: z.enum(['en', 'sq']),
  /** The person has agreed to the provider's conditions. */
  hasAgreed: z.literal(true),
})

export const ASSISTANT_ERRORS = [
  'signedOut',
  'limit',
  'notConfigured',
  'refused',
  'failed',
] as const

/** What the assistant answers. The proposal still has to be accepted. */
export const assistantReplySchema = z.union([
  z.object({ text: z.string(), productId: z.string().nullable() }),
  z.object({ error: z.enum(ASSISTANT_ERRORS) }),
])

export type AssistantRequest = z.infer<typeof assistantRequestSchema>
export type AssistantReply = z.infer<typeof assistantReplySchema>
export type AssistantError = (typeof ASSISTANT_ERRORS)[number]
