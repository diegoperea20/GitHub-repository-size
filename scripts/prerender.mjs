import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const SITE_URL = 'https://github-repository-size.vercel.app'
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const ssrEntry = path.join(root, 'dist-ssr', 'entry-server.js')
const distDir = path.join(root, 'dist')
const indexFile = path.join(distDir, 'index.html')
const marker = '<div id="root"></div>'

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
}

function replaceOnce(html, pattern, replacement, label) {
  if (!pattern.test(html)) {
    throw new Error(`[prerender] Could not find ${label}. The build output changed.`)
  }

  return html.replace(pattern, replacement)
}

function replaceMeta(html, attribute, key, content) {
  const pattern = new RegExp(
    `(<meta\\s+${attribute}="${key}"\\s+content=")[^"]*("\\s*/>)`,
  )

  return replaceOnce(
    html,
    pattern,
    (_match, start, end) => `${start}${escapeHtml(content)}${end}`,
    `meta ${attribute}=${key}`,
  )
}

function replaceLink(html, rel, hreflang, href) {
  const hreflangAttr = hreflang ? ` hreflang="${hreflang}"` : ''
  const pattern = new RegExp(
    `(<link rel="${rel}"${hreflangAttr} href=")[^"]*("\\s*/>)`,
  )

  return replaceOnce(
    html,
    pattern,
    (_match, start, end) => `${start}${escapeHtml(href)}${end}`,
    `link ${rel}${hreflang ? ` (${hreflang})` : ''}`,
  )
}

function localizeTemplate(template, locale, messages, jsonLd) {
  const isSpanish = locale === 'es'
  const description = messages.meta.description
  const canonical = isSpanish ? `${SITE_URL}/es/` : `${SITE_URL}/`
  const ogLocale = isSpanish ? 'es_ES' : 'en_US'
  const ogAlternate = isSpanish ? 'en_US' : 'es_ES'
  const socialImage = isSpanish ? `${SITE_URL}/og-image-es.png` : `${SITE_URL}/og-image.png`
  const socialImageAlt = isSpanish
    ? 'Repo Size — comprobador del tamaño de repositorios de GitHub'
    : 'Repo Size — GitHub repository size checker'

  let html = template

  html = replaceOnce(
    html,
    /<html lang="[^"]*"[^>]*>/,
    `<html lang="${locale}" dir="ltr">`,
    'html lang',
  )

  html = replaceOnce(
    html,
    /<title>[^<]*<\/title>/,
    `<title>${escapeHtml(messages.meta.title)}</title>`,
    'title',
  )

  html = replaceMeta(html, 'name', 'description', description)

  if (messages.meta.keywords) {
    html = replaceMeta(html, 'name', 'keywords', messages.meta.keywords)
  }

  html = replaceMeta(html, 'property', 'og:title', messages.meta.title)
  html = replaceMeta(html, 'property', 'og:description', description)
  html = replaceMeta(html, 'property', 'og:url', canonical)
  html = replaceMeta(html, 'property', 'og:locale', ogLocale)
  html = replaceMeta(html, 'property', 'og:locale:alternate', ogAlternate)
  html = replaceMeta(html, 'property', 'og:image', socialImage)
  html = replaceMeta(html, 'property', 'og:image:secure_url', socialImage)
  html = replaceMeta(html, 'property', 'og:image:alt', socialImageAlt)
  html = replaceMeta(html, 'name', 'twitter:title', messages.meta.title)
  html = replaceMeta(html, 'name', 'twitter:description', description)
  html = replaceMeta(html, 'name', 'twitter:image', socialImage)
  html = replaceMeta(html, 'name', 'twitter:image:alt', socialImageAlt)

  html = replaceLink(html, 'canonical', null, canonical)
  html = replaceLink(html, 'alternate', 'en', `${SITE_URL}/`)
  html = replaceLink(html, 'alternate', 'es', `${SITE_URL}/es/`)
  html = replaceLink(html, 'alternate', 'x-default', `${SITE_URL}/`)

  html = replaceOnce(
    html,
    /(<script type="application\/ld\+json" id="seo-structured-data">)[\s\S]*?(<\/script>)/,
    (_match, start, end) => `${start}\n${jsonLd}\n    ${end}`,
    'JSON-LD block',
  )

  return html
}

const { render } = await import(pathToFileURL(ssrEntry).href)
const template = await readFile(indexFile, 'utf8')

if (!template.includes(marker)) {
  throw new Error(
    `[prerender] Could not find ${marker} in ${indexFile}. The build output changed.`,
  )
}

const english = render('en')
const spanish = render('es')

const englishHtml = localizeTemplate(template, 'en', english.messages, english.jsonLd).replace(
  marker,
  `<div id="root">${english.html}</div>`,
)

const spanishHtml = localizeTemplate(template, 'es', spanish.messages, spanish.jsonLd).replace(
  marker,
  `<div id="root">${spanish.html}</div>`,
)

await writeFile(indexFile, englishHtml, 'utf8')
await mkdir(path.join(distDir, 'es'), { recursive: true })
await writeFile(path.join(distDir, 'es', 'index.html'), spanishHtml, 'utf8')

console.log(
  `[prerender] English: ${english.html.length.toLocaleString('en-US')} chars · Spanish: ${spanish.html.length.toLocaleString('en-US')} chars`,
)
