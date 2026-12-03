import { createContext } from 'react'
import { en, type Messages } from '@/i18n/en'

export const LANGUAGES = ['en', 'sq'] as const
export type Language = (typeof LANGUAGES)[number]

export interface LocaleValue {
  /** BCP 47 tag, used for number, currency and date formatting. */
  locale: string
  language: Language
  messages: Messages
  setLanguage: (language: Language) => Promise<void>
}

export const LocaleContext = createContext<LocaleValue>({
  locale: 'en-IE',
  language: 'en',
  messages: en,
  setLanguage: () => Promise.resolve(),
})
