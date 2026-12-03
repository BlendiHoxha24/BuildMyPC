import { createContext } from 'react'
import { en, type Messages } from '@/i18n/en'

export const LANGUAGES = ['en', 'sq'] as const
export type Language = (typeof LANGUAGES)[number]

export interface LocaleValue {
  /** BCP 47 tag, used for number and currency formatting. */
  locale: string
  language: Language
  messages: Messages
}

export const LocaleContext = createContext<LocaleValue>({
  locale: 'en-IE',
  language: 'en',
  messages: en,
})
