import { renderToString } from 'react-dom/server'
import App from './App.jsx'
import I18nProvider from './i18n/I18nProvider.jsx'
import { getMessages } from './lib/i18n.js'
import { buildJsonLd } from './lib/seo.js'

/**
 * Render de servidor usado únicamente en el build para generar HTML estático
 * en inglés (`/`) y español (`/es/`). El cliente sigue montando la app con
 * createRoot, así que no hay problemas de hidratación.
 */
export function render(locale = 'en') {
  const html = renderToString(
    <I18nProvider initialLocale={locale}>
      <App />
    </I18nProvider>,
  )

  const messages = getMessages(locale)

  return {
    html,
    locale,
    messages,
    jsonLd: JSON.stringify(buildJsonLd(messages, locale)),
  }
}
