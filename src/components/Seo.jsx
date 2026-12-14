import { useEffect } from 'react'
import { useI18n } from '../hooks/useI18n'
import {
  buildJsonLd,
  canonicalUrl,
  ogAlternateLocale,
  ogImage,
  ogImageAlt,
  ogLocale,
  SITE_URL,
} from '../lib/seo'

function setMeta(attribute, key, content) {
  if (!content) {
    return
  }

  let element = document.head.querySelector(`meta[${attribute}="${key}"]`)

  if (!element) {
    element = document.createElement('meta')
    element.setAttribute(attribute, key)
    document.head.appendChild(element)
  }

  element.setAttribute('content', content)
}

function setLink(rel, href, hreflang) {
  const selector = hreflang
    ? `link[rel="${rel}"][hreflang="${hreflang}"]`
    : `link[rel="${rel}"]:not([hreflang])`
  let element = document.head.querySelector(selector)

  if (!element) {
    element = document.createElement('link')
    element.setAttribute('rel', rel)

    if (hreflang) {
      element.setAttribute('hreflang', hreflang)
    }

    document.head.appendChild(element)
  }

  element.setAttribute('href', href)
}

/**
 * Mantiene el <head> sincronizado con el idioma activo: título, descripción,
 * canonical, hreflang, Open Graph/Twitter y datos estructurados.
 */
export default function Seo() {
  const { locale, messages } = useI18n()

  useEffect(() => {
    const title = messages.meta.title
    const description = messages.meta.description
    const url = canonicalUrl()

    document.title = title
    document.documentElement.lang = locale

    setMeta('name', 'description', description)
    setMeta('name', 'author', 'Diego Ivan Perea Montealegre')

    setMeta('property', 'og:title', title)
    setMeta('property', 'og:description', description)
    setMeta('property', 'og:url', url)
    setMeta('property', 'og:locale', ogLocale(locale))
    setMeta('property', 'og:locale:alternate', ogAlternateLocale(locale))
    setMeta('property', 'og:image', ogImage(locale))
    setMeta('property', 'og:image:secure_url', ogImage(locale))
    setMeta('property', 'og:image:alt', ogImageAlt(locale))

    setMeta('name', 'twitter:title', title)
    setMeta('name', 'twitter:description', description)
    setMeta('name', 'twitter:image', ogImage(locale))
    setMeta('name', 'twitter:image:alt', ogImageAlt(locale))

    setLink('canonical', url)
    setLink('alternate', `${SITE_URL}/`, 'en')
    setLink('alternate', `${SITE_URL}/es/`, 'es')
    setLink('alternate', `${SITE_URL}/`, 'x-default')

    let script = document.getElementById('seo-structured-data')

    if (!script) {
      script = document.createElement('script')
      script.type = 'application/ld+json'
      script.id = 'seo-structured-data'
      document.head.appendChild(script)
    }

    script.textContent = JSON.stringify(buildJsonLd(messages, locale))
  }, [locale, messages])

  return null
}
