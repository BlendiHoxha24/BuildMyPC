import { ButtonLink } from '@/components/ui/ButtonLink'
import { Page } from '@/components/ui/Page'
import { useLocale } from '@/hooks/useLocale'

interface MessagePageProps {
  title: string
  body: string
  /** Where to go next. The homepage unless stated. */
  link?: { to: string; label: string }
}

/** A page with nothing but a short message and a way onward. */
export function MessagePage({ title, body, link }: MessagePageProps) {
  const { messages } = useLocale()
  const { to, label } = link ?? { to: '/', label: messages.backHome }
  return (
    <Page title={title} intro={body}>
      <p className="mt-8">
        <ButtonLink to={to}>{label}</ButtonLink>
      </p>
    </Page>
  )
}
