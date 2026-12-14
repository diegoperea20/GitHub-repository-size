# Repo Size · GitHub repository size

**English** · [Español](README.es.md)

Web app to check the size of any **public** GitHub repository using the official
API. It shows the `size` field as reported by GitHub (in KB) and its MB/GB
conversion, along with useful repository data.

<p align="center">
  <img src="README-images/home.jpg" alt="Home">
</p>

<p align="center">
  <img src="README-images/results.png" alt="Results">
</p>

## Features

- Search by `owner/repo` or full GitHub URL
  (`https://github.com/owner/repo`, including `/tree/...`, query string or `.git`).
- Bilingual English/Spanish UI based on the browser language; any language other
  than English or Spanish is shown in English.
- Size reported by GitHub and MB/GB conversion with local formatting.
- Size breakdown (KB, MB, GB and bytes) and logarithmic scale bar.
- Repository metadata: description, stars, forks, language, branch and last push.
- Robust error handling: invalid input, 404, invalid token, 403, API rate limit
  (with reset time), 451, network, timeout and 5xx.
- Cancellation of previous searches and a 10-second timeout.
- Optional personal token (PAT without scopes) to raise the API limit.
- History of the last 8 searches.
- Light/dark theme with persistence and `prefers-color-scheme` support.
- API rate limit meter in the footer.
- Mobile-first responsive design with Tailwind CSS v4.
- Bilingual URLs: English at `/` and Spanish at `/es/`, with canonical and
  `hreflang` alternates.
- Static HTML prerendering at build time for both languages, plus Open Graph,
  Twitter Cards and JSON-LD structured data (WebSite, WebApplication, Person,
  HowTo and FAQPage).
- `robots.txt`, `sitemap.xml`, `site.webmanifest` and generated PNG/ICO icons.

## Stack

- [React 19](https://react.dev/)
- [Vite 8](https://vite.dev/)
- [Tailwind CSS v4](https://tailwindcss.com/) with `@tailwindcss/vite`
- Oxlint

## Getting started

```bash
npm install
npm run dev
```

The app will be available at `http://localhost:5173`.

### Scripts

```bash
npm run dev        # development server
npm run build      # production build in dist/ (prerendered EN + ES)
npm run build:client # client-only build (no prerender)
npm run build:ssr  # SSR bundle used by the prerender step
npm run preview    # serve the build
npm run check:seo  # validate the generated SEO output
npm run assets     # regenerate PNG/ICO/OG assets (Windows)
npm run lint       # oxlint
```

## SEO

The build renders the React app to static HTML for both languages, so crawlers
and social networks receive the full page content without executing JavaScript.

- English at `/`, Spanish at `/es/`; canonical, `hreflang` (`en`, `es`,
  `x-default`) and `og:locale` are localized per page.
- Open Graph and Twitter Cards with localized 1200×630 images:
  `og-image.png` (English) and `og-image-es.png` (Spanish).
- JSON-LD: `WebSite`, `WebApplication`, `Person`, `HowTo` and `FAQPage`, always
  generated from the active translations.
- `robots.txt`, `sitemap.xml`, `site.webmanifest`, `browserconfig.xml`, SVG,
  PNG and ICO icons.
- Visible long-form content: explanation, how-to steps, size-units table, FAQ
  and author information.
- `scripts/prerender.mjs` injects `renderToString` output into
  `dist/index.html` and `dist/es/index.html`.
- `scripts/generate-assets.ps1` regenerates the PNG/ICO assets on Windows.
- `scripts/check-seo.mjs` validates the built pages after a build.
- `vercel.json` pins the build command/output, `/es` → `/es/`, and adds caching
  and security headers.

> Search Console verification is not included: add your own
> `<meta name="google-site-verification">` token when you have it.

## How the size is calculated

GitHub exposes the `size` field in **kilobytes** at:

```
GET https://api.github.com/repos/{owner}/{repo}
```

The app shows that value directly and converts it using base 1024:

```
MB = KB / 1024
GB = KB / 1024²
```

> The `size` field is an estimate of the repository contents. It does not include
> releases, packages or files stored in Git LFS.

## Languages

The app automatically detects the language from the browser settings
(`navigator.languages`):

1. It uses the first supported language in the list: `es` or `en`.
2. If the browser has neither English nor Spanish, it shows **English** by default.

English is served at `/` and Spanish at `/es/`. The EN/ES selector in the header
updates the locale in place with `history.replaceState` and keeps the URL in
sync. The build prerenders both paths and their localized `<head>`.

The texts live in `src/_locales/en.json` and `src/_locales/es.json`. Changing the
language also updates `<html lang>`, the document title, the meta description,
Open Graph/Twitter metadata and the JSON-LD block. It reacts to the browser's
`languagechange` event when no explicit language is set in the URL.

> `_locales` is used here as a translations folder for the web app. The extension
> `chrome.i18n` API is not used, as it is not available on a web page.

## API rate limit and token

Without authentication, the GitHub API allows **60 requests per hour per IP**.
Setting a personal token without scopes raises it to **5,000 per hour**.

- The token is stored **only in the browser's `localStorage`**.
- It is sent only to `api.github.com` via `Authorization: Bearer`.
- You can create one at
  <https://github.com/settings/tokens/new?description=Repo%20Size&scopes=>.
- The Settings panel lets you save, hide or delete it.

## Project structure

```
src/
├── main.jsx
├── index.css                    # Tailwind + base styles
├── App.jsx                      # main state and composition
├── entry-server.jsx             # renderToString entry for prerendering
├── _locales/
│   ├── en.json                  # English translations
│   └── es.json                  # Spanish translations
├── i18n/
│   ├── context.js
│   └── I18nProvider.jsx         # detection, locale state and URL sync
├── lib/
│   ├── github.js                # parsing, fetch, errors and formatting
│   ├── i18n.js                  # detection, translation and interpolation
│   └── seo.js                   # canonical, metadata helpers and JSON-LD
├── hooks/
│   ├── useTheme.js
│   ├── useLocalStorage.js
│   └── useI18n.js
└── components/
    ├── Header.jsx               # brand, EN/ES selector and theme toggle
    ├── SearchForm.jsx
    ├── RepoResult.jsx
    ├── SizeBreakdown.jsx
    ├── ResultSkeleton.jsx
    ├── EmptyState.jsx
    ├── ErrorAlert.jsx
    ├── RecentSearches.jsx
    ├── SettingsPanel.jsx
    ├── RateLimitBadge.jsx
    ├── Seo.jsx                  # keeps <head> in sync
    ├── SeoContent.jsx           # long-form SEO/FAQ/author content
    └── icons.jsx
scripts/
├── prerender.mjs                # injects SSR HTML into dist EN/ES pages
├── generate-assets.ps1          # PNG/ICO/OG assets
└── check-seo.mjs                # post-build SEO validation
public/
├── robots.txt
├── sitemap.xml
├── site.webmanifest
├── browserconfig.xml
└── *.png / favicon.ico / favicon.svg
```

## Security

The token is never included in the URL or sent to a backend of our own. Since
this is a 100% client-side app, anyone with access to the browser could read it
from `localStorage`; use a token without permissions and remove it when you no
longer need it.

## Accessibility

- Form labels, `aria-invalid`/`aria-describedby` for validation.
- `aria-live` region to announce results and errors.
- "Skip to content" link, visible focus and contrast in both themes.


----

### 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 👨‍💻 Author

**Diego Ivan Perea Montealegre**

- GitHub: [@diegoperea20](https://github.com/diegoperea20)

---

Created by [Diego Ivan Perea Montealegre](https://github.com/diegoperea20)
