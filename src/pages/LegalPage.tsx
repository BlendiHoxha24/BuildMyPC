import { textLink } from '@/components/ui/buttonStyles'
import { Page } from '@/components/ui/Page'
import { useLocale } from '@/hooks/useLocale'
import { CONTACT_URL } from '@/i18n/enLegal'

export function LegalPage({ document }: { document: 'privacy' | 'terms' }) {
  const { catalogue, legal } = useLocale().messages
  const { title, intro, sections } = legal[document]
  return (
    <Page title={title} intro={intro}>
      {sections.map(({ heading, body }) => (
        <section key={heading} className="mt-10 max-w-prose">
          <h2 className="text-xl font-bold tracking-tight">{heading}</h2>
          <p className="mt-2">{body}</p>
        </section>
      ))}
      <p className="mt-12 text-ink-soft">{legal.updated}</p>
      <a
        href={CONTACT_URL}
        target="_blank"
        rel="noopener noreferrer"
        className={textLink}
      >
        {legal.contact}
        <span className="sr-only"> {catalogue.newTab}</span>
      </a>
    </Page>
  )
}

export const PrivacyPage = () => <LegalPage document="privacy" />
export const TermsPage = () => <LegalPage document="terms" />
