import { LANGUAGES, type Language } from '@/context/LocaleContext'
import { useLocale } from '@/hooks/useLocale'

// Each language is named in itself, so its readers can find it.
const NAMES: Record<Language, string> = { en: 'English', sq: 'Shqip' }

export function LanguageSwitch() {
  const { language, messages, setLanguage } = useLocale()
  return (
    <div
      role="group"
      aria-label={messages.nav.language}
      className="flex flex-wrap gap-x-5"
    >
      {LANGUAGES.map((id) => (
        <button
          key={id}
          type="button"
          lang={id}
          aria-pressed={id === language}
          onClick={() => void setLanguage(id)}
          className="min-h-11 cursor-pointer font-medium underline-offset-4 hover:underline aria-pressed:font-bold aria-pressed:underline"
        >
          {NAMES[id]}
        </button>
      ))}
    </div>
  )
}
