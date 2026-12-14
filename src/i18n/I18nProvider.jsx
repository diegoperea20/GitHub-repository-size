import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  detectLocale,
  getMessages,
  persistLocaleInUrl,
  readLocaleFromUrl,
  SUPPORTED_LOCALES,
  translate,
} from '../lib/i18n'
import { I18nContext } from './context'

export default function I18nProvider({ children, initialLocale }) {
  const [locale, setLocaleState] = useState(
    () => initialLocale ?? readLocaleFromUrl() ?? detectLocale(),
  )

  const messages = useMemo(() => getMessages(locale), [locale])

  const t = useCallback(
    (key, params) => translate(messages, key, params),
    [messages],
  )

  const setLocale = useCallback((nextLocale) => {
    const resolved = SUPPORTED_LOCALES.includes(nextLocale)
      ? nextLocale
      : detectLocale()

    setLocaleState(resolved)
    persistLocaleInUrl(resolved)
  }, [])

  useEffect(() => {
    const handleLanguageChange = () => {
      // Un idioma explícito en la URL siempre tiene prioridad.
      if (readLocaleFromUrl()) {
        return
      }

      setLocaleState(detectLocale())
    }

    window.addEventListener('languagechange', handleLanguageChange)

    return () => window.removeEventListener('languagechange', handleLanguageChange)
  }, [])

  useEffect(() => {
    document.documentElement.lang = locale
    document.documentElement.setAttribute('data-locale', locale)
  }, [locale])

  useEffect(() => {
    // Normaliza enlaces antiguos `?lang=es|en` a las rutas canónicas.
    try {
      if (new URLSearchParams(window.location.search).has('lang')) {
        persistLocaleInUrl(locale)
      }
    } catch {
      /* URL no disponible */
    }
  }, [locale])

  const value = useMemo(
    () => ({ locale, messages, setLocale, t }),
    [locale, messages, setLocale, t],
  )

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}
