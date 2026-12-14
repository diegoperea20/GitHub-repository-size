# Repo Size · Tamaño de repositorios de GitHub

[English](README.md) · **Español**

Aplicación web para consultar el tamaño de cualquier repositorio **público** de
GitHub usando la API oficial. Muestra el campo `size` tal como lo reporta GitHub
(en KB) y su conversión a MB/GB, junto a datos útiles del repositorio.



<p align="center">
  <img src="README-images/home.jpg" alt="Home">
</p>

<p align="center">
  <img src="README-images/results.png" alt="Results">
</p>


## Características

- Búsqueda por `owner/repo` o por URL completa de GitHub
  (`https://github.com/owner/repo`, incluso con `/tree/...`, query string o `.git`).
- Interfaz bilingüe español/inglés según el idioma del navegador; si no es
  inglés ni español, se muestra en inglés.
- Tamaño reportado por GitHub y conversión a MB/GB con formato local.
- Desglose del tamaño (KB, MB, GB y bytes) y barra de escala logarítmica.
- Metadata del repositorio: descripción, estrellas, forks, lenguaje, rama y último push.
- Manejo robusto de errores: entrada inválida, 404, token inválido, 403,
  límite de la API (con hora de reinicio), 451, red, timeout y 5xx.
- Cancelación de búsquedas anteriores y timeout de 10 segundos.
- Token personal opcional (PAT sin scopes) para subir el límite de la API.
- Historial de las últimas 8 búsquedas.
- Tema claro/oscuro con persistencia y respeto a `prefers-color-scheme`.
- Medidor de rate limit de la API en el footer.
- Diseño responsive mobile-first con Tailwind CSS v4.
- URLs bilingües: inglés en `/` y español en `/es/`, con canonical y
  alternates `hreflang`.
- Pre-renderizado HTML estático en el build para ambos idiomas, además de Open
  Graph, Twitter Cards y datos estructurados JSON-LD (WebSite, WebApplication,
  Person, HowTo y FAQPage).
- `robots.txt`, `sitemap.xml`, `site.webmanifest` e iconos PNG/ICO generados.

## Stack

