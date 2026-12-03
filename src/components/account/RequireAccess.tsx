import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router'
import { Loading } from '@/components/ui/Loading'
import { MessagePage } from '@/components/ui/MessagePage'
import { useLocale } from '@/hooks/useLocale'
import { useSession } from '@/hooks/useSession'

interface RequireAccessProps {
  role: 'user' | 'admin'
  children: ReactNode
}

/** Sends visitors to sign in. The database checks access again on every call. */
export function RequireAccess({ role, children }: RequireAccessProps) {
  const { account } = useLocale().messages
  const { canSave, isAdmin, isLoading } = useSession()
  const { pathname, search } = useLocation()
  if (isLoading) return <Loading />
  if (!canSave) {
    const next = encodeURIComponent(pathname + search)
    return <Navigate to={`/login?next=${next}`} replace />
  }
  if (role === 'admin' && !isAdmin) {
    return <MessagePage title={account.deniedTitle} body={account.deniedBody} />
  }
  return children
}
