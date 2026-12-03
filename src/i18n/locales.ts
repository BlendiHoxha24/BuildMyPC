import type { Language, LocaleValue } from '@/context/LocaleContext'
import { en } from '@/i18n/en'

const STORAGE_KEY = 'buildmypc.language'

/** The language chosen before, or the browser's. */
export function preferredLanguage(): Language {
  const stored = localStorage.getItem(STORAGE_KEY)
  if (stored === 'en' || stored === 'sq') return stored
  return navigator.language.startsWith('sq') ? 'sq' : 'en'
}

/** Remembers the language and loads its text. */
export async function loadLocale(
  language: Language,
): Promise<Omit<LocaleValue, 'setLanguage'>> {
  const messages = language === 'en' ? en : (await import('@/i18n/sq')).sq
  localStorage.setItem(STORAGE_KEY, language)
  document.documentElement.lang = language
  return { language, messages, locale: language === 'en' ? 'en-IE' : 'sq' }
}
