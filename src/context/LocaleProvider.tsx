import { useState, type ReactNode } from 'react'
import { LocaleContext, type LocaleValue } from '@/context/LocaleContext'
import { loadLocale } from '@/i18n/locales'

interface LocaleProviderProps {
  initial: Omit<LocaleValue, 'setLanguage'>
  children: ReactNode
}

export function LocaleProvider({ initial, children }: LocaleProviderProps) {
  const [locale, setLocale] = useState(initial)
  return (
    <LocaleContext
      value={{
        ...locale,
        setLanguage: async (language) => setLocale(await loadLocale(language)),
      }}
    >
      {children}
    </LocaleContext>
  )
}
