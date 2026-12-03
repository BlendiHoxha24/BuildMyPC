import { expect, test } from 'vitest'
import { envSchema } from '@/config/env'

test('an unfilled .env is valid and reads as unset', () => {
  const result = envSchema.parse({
    VITE_SUPABASE_URL: '',
    VITE_SUPABASE_PUBLISHABLE_KEY: '',
  })
  expect(result.VITE_SUPABASE_URL).toBeUndefined()
})

test('a malformed Supabase URL is rejected', () => {
  expect(envSchema.safeParse({ VITE_SUPABASE_URL: 'nope' }).success).toBe(false)
})
