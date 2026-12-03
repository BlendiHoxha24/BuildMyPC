import { MessagePage } from '@/components/ui/MessagePage'
import { useLocale } from '@/hooks/useLocale'

export function ComponentsPage() {
  const { messages } = useLocale()
  return <MessagePage {...messages.components} />
}
