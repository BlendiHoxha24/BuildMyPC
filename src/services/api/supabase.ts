import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import { env } from '@/config/env'

/** Null while no database is configured; the app then runs in demo mode. */
export const supabase: SupabaseClient | null =
  env.VITE_SUPABASE_URL && env.VITE_SUPABASE_PUBLISHABLE_KEY
    ? createClient(env.VITE_SUPABASE_URL, env.VITE_SUPABASE_PUBLISHABLE_KEY)
    : null
