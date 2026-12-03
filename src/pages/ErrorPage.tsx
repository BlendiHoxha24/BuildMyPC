import { MessagePage } from '@/components/ui/MessagePage'
import { useLocale } from '@/hooks/useLocale'

export function ErrorPage() {
  const { messages } = useLocale()
  return <MessagePage {...messages.error} />
}
