import { Suspense } from 'react'
import { NavLink, Outlet } from 'react-router'
import { RequireAccess } from '@/components/account/RequireAccess'
import { Loading } from '@/components/ui/Loading'
import { Tag } from '@/components/ui/Tag'
import { useLocale } from '@/hooks/useLocale'
import { isDemoMode } from '@/services/api'

export function AdminLayout() {
  const { admin } = useLocale().messages
  const links = [
    ['/admin', admin.overview],
    ['/admin/products', admin.products],
    ['/admin/stores', admin.stores],
    ['/admin/import', admin.import],
    ['/admin/activity', admin.activity],
  ] as const
  return (
    <RequireAccess role="admin">
      <div className="border-b border-edge bg-aluminium">
        <nav
          aria-label={admin.nav}
          className="mx-auto flex max-w-6xl flex-wrap gap-x-6 px-5 sm:px-8"
        >
          {links.map(([to, label]) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/admin'}
              className="flex min-h-12 items-center border-b-3 border-transparent font-medium hover:underline aria-[current=page]:border-board"
            >
              {label}
            </NavLink>
          ))}
        </nav>
      </div>
      {isDemoMode && (
        <p className="mx-auto max-w-6xl px-5 pt-6 sm:px-8">
          <Tag>{admin.localNote}</Tag>
        </p>
      )}
      <Suspense fallback={<Loading />}>
        <Outlet />
      </Suspense>
    </RequireAccess>
  )
}
