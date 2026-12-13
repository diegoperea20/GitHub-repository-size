import { useCallback, useEffect, useMemo, useState } from 'react'
import { detectLocale, getMessages, translate } from '../lib/i18n'
import { I18nContext } from './context'

export default function I18nProvider({ children }) {
  const [locale, setLocale] = useState(() => detectLocale())

  const messages = useMemo(() => getMessages(locale), [locale])

  const t = useCallback(
    (key, params) => translate(messages, key, params),
    [messages],
  )

  useEffect(() => {
    const handleLanguageChange = () => setLocale(detectLocale())

    window.addEventListener('languagechange', handleLanguageChange)

    return () => window.removeEventListener('languagechange', handleLanguageChange)
  }, [])

  useEffect(() => {
    document.documentElement.lang = locale
    document.title = translate(messages, 'meta.title')

    const description = document.querySelector('meta[name="description"]')

    if (description) {
      description.setAttribute('content', translate(messages, 'meta.description'))
    }
  }, [locale, messages])

  const value = useMemo(() => ({ locale, t }), [locale, t])

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}
