import { MessagePage } from '@/components/ui/MessagePage'
import { useLocale } from '@/hooks/useLocale'

export function AccountsUnavailable() {
  const { account, builds } = useLocale().messages
  return (
    <MessagePage
      title={account.unavailableTitle}
      body={account.unavailableBody}
      link={{ to: '/builds', label: builds.title }}
    />
  )
}
