import { ButtonLink } from '@/components/ui/ButtonLink'
import { useLocale } from '@/hooks/useLocale'

interface MessagePageProps {
  title: string
  body: string
}

/** A page with nothing but a short message and a way back. */
export function MessagePage({ title, body }: MessagePageProps) {
  const { messages } = useLocale()
  return (
    <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8 sm:py-28">
      <title>{`${title} | BuildMyPC`}</title>
      <h1 className="text-4xl font-bold tracking-tight">{title}</h1>
      <p className="mt-4 mb-8 max-w-prose text-lg text-ink-soft">{body}</p>
      <ButtonLink to="/">{messages.backHome}</ButtonLink>
    </div>
  )
}
