import { useState, type SubmitEvent } from 'react'
import { z } from 'zod'
import { primaryButton } from '@/components/ui/buttonStyles'
import { TextField } from '@/components/ui/Field'
import { useLocale } from '@/hooks/useLocale'
import { MIN_PASSWORD, toAccountError } from '@/services/api/account'

interface CredentialsFormProps {
  submitLabel: string
  /** Which fields to ask for. */
  fields: readonly ('email' | 'password')[]
  isNewPassword?: boolean
  onSubmit: (email: string, password: string) => Promise<unknown>
}

export function CredentialsForm({
  submitLabel,
  fields,
  isNewPassword = false,
  onSubmit,
}: CredentialsFormProps) {
  const { account } = useLocale().messages
  const [problems, setProblems] = useState<{
    email?: string
    password?: string
    form?: string
  }>({})
  const [isPending, setIsPending] = useState(false)

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const data = new FormData(form)
    const text = (name: string) => (data.get(name) ?? '') as string
    const email = text('email').trim()
    const password = text('password')
    const minimum = isNewPassword ? MIN_PASSWORD : 1
    const found = {
      email:
        fields.includes('email') && !z.email().safeParse(email).success
          ? account.emailError
          : undefined,
      password:
        fields.includes('password') && password.length < minimum
          ? account.passwordError(minimum)
          : undefined,
    }
    setProblems(found)
    if (found.email || found.password) {
      const name = found.email ? 'email' : 'password'
      form.querySelector<HTMLElement>(`[name=${name}]`)?.focus()
      return
    }
    setIsPending(true)
    try {
      await onSubmit(email, password)
    } catch (error) {
      setProblems({ form: account.errors[toAccountError(error)] })
    }
    setIsPending(false)
  }

  return (
    <form
      noValidate
      onSubmit={(event) => void handleSubmit(event)}
      className="mt-8 max-w-sm space-y-5"
    >
      {fields.includes('email') && (
        <TextField
          label={account.email}
          name="email"
          type="email"
          autoComplete="email"
          error={problems.email}
        />
      )}
      {fields.includes('password') && (
        <TextField
          label={isNewPassword ? account.newPassword : account.password}
          name="password"
          type="password"
          autoComplete={isNewPassword ? 'new-password' : 'current-password'}
          hint={isNewPassword ? account.passwordHint(MIN_PASSWORD) : undefined}
          error={problems.password}
        />
      )}
      {problems.form && (
        <p role="alert" className="font-medium text-incompatible">
          {problems.form}
        </p>
      )}
      <button type="submit" className={primaryButton} disabled={isPending}>
        {submitLabel}
      </button>
    </form>
  )
}
