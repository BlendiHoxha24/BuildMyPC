import { z } from 'zod'

// An unfilled line in .env arrives as an empty string; treat it as unset.
const optional = <T extends z.ZodType>(schema: T) =>
  z.preprocess((value) => (value === '' ? undefined : value), schema.optional())

export const envSchema = z.object({
  VITE_SUPABASE_URL: optional(z.url()),
  VITE_SUPABASE_PUBLISHABLE_KEY: optional(z.string()),
})

export const env = envSchema.parse(import.meta.env)
