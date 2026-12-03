import { useState } from 'react'
import { Link, Navigate, useSearchParams } from 'react-router'
import { AccountsUnavailable } from '@/components/account/AccountsUnavailable'
import { CredentialsForm } from '@/components/account/CredentialsForm'
import { textLink } from '@/components/ui/buttonStyles'
import { MessagePage } from '@/components/ui/MessagePage'
import { Page } from '@/components/ui/Page'
import { useLocale } from '@/hooks/useLocale'
import { useSession } from '@/hooks/useSession'
import { isDemoMode } from '@/services/api'
import { register, signIn } from '@/services/api/account'
import { safeNext } from '@/utils/safeNext'

export const SignInPage = () => <Credentials isNew={false} />
export const RegisterPage = () => <Credentials isNew />

function Credentials({ isNew }: { isNew: boolean }) {
  const { account } = useLocale().messages
  const { user } = useSession()
  const [params] = useSearchParams()
  const [unconfirmed, setUnconfirmed] = useState('')

  if (isDemoMode) return <AccountsUnavailable />
  if (user) return <Navigate to={safeNext(params.get('next'))} replace />
  if (unconfirmed) {
    return (
      <MessagePage
        title={account.confirmTitle}
        body={account.confirmBody(unconfirmed)}
      />
    )
  }
  const query = params.size > 0 ? `?${params}` : ''
  return (
    <Page
      key={String(isNew)}
      title={isNew ? account.register : account.signIn}
      intro={isNew ? account.registerIntro : account.signInIntro}
    >
      <CredentialsForm
        fields={['email', 'password']}
        isNewPassword={isNew}
        submitLabel={isNew ? account.register : account.signIn}
        onSubmit={async (email, password) => {
          if (!isNew) await signIn(email, password)
          else if (!(await register(email, password))) setUnconfirmed(email)
        }}
      />
      <p className="mt-6">
        {isNew ? account.haveAccount : account.noAccount}{' '}
        <Link
          to={(isNew ? '/login' : '/register') + query}
          className={textLink}
        >
          {isNew ? account.signIn : account.register}
        </Link>
      </p>
      {!isNew && (
        <Link to="/password" className={textLink}>
          {account.forgot}
        </Link>
      )}
    </Page>
  )
}
