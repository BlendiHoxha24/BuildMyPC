import { use } from 'react'
import { LocaleContext } from '@/context/LocaleContext'

export const useLocale = () => use(LocaleContext)
