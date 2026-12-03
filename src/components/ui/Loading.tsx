import { useLocale } from '@/hooks/useLocale'

/** Stands in for a page while it loads. */
export function Loading() {
  const { messages } = useLocale()
  const block = 'rounded-md bg-aluminium motion-safe:animate-pulse'
  return (
    <div
      role="status"
      className="mx-auto max-w-6xl px-5 py-12 sm:px-8 sm:py-16"
    >
      <span className="sr-only">{messages.loading}</span>
      <div className={`h-10 w-64 max-w-full ${block}`} />
      {[0, 1, 2, 3].map((row) => (
        <div key={row} className={`mt-8 h-20 ${block}`} />
      ))}
    </div>
  )
}
