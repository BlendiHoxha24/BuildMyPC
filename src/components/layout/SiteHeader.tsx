import { useState } from 'react'
import { Link } from 'react-router'
import { ButtonLink } from '@/components/ui/ButtonLink'
import { useLocale } from '@/hooks/useLocale'
import { useSession } from '@/hooks/useSession'
import { isDemoMode } from '@/services/api'

export function SiteHeader() {
  const { account, nav } = useLocale().messages
  const { user, isAdmin } = useSession()
  const [isOpen, setIsOpen] = useState(false)
  const close = () => setIsOpen(false)
  const linkClass = 'flex min-h-11 items-center font-medium hover:underline'

  return (
    <header className="sticky top-0 z-10 border-b border-edge bg-white print:hidden">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between px-5 py-2.5 sm:px-8">
        <Link
          to="/"
          onClick={close}
          aria-label={nav.home}
          className="flex min-h-11 items-center gap-2.5 text-lg font-bold tracking-tight"
        >
          <img src="/favicon.svg" alt="" className="size-7" />
          BuildMyPC
        </Link>
        <button
          type="button"
          aria-expanded={isOpen}
          aria-controls="main-nav"
          onClick={() => setIsOpen(!isOpen)}
          className="min-h-11 rounded-md border border-edge px-4 font-medium lg:hidden"
        >
          {nav.menu}
        </button>
        <nav
          id="main-nav"
          aria-label={nav.label}
          className={`${isOpen ? 'flex' : 'hidden'} w-full flex-col gap-1 py-3 lg:flex lg:w-auto lg:flex-row lg:items-center lg:gap-6 lg:py-0`}
        >
          <Link to="/components" onClick={close} className={linkClass}>
            {nav.components}
          </Link>
          <Link to="/stores" onClick={close} className={linkClass}>
            {nav.stores}
          </Link>
          <Link to="/builds" onClick={close} className={linkClass}>
            {nav.builds}
          </Link>
          {isAdmin && (
            <Link to="/admin" onClick={close} className={linkClass}>
              {nav.admin}
            </Link>
          )}
          {!isDemoMode && (
            <Link
              to={user ? '/account' : '/login'}
              onClick={close}
              className={linkClass}
            >
              {user ? account.title : account.signIn}
            </Link>
          )}
          <ButtonLink to="/build" onClick={close}>
            {nav.startBuild}
          </ButtonLink>
        </nav>
      </div>
    </header>
  )
}
