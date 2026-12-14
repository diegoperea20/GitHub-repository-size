import en from '../_locales/en.json'
import es from '../_locales/es.json'

export const DEFAULT_LOCALE = 'en'
export const SUPPORTED_LOCALES = ['en', 'es']

const MESSAGES = { en, es }

function getBrowserLanguages() {
  if (typeof navigator === 'undefined') {
    return []
  }

  if (Array.isArray(navigator.languages) && navigator.languages.length > 0) {
    return navigator.languages
  }

  if (typeof navigator.language === 'string') {
    return [navigator.language]
  }

  return []
}

/**
 * Devuelve el primer idioma soportado de la lista del navegador. Si no hay
 * inglés ni español, cae en inglés.
 */
export function detectLocale(languages) {
  const candidates = languages ?? getBrowserLanguages()

  for (const language of candidates) {
    if (typeof language !== 'string') {
      continue
    }

    const base = language.toLowerCase().split('-')[0]

    if (SUPPORTED_LOCALES.includes(base)) {
      return base
    }
  }

  return DEFAULT_LOCALE
}

/**
 * Lee el idioma explícito de la URL. Prioriza la ruta (`/es/`) y mantiene
 * compatibilidad con enlaces antiguos del tipo `?lang=es`.
 */
export function readLocaleFromUrl(search, pathname) {
  try {
    const path =
      pathname ??
      (typeof window !== 'undefined' ? window.location.pathname : '')
    const firstSegment = path.split('/').filter(Boolean)[0]?.toLowerCase()

    if (firstSegment === 'es') {
      return 'es'
    }

    if (typeof window === 'undefined' && search === undefined) {
      return null
    }

    const rawSearch =
      search ??
      (typeof window !== 'undefined' ? window.location.search : '')
    const base = (new URLSearchParams(rawSearch).get('lang') ?? '')
      .toLowerCase()
      .split('-')[0]

    return SUPPORTED_LOCALES.includes(base) ? base : null
  } catch {
    return null
  }
}

/**
 * Guarda el idioma elegido por el usuario en la URL sin recargar la página.
 * Inglés vive en `/` y español en `/es/`, lo que permite canonical/hreflang
 * estables y enlaces compartibles por idioma.
 */
export function persistLocaleInUrl(locale) {
  if (typeof window === 'undefined' || !window.history?.replaceState) {
    return
  }

  try {
    const url = new URL(window.location.href)

    if (locale === 'es') {
      url.pathname = '/es/'
    } else {
      url.pathname = '/'
    }

    url.searchParams.delete('lang')

    window.history.replaceState(window.history.state, '', url)
  } catch {
    /* la URL podría no ser válida en entornos embebidos */
  }
}

export function getMessages(locale) {
  return MESSAGES[locale] ?? MESSAGES[DEFAULT_LOCALE]
}

export function translate(messages, key, params) {
  const value = key
    .split('.')
    .reduce((current, part) => current?.[part], messages)

  if (typeof value !== 'string') {
    return key
  }

  if (!params) {
    return value
  }

  return value.replace(/\{(\w+)\}/g, (match, name) => {
    const replacement = params[name]

    return replacement === undefined || replacement === null
      ? match
      : String(replacement)
  })
}

export function translateError(error, t) {
  if (!error) {
    return ''
  }

  if (typeof error.messageKey === 'string') {
    return t(error.messageKey, error.params)
  }

  return typeof error.message === 'string' ? error.message : ''
}
