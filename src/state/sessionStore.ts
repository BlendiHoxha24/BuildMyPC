import { create } from 'zustand'
import { queryClient } from '@/services/api/queryClient'
import { supabase } from '@/services/api/supabase'
import { useBuilderStore } from '@/state/builderStore'

export interface SessionUser {
  id: string
  email: string
}

interface SessionState {
  /** Undefined while the stored session is being read. */
  user: SessionUser | null | undefined
}

export const useSessionStore = create<SessionState>()(() => ({
  user: supabase ? undefined : null,
}))

supabase?.auth.onAuthStateChange((event, session) => {
  const previous = useSessionStore.getState().user
  const user = session && {
    id: session.user.id,
    email: session.user.email ?? '',
  }
  if (previous?.id === user?.id && previous !== undefined) return
  useSessionStore.setState({ user })
  // What one person loaded or drafted must not stay for the next.
  // Wait until the page has noticed the change, or it asks for the old data again.
  if (previous !== undefined) {
    setTimeout(() => void queryClient.resetQueries())
  }
  if (event === 'SIGNED_OUT') useBuilderStore.getState().reset()
})
