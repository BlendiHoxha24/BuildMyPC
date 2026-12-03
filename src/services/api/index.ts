import { createLocalBackend } from '@/services/api/localBackend'
import { supabase } from '@/services/api/supabase'
import { createSupabaseBackend } from '@/services/api/supabaseBackend'

export const backend = supabase
  ? createSupabaseBackend(supabase)
  : createLocalBackend(localStorage)

/** True while data lives in this browser instead of a database. */
export const isDemoMode = !supabase