- [React 19](https://react.dev/)
- [Vite 8](https://vite.dev/)
- [Tailwind CSS v4](https://tailwindcss.com/) con `@tailwindcss/vite`
- Oxlint

## Puesta en marcha

```bash
npm install
npm run dev
```

La app quedará disponible en `http://localhost:5173`.

### Scripts

```bash
npm run dev          # servidor de desarrollo
npm run build        # build de producción en dist/ (EN + ES pre-renderizado)
npm run build:client # build solo cliente (sin pre-render)
npm run build:ssr    # bundle SSR usado por el pre-render
npm run preview      # sirve el build
npm run check:seo    # valida el SEO generado
npm run assets       # regenera PNG/ICO/OG (Windows)
npm run lint         # oxlint
```

## SEO

El build renderiza la app React a HTML estático para ambos idiomas, de modo que
los rastreadores y las redes sociales reciben el contenido completo sin ejecutar
JavaScript.

- Inglés en `/`, español en `/es/`; canonical, `hreflang` (`en`, `es`,
  `x-default`) y `og:locale` localizados por página.
- Open Graph y Twitter Cards con imágenes localizadas de 1200×630:
  `og-image.png` (inglés) y `og-image-es.png` (español).
- JSON-LD: `WebSite`, `WebApplication`, `Person`, `HowTo` y `FAQPage`, generados
  siempre desde las traducciones activas.
- `robots.txt`, `sitemap.xml`, `site.webmanifest`, `browserconfig.xml`, iconos
  SVG, PNG e ICO.
- Contenido visible de apoyo: explicación, pasos de uso, tabla de unidades,
  preguntas frecuentes e información del autor.
- `scripts/prerender.mjs` inyecta el resultado de `renderToString` en
  `dist/index.html` y `dist/es/index.html`.
- `scripts/generate-assets.ps1` regenera los PNG/ICO en Windows.
- `scripts/check-seo.mjs` valida las páginas generadas tras el build.
- `vercel.json` fija el build, redirige `/es` → `/es/` y añade caché y cabeceras
  de seguridad.

> La verificación de Search Console no está incluida: añade tu propio
> `<meta name="google-site-verification">` cuando lo tengas.

## Cómo se calcula el tamaño

GitHub expone el campo `size` en **kilobytes** en:

```
GET https://api.github.com/repos/{owner}/{repo}
```

La app muestra ese valor directamente y lo convierte usando base 1024:

```
MB = KB / 1024
GB = KB / 1024²
```

> El campo `size` es una estimación del contenido del repositorio. No incluye
> releases, paquetes ni archivos almacenados en Git LFS.

## Idiomas

La aplicación detecta el idioma automáticamente a partir de la configuración del
navegador (`navigator.languages`):

1. Usa el primer idioma soportado de la lista: `es` o `en`.
2. Si el navegador no tiene inglés ni español, muestra **inglés** por defecto.

El inglés se sirve en `/` y el español en `/es/`. El selector EN/ES de la
cabecera cambia el idioma en el momento con `history.replaceState` y mantiene la
URL sincronizada. El build pre-renderiza ambas rutas y su `<head>` localizado.

Los textos viven en `src/_locales/en.json` y `src/_locales/es.json`. Al cambiar
de idioma también se actualizan `<html lang>`, el título del documento, la meta
descripción, los metadatos Open Graph/Twitter y el bloque JSON-LD. Se reacciona
al evento `languagechange` del navegador cuando la URL no fija un idioma.

> `_locales` se usa aquí como carpeta de traducciones para la web. No se utiliza
> la API `chrome.i18n` de extensiones, que no está disponible en una página web.

## Límite de la API y token

Sin autenticación, la API de GitHub permite **60 peticiones por hora e IP**.
Configurando un token personal sin scopes se eleva a **5.000 por hora**.

- El token se guarda **solo en `localStorage`** del navegador.
- Se envía únicamente a `api.github.com` mediante `Authorization: Bearer`.
- Puedes crearlo en
  <https://github.com/settings/tokens/new?description=Repo%20Size&scopes=>.
- El panel de Ajustes permite guardarlo, ocultarlo o eliminarlo.

## Estructura del proyecto

```
src/
├── main.jsx
├── index.css                    # Tailwind + estilos base
├── App.jsx                      # estado principal y composición
├── entry-server.jsx             # entrada renderToString para pre-render
├── _locales/
│   ├── en.json                  # traducciones inglés
│   └── es.json                  # traducciones español
├── i18n/
│   ├── context.js
│   └── I18nProvider.jsx         # detección, estado de idioma y URL
├── lib/
│   ├── github.js                # parseo, fetch, errores y formato
│   ├── i18n.js                  # detección, traducción e interpolación
│   └── seo.js                   # canonical, metadatos y JSON-LD
├── hooks/
│   ├── useTheme.js
│   ├── useLocalStorage.js
│   └── useI18n.js
└── components/
    ├── Header.jsx               # marca, selector EN/ES y tema
    ├── SearchForm.jsx
    ├── RepoResult.jsx
    ├── SizeBreakdown.jsx
    ├── ResultSkeleton.jsx
    ├── EmptyState.jsx
    ├── ErrorAlert.jsx
    ├── RecentSearches.jsx
    ├── SettingsPanel.jsx
    ├── RateLimitBadge.jsx
    ├── Seo.jsx                  # mantiene el <head> sincronizado
    ├── SeoContent.jsx           # contenido SEO/FAQ/autor
    └── icons.jsx
scripts/
├── prerender.mjs                # inyecta el HTML SSR en dist EN/ES
├── generate-assets.ps1          # assets PNG/ICO/OG
└── check-seo.mjs                # validación SEO tras el build
public/
├── robots.txt
├── sitemap.xml
├── site.webmanifest
├── browserconfig.xml
└── *.png / favicon.ico / favicon.svg
```

## Seguridad

El token nunca se incluye en la URL ni se envía a un backend propio. Al ser una
aplicación 100 % cliente, cualquiera con acceso al navegador podría leerlo desde
`localStorage`; usa un token sin permisos y elimínalo cuando no lo necesites.

## Accesibilidad

- Etiquetas de formulario, `aria-invalid`/`aria-describedby` para la validación.
- Región `aria-live` para anunciar resultados y errores.
- Enlace "Saltar al contenido", focus visible y contraste en ambos temas.



### 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 👨‍💻 Author / Autor

**Diego Ivan Perea Montealegre**

- GitHub: [@diegoperea20](https://github.com/diegoperea20)

---

Created by [Diego Ivan Perea Montealegre](https://github.com/diegoperea20)