export const SITE_URL = 'https://github-repository-size.vercel.app'
export const SITE_NAME = 'Repo Size'
export const SITE_ALTERNATE_NAME = 'GitHub Repository Size Checker'
export const OG_IMAGE = `${SITE_URL}/og-image.png`
export const OG_IMAGE_ES = `${SITE_URL}/og-image-es.png`
export const GITHUB_REPO = 'https://github.com/diegoperea20/GitHub-repository-size'
export const AUTHOR_NAME = 'Diego Ivan Perea Montealegre'
export const AUTHOR_GITHUB = 'https://github.com/diegoperea20'
export const AUTHOR_URL = AUTHOR_GITHUB

const OG_LOCALES = {
  en: 'en_US',
  es: 'es_ES',
}

/**
 * Canonical de la página según la URL actual. Inglés vive en la raíz y español
 * en `/es/`; un `?lang=es` heredado también apunta a la variante española.
 */
export function canonicalUrl() {
  if (typeof window !== 'undefined') {
    try {
      const path = window.location.pathname.toLowerCase()

      if (path === '/es' || path.startsWith('/es/')) {
        return `${SITE_URL}/es/`
      }

      const params = new URLSearchParams(window.location.search)

      if (params.get('lang') === 'es') {
        return `${SITE_URL}/es/`
      }
    } catch {
      /* URL no disponible en entornos embebidos */
    }
  }

  return `${SITE_URL}/`
}

export function ogLocale(locale) {
  return OG_LOCALES[locale] ?? OG_LOCALES.en
}

/** Imagen social localizada: cada idioma tiene su propio PNG 1200×630. */
export function ogImage(locale) {
  return locale === 'es' ? OG_IMAGE_ES : OG_IMAGE
}

export function ogImageAlt(locale) {
  return locale === 'es'
    ? 'Repo Size — comprobador del tamaño de repositorios de GitHub'
    : 'Repo Size — GitHub repository size checker'
}

export function ogAlternateLocale(locale) {
  return locale === 'es' ? OG_LOCALES.en : OG_LOCALES.es
}

/**
 * Datos estructurados schema.org para la página: sitio, aplicación web, autor
 * y preguntas frecuentes. Se genera desde las traducciones activas para que el
 * marcado coincida siempre con el contenido visible.
 */
export function buildJsonLd(messages, locale) {
  const description = messages?.meta?.description ?? ''
  const faq = Array.isArray(messages?.faq) ? messages.faq : []
  const inLanguage = ['en', 'es']

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        '@id': `${SITE_URL}/#website`,
        url: `${SITE_URL}/`,
        name: SITE_NAME,
        alternateName: SITE_ALTERNATE_NAME,
        description,
        inLanguage,
        publisher: { '@id': `${SITE_URL}/#person` },
      },
      {
        '@type': 'WebApplication',
        '@id': `${SITE_URL}/#webapp`,
        name: SITE_NAME,
        alternateName: SITE_ALTERNATE_NAME,
        url: `${SITE_URL}/`,
        description,
        applicationCategory: 'DeveloperApplication',
        applicationSubCategory: 'Repository size checker',
        operatingSystem: 'Any',
        browserRequirements: 'Requires JavaScript',
        isAccessibleForFree: true,
        inLanguage,
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'USD',
        },
        featureList: [
          'Check the size of any public GitHub repository',
          'Convert GitHub repository size from KB to MB and GB',
          'View stars, forks, language, branch and last push date',
          'Bilingual English and Spanish interface',
          'Optional GitHub token to raise the API rate limit',
        ],
        author: { '@id': `${SITE_URL}/#person` },
        creator: { '@id': `${SITE_URL}/#person` },
        publisher: { '@id': `${SITE_URL}/#person` },
        screenshot: ogImage(locale),
        sameAs: [GITHUB_REPO],
      },
      {
        '@type': 'Person',
        '@id': `${SITE_URL}/#person`,
        name: AUTHOR_NAME,
        url: AUTHOR_URL,
        sameAs: [AUTHOR_GITHUB],
        jobTitle: 'Software Developer',
      },
      {
        '@type': 'HowTo',
        '@id': `${SITE_URL}/#howto`,
        name: messages?.seo?.howHeading ?? '',
        description: messages?.seo?.howIntro ?? '',
        inLanguage: locale,
        step: (messages?.seo?.steps ?? []).map((step, index) => ({
          '@type': 'HowToStep',
          position: index + 1,
          name: step.title,
          text: step.description,
        })),
      },
      {
        '@type': 'FAQPage',
        '@id': `${SITE_URL}/#faq`,
        inLanguage: locale,
        mainEntity: faq.map((item) => ({
          '@type': 'Question',
          name: item.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: item.answer,
          },
        })),
      },
    ],
  }
}
