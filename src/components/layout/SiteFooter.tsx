import { Link } from 'react-router'
import { LanguageSwitch } from '@/components/layout/LanguageSwitch'
import { useLocale } from '@/hooks/useLocale'

export function SiteFooter() {
  const { messages } = useLocale()
  return (
    // The space below keeps the links clear of the Netlify badge.
    <footer className="border-t border-edge print:hidden">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-8 gap-y-2 px-5 pt-6 pb-20 text-sm sm:px-8">
        <p className="text-ink-soft">{messages.footer.noSales}</p>
        <div className="flex flex-wrap items-center gap-x-8">
          <Link
            to="/#how-it-works"
            className="flex min-h-11 items-center font-medium hover:underline"
          >
            {messages.nav.howItWorks}
          </Link>
          {(['privacy', 'terms'] as const).map((page) => (
            <Link
              key={page}
              to={`/${page}`}
              className="flex min-h-11 items-center font-medium hover:underline"
            >
              {messages.legal[page].title}
            </Link>
          ))}
          <LanguageSwitch />
        </div>
      </div>
    </footer>
  )
}
