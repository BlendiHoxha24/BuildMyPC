import { MessagePage } from '@/components/ui/MessagePage'
import { useLocale } from '@/hooks/useLocale'

export function NotFoundPage() {
  const { messages } = useLocale()
  return <MessagePage {...messages.notFound} />
}
