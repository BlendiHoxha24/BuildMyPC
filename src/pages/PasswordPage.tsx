import { useState } from 'react'
import { AccountsUnavailable } from '@/components/account/AccountsUnavailable'
import { CredentialsForm } from '@/components/account/CredentialsForm'
import { Loading } from '@/components/ui/Loading'
import { Page } from '@/components/ui/Page'
import { useLocale } from '@/hooks/useLocale'
import { useSession } from '@/hooks/useSession'
import { isDemoMode } from '@/services/api'
import { changePassword, requestPasswordReset } from '@/services/api/account'

/** Asks for a reset link, or a new password once signed in through that link. */
export function PasswordPage() {
  const { account } = useLocale().messages
  const { user } = useSession()
  const [result, setResult] = useState('')
  if (isDemoMode) return <AccountsUnavailable />
  if (user === undefined) return <Loading />
  return (
    <Page
      title={user ? account.changePassword : account.resetTitle}
      intro={user ? user.email : account.resetIntro}
    >
      <CredentialsForm
        key={user?.id}
        fields={user ? ['password'] : ['email']}
        isNewPassword={!!user}
        submitLabel={user ? account.changePassword : account.sendLink}
        onSubmit={async (email, password) => {
          setResult('')
          if (user) await changePassword(password)
          else await requestPasswordReset(email)
          setResult(user ? account.passwordChanged : account.linkSent)
        }}
      />
      <p role="status" className="mt-5 font-medium text-compatible">
        {result}
      </p>
    </Page>
  )
}
