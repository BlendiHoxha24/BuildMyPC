import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Link } from 'react-router'
import { AccountsUnavailable } from '@/components/account/AccountsUnavailable'
import { RequireAccess } from '@/components/account/RequireAccess'
import { secondaryButton, textLink } from '@/components/ui/buttonStyles'
import { TextField } from '@/components/ui/Field'
import { Page } from '@/components/ui/Page'
import { useLocale } from '@/hooks/useLocale'
import { PROFILE_KEY, useSession } from '@/hooks/useSession'
import { isDemoMode } from '@/services/api'
import {
  deleteAccount,
  MAX_DISPLAY_NAME,
  signOut,
  toAccountError,
  updateProfile,
} from '@/services/api/account'

function AccountSettings() {
  const { account } = useLocale().messages
  const { user, profile } = useSession()
  const queryClient = useQueryClient()
  const rename = useMutation({
    mutationFn: updateProfile,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: PROFILE_KEY }),
  })
  const leave = useMutation({ mutationFn: signOut })
  const remove = useMutation({ mutationFn: deleteAccount })
  const error = rename.error ?? leave.error ?? remove.error

  return (
    <Page title={account.title} intro={user?.email}>
      {error && (
        <p role="alert" className="mt-6 font-medium text-incompatible">
          {account.errors[toAccountError(error)]}
        </p>
      )}
      <form
        className="mt-8 max-w-sm"
        onSubmit={(event) => {
          event.preventDefault()
          const data = new FormData(event.currentTarget)
          rename.mutate(data.get('name') as string)
        }}
      >
        <TextField
          key={profile?.displayName}
          label={account.displayName}
          name="name"
          autoComplete="name"
          maxLength={MAX_DISPLAY_NAME}
          defaultValue={profile?.displayName}
        />
        <div className="mt-4 flex flex-wrap items-center gap-4">
          <button
            type="submit"
            className={secondaryButton}
            disabled={rename.isPending}
          >
            {account.saveProfile}
          </button>
          <p role="status" className="font-medium text-compatible">
            {rename.isSuccess && account.profileSaved}
          </p>
        </div>
      </form>
      <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2">
        <Link to="/password" className={textLink}>
          {account.changePassword}
        </Link>
        <button
          type="button"
          className={textLink}
          onClick={() => leave.mutate()}
        >
          {account.signOut}
        </button>
      </div>
      <section className="mt-12 border-t border-edge pt-8">
        <h2 className="text-xl font-bold tracking-tight">
          {account.deleteTitle}
        </h2>
        <p className="mt-2 mb-5 text-ink-soft">{account.deleteBody}</p>
        <button
          type="button"
          className={secondaryButton}
          disabled={remove.isPending}
          onClick={() => {
            if (window.confirm(account.deleteConfirm)) remove.mutate()
          }}
        >
          {account.deleteTitle}
        </button>
      </section>
    </Page>
  )
}

export function AccountPage() {
  if (isDemoMode) return <AccountsUnavailable />
  return (
    <RequireAccess role="user">
      <AccountSettings />
    </RequireAccess>
  )
}
