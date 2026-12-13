# Repo Size · GitHub repository size

**English** · [Español](README.es.md)

Web app to check the size of any **public** GitHub repository using the official
API. It shows the `size` field as reported by GitHub (in KB) and its MB/GB
conversion, along with useful repository data.

<p align="center">
  <img src="README-images/home.png" alt="Home">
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
npm run dev      # development server
npm run build    # production build in dist/
npm run preview  # serve the build
npm run lint     # oxlint
```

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

The texts live in `src/_locales/en.json` and `src/_locales/es.json`. Changing the
language also updates `<html lang>`, the document title and the meta description.
It reacts to the browser's `languagechange` event.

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
├── _locales/
│   ├── en.json                  # English translations
│   └── es.json                  # Spanish translations
├── i18n/
│   ├── context.js
│   └── I18nProvider.jsx         # detection and active locale
├── lib/
│   ├── github.js                # parsing, fetch, errors and formatting
│   └── i18n.js                  # detection, translation and interpolation
├── hooks/
│   ├── useTheme.js
│   ├── useLocalStorage.js
│   └── useI18n.js
└── components/
    ├── Header.jsx
    ├── SearchForm.jsx
    ├── RepoResult.jsx
    ├── SizeBreakdown.jsx
    ├── ResultSkeleton.jsx
    ├── EmptyState.jsx
    ├── ErrorAlert.jsx
    ├── RecentSearches.jsx
    ├── SettingsPanel.jsx
    ├── RateLimitBadge.jsx
    └── icons.jsx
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
