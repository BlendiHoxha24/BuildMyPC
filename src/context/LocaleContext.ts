import { createContext } from 'react'
import { en, type Messages } from '@/i18n/en'

export interface LocaleValue {
  /** BCP 47 tag, used for number and currency formatting. */
  locale: string
  messages: Messages
}

// English is the default value, so no provider is needed until Albanian exists.
export const LocaleContext = createContext<LocaleValue>({
  locale: 'en-IE',
  messages: en,
})
