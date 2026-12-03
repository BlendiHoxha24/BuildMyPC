import { z } from 'zod'

export const USAGES = [
  'gaming',
  'programming',
  'video-editing',
  'office',
  'general',
] as const
export const CPU_PLATFORMS = ['any', 'AMD', 'Intel'] as const
export const GPU_BRANDS = ['any', 'NVIDIA', 'AMD'] as const
export const PRIORITIES = ['performance', 'balanced', 'aesthetics'] as const

export const BUDGET_LIMITS = { min: 100, max: 50_000 }
export const MAX_TEXT_LENGTH = 500

const text = z.string().trim().max(MAX_TEXT_LENGTH)

/** Answers to the questionnaire, as submitted by the form. */
export const requirementsSchema = z.object({
  // Digits only, so "1e3", "0x10" and "1,200" are not silently reinterpreted.
  budget: z
    .string()
    .trim()
    .regex(/^\d+$/)
    .transform(Number)
    .pipe(z.number().min(BUDGET_LIMITS.min).max(BUDGET_LIMITS.max)),
  usage: z.enum(USAGES),
  cpuPlatform: z.enum(CPU_PLATFORMS),
  gpuBrand: z.enum(GPU_BRANDS),
  priority: z.enum(PRIORITIES),
  software: text,
  notes: text,
})

export type Requirements = z.infer<typeof requirementsSchema>
export type Usage = Requirements['usage']
export type Priority = Requirements['priority']
export type Preferences = Omit<Requirements, 'budget' | 'usage'>
