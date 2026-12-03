import { AuthError } from '@supabase/supabase-js'
import { z } from 'zod'
import { supabase } from '@/services/api/supabase'

export const profileSchema = z.object({
  displayName: z.string(),
  role: z.enum(['user', 'admin']),
})

export const MIN_PASSWORD = 8
export const MAX_DISPLAY_NAME = 80

/** Reasons the account forms can explain. */
export type AccountError =
  | 'credentials'
  | 'unconfirmed'
  | 'exists'
  | 'weakPassword'
  | 'samePassword'
  | 'tooMany'
  | 'other'

const ERRORS: Record<string, AccountError> = {
  invalid_credentials: 'credentials',
  email_not_confirmed: 'unconfirmed',
  user_already_exists: 'exists',
  email_exists: 'exists',
  weak_password: 'weakPassword',
  same_password: 'samePassword',
  over_request_rate_limit: 'tooMany',
  over_email_send_rate_limit: 'tooMany',
}

export function toAccountError(error: unknown): AccountError {
  const code = error instanceof AuthError ? error.code : undefined
  return ERRORS[code ?? ''] ?? 'other'
}

function client() {
  if (!supabase) throw new Error('No database is configured')
  return supabase
}

function check({ error }: { error: Error | null }) {
  if (error) throw error
}

const urlTo = (path: string) => new URL(path, window.location.origin).href

export async function signIn(email: string, password: string) {
  check(await client().auth.signInWithPassword({ email, password }))
}

/** Returns false if the address must be confirmed by email first. */
export async function register(email: string, password: string) {
  const result = await client().auth.signUp({
    email,
    password,
    options: { emailRedirectTo: urlTo('/builds') },
  })
  check(result)
  return result.data.session !== null
}

export async function signOut() {
  check(await client().auth.signOut())
}

export async function requestPasswordReset(email: string) {
  const redirectTo = urlTo('/password')
  check(await client().auth.resetPasswordForEmail(email, { redirectTo }))
}

export async function changePassword(password: string) {
  check(await client().auth.updateUser({ password }))
}

export async function getProfile() {
  const result = await client().rpc('get_profile')
  check(result)
  return profileSchema.parse(result.data)
}

export async function updateProfile(name: string) {
  check(await client().rpc('update_profile', { name }))
}

export async function deleteAccount() {
  check(await client().rpc('delete_account'))
  // The account is gone, so only this browser's session is left to clear.
  await client().auth.signOut({ scope: 'local' })
}
