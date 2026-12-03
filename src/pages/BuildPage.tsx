import { MessagePage } from '@/components/ui/MessagePage'
import { useLocale } from '@/hooks/useLocale'

export function BuildPage() {
  const { messages } = useLocale()
  return <MessagePage {...messages.build} />
}
