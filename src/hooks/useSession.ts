import { useQuery } from '@tanstack/react-query'
import { isDemoMode } from '@/services/api'
import { getProfile } from '@/services/api/account'
import { useSessionStore } from '@/state/sessionStore'

export const PROFILE_KEY = ['profile']

/** Who is using the app. This only shapes the UI; the database enforces access. */
export function useSession() {
  const user = useSessionStore((state) => state.user)
  const { data: profile, isPending } = useQuery({
    queryKey: PROFILE_KEY,
    queryFn: getProfile,
    enabled: !!user,
  })
  return {
    user,
    profile,
    /** Without a database, builds are kept in this browser and need no account. */
    canSave: isDemoMode || !!user,
    isAdmin: isDemoMode || profile?.role === 'admin',
    isLoading: user === undefined || (!!user && isPending),
  }
}
