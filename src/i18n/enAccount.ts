import { MAX_BUILD_NAME } from '@/types/build'
import type { AccountError } from '@/services/api/account'

const errors: Record<AccountError, string> = {
  credentials: 'The email or password is wrong.',
  unconfirmed: 'Confirm your email address first. Use the link we sent you.',
  exists: 'An account with this email already exists. Sign in instead.',
  weakPassword: 'Choose a stronger password.',
  samePassword: 'Choose a password you are not already using.',
  tooMany: 'Too many attempts. Wait a few minutes, then try again.',
  other: 'That did not work. Check your connection and try again.',
}

export const account = {
  signIn: 'Sign in',
  signOut: 'Sign out',
  register: 'Create account',
  signInIntro: 'Sign in to save your builds and open them on any device.',
  registerIntro: 'Save your builds and open them on any device.',
  email: 'Email',
  password: 'Password',
  newPassword: 'New password',
  passwordHint: (min: number) => `At least ${min} characters.`,
  emailError: 'Enter a valid email address.',
  passwordError: (min: number) => `Use at least ${min} characters.`,
  errors,
  noAccount: 'No account yet?',
  haveAccount: 'Already have an account?',
  forgot: 'Forgot your password?',
  confirmTitle: 'Check your email',
  confirmBody: (email: string) =>
    `We sent a link to ${email}. Open it to finish creating your account.`,
  resetTitle: 'Reset password',
  resetIntro: 'We will email you a link to choose a new password.',
  sendLink: 'Send link',
  linkSent: 'If an account uses this email, a link is on its way.',
  changePassword: 'Change password',
  passwordChanged: 'Password changed',
  title: 'Account',
  displayName: 'Name',
  saveProfile: 'Save name',
  profileSaved: 'Name saved',
  deleteTitle: 'Delete account',
  deleteBody:
    'This permanently deletes your account, saved builds and shared links.',
  deleteConfirm:
    'Delete your account and all saved builds? This cannot be undone.',
  unavailableTitle: 'Accounts are not available',
  unavailableBody:
    'No database is connected. Your builds are kept in this browser instead.',
  deniedTitle: 'Administrators only',
  deniedBody: 'Your account does not have access to this page.',
}

export const builds = {
  title: 'My builds',
  intro: 'Saved builds open with current specifications and prices.',
  localNote:
    'No database is connected. Builds and shared links work only in this browser.',
  empty: 'You have not saved a build yet.',
  parts: (n: number) => (n === 1 ? '1 part' : `${n} parts`),
  updated: (date: string) => `Saved ${date}`,
  open: 'Open',
  summary: 'Parts list',
  rename: 'Rename',
  duplicate: 'Duplicate',
  copyOf: (name: string) => `Copy of ${name}`.slice(0, MAX_BUILD_NAME),
  delete: 'Delete',
  confirmDelete: (name: string) => `Delete “${name}”? This cannot be undone.`,
  newName: 'New name',
  saveName: 'Save name',
  cancel: 'Cancel',
  shared: 'Shared',
  failed: 'That did not work. Try again.',
  replaceDraft:
    'Open this build? Changes to the current build that you have not saved will be lost.',

  name: 'Build name',
  defaultName: 'My PC',
  save: 'Save build',
  saved: 'Build saved',
  signInToSave: 'Sign in to save',
  removedParts: (n: number) =>
    n === 1
      ? '1 part is no longer in the catalogue and was removed.'
      : `${n} parts are no longer in the catalogue and were removed.`,
}
