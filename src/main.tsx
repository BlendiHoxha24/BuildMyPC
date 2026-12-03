import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from '@/app/App'
import { LocaleProvider } from '@/context/LocaleProvider'
import { loadLocale, preferredLanguage } from '@/i18n/locales'
import '@/styles/index.css'

const root = document.getElementById('root')
if (!root) throw new Error('Missing #root element in index.html')

const locale = await loadLocale(preferredLanguage()).catch(() =>
  // Without a connection English is still there, because it is built in.
  loadLocale('en'),
)

createRoot(root).render(
  <StrictMode>
    <LocaleProvider initial={locale}>
      <App />
    </LocaleProvider>
  </StrictMode>,
)
