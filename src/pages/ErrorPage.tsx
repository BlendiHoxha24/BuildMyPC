import { primaryButton } from '@/components/ui/buttonStyles'
import { Page } from '@/components/ui/Page'
import { useLocale } from '@/hooks/useLocale'

export function ErrorPage() {
  const { error } = useLocale().messages
  return (
    <Page title={error.title} intro={error.body}>
      <button
        type="button"
        className={`mt-8 ${primaryButton}`}
        onClick={() => window.location.reload()}
      >
        {error.reload}
      </button>
    </Page>
  )
}
