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
