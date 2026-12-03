import { z } from 'zod'
import {
  CPU_PLATFORMS,
  GPU_BRANDS,
  PRIORITIES,
  USAGES,
} from '@/types/requirements'

/** Questionnaire answers once validated, as stored with a build. */
export const buildRequirementsSchema = z.object({
  budget: z.number().positive(),
  usage: z.enum(USAGES),
  cpuPlatform: z.enum(CPU_PLATFORMS),
  gpuBrand: z.enum(GPU_BRANDS),
  priority: z.enum(PRIORITIES),
  software: z.string(),
  notes: z.string(),
})

export const buildItemSchema = z.object({
  productId: z.string(),
  /** Lowest price in EUR when the part was chosen. */
  price: z.number().optional(),
})

export const chatMessageSchema = z.object({
  role: z.enum(['user', 'assistant']),
  text: z.string(),
})

export const savedBuildSchema = z.object({
  id: z.string(),
  name: z.string(),
  requirements: buildRequirementsSchema,
  items: z.array(buildItemSchema),
  messages: z.array(chatMessageSchema),
  shareToken: z.string().nullable(),
  updatedAt: z.string(),
})

/** What a shared link reveals: no owner, free text or conversation. */
export const sharedBuildSchema = z.object({
  name: z.string(),
  budget: z.number(),
  items: z.array(buildItemSchema),
  updatedAt: z.string(),
})

export type BuildRequirements = z.infer<typeof buildRequirementsSchema>
export type BuildItem = z.infer<typeof buildItemSchema>
export type ChatMessage = z.infer<typeof chatMessageSchema>
export type SavedBuild = z.infer<typeof savedBuildSchema>
export type SharedBuild = z.infer<typeof sharedBuildSchema>
export type BuildDraft = Pick<
  SavedBuild,
  'name' | 'requirements' | 'items' | 'messages'
> & { id?: string }

export const MAX_BUILD_NAME = 80
