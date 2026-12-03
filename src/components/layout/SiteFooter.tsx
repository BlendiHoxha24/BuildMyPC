import { useLocale } from '@/hooks/useLocale'

export function SiteFooter() {
  const { messages } = useLocale()
  return (
    <footer className="border-t border-edge">
      <p className="mx-auto max-w-6xl px-5 py-8 text-sm text-ink-soft sm:px-8">
        {messages.footer.noSales}
      </p>
    </footer>
  )
}
