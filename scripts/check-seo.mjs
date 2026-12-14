import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const pages = [
  { file: 'dist/index.html', locale: 'en', faq: 'Frequently asked questions', h1: 'How big is a GitHub repository?' },
  { file: 'dist/es/index.html', locale: 'es', faq: 'Preguntas frecuentes', h1: '¿Cuánto pesa un repositorio de GitHub?' },
]

function pick(html, pattern) {
  const match = html.match(pattern)
  return match ? match[1] : '(missing)'
}

let failed = false

for (const page of pages) {
  const file = path.join(root, page.file)
  const html = await readFile(file, 'utf8')
  const lang = pick(html, /<html lang="([^"]*)"[^>]*>/)
  const title = pick(html, /<title>([^<]*)<\/title>/)
  const description = pick(html, /<meta\s+name="description"\s+content="([^"]*)"/)
  const canonical = pick(html, /<link rel="canonical" href="([^"]*)"/)
  const hreflangEs = pick(html, /<link rel="alternate" hreflang="es" href="([^"]*)"/)
  const ogUrl = pick(html, /<meta property="og:url" content="([^"]*)"/)
  const ogImage = pick(html, /<meta property="og:image" content="([^"]*)"/)
  const twitterImage = pick(html, /<meta name="twitter:image" content="([^"]*)"/)
  const expectedImage = page.locale === 'es' ? '/og-image-es.png' : '/og-image.png'
  const jsonLd = pick(html, /<script type="application\/ld\+json" id="seo-structured-data">([\s\S]*?)<\/script>/)
  const hasFaq = html.includes(page.faq)
  const hasH1 = html.includes(page.h1)
  const hasRootContent = html.includes('<div id="root"><div')
  const hasJsonLd = jsonLd.trim().startsWith('{')

  let faqLocale = null
  let graphTypes = []

  if (hasJsonLd) {
    try {
      const data = JSON.parse(jsonLd)
      graphTypes = data['@graph'].map((node) => node['@type'])
      faqLocale = data['@graph'].find((node) => node['@type'] === 'FAQPage')?.inLanguage
    } catch {
      /* se reporta abajo como JSON-LD inválido */
    }
  }

  const checks = [
    ['lang', lang === page.locale],
    ['title', title.length > 10 && title !== '(missing)'],
    ['description', description.length > 60],
    ['canonical', page.locale === 'es' ? canonical.endsWith('/es/') : canonical.endsWith('/')],
    ['hreflang es', hreflangEs.endsWith('/es/')],
    ['og:url', page.locale === 'es' ? ogUrl.endsWith('/es/') : ogUrl.endsWith('/')],
    ['og:image localized', ogImage.endsWith(expectedImage)],
    ['twitter:image localized', twitterImage.endsWith(expectedImage)],
    ['prerendered root', hasRootContent],
    ['h1', hasH1],
    ['FAQ content', hasFaq],
    ['JSON-LD', hasJsonLd],
    ['JSON-LD graph', graphTypes.join(',') === 'WebSite,WebApplication,Person,HowTo,FAQPage'],
    ['JSON-LD language', faqLocale === page.locale],
  ]

  console.log(`\n${page.file}`)
  console.log(`  title:       ${title}`)
  console.log(`  description: ${description.slice(0, 90)}...`)
  console.log(`  canonical:   ${canonical}`)
  console.log(`  og:url:      ${ogUrl}`)
  console.log(`  og:image:    ${ogImage}`)

  for (const [label, ok] of checks) {
    console.log(`  ${ok ? 'OK ' : 'FAIL'} ${label}`)
    if (!ok) {
      failed = true
    }
  }
}

if (failed) {
  console.error('\nSEO check failed.')
  process.exit(1)
}

console.log('\nSEO check passed.')
