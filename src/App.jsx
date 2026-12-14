import { useCallback, useEffect, useRef, useState } from 'react'
import EmptyState from './components/EmptyState'
import ErrorAlert from './components/ErrorAlert'
import Header from './components/Header'
import RateLimitBadge from './components/RateLimitBadge'
import RecentSearches from './components/RecentSearches'
import RepoResult from './components/RepoResult'
import ResultSkeleton from './components/ResultSkeleton'
import Seo from './components/Seo'
import SeoContent from './components/SeoContent'
import SearchForm from './components/SearchForm'
import SettingsPanel from './components/SettingsPanel'
import { useI18n } from './hooks/useI18n'
import { useLocalStorage } from './hooks/useLocalStorage'
import { useTheme } from './hooks/useTheme'
import {
  fetchRepoSize,
  GitHubError,
  parseRepoInput,
} from './lib/github'
import { translateError } from './lib/i18n'

const TOKEN_KEY = 'gh-size:token'
const HISTORY_KEY = 'gh-size:history'
const HISTORY_LIMIT = 8

function App() {
  const { t } = useI18n()
  const { isDark, toggleTheme } = useTheme()
  const [token, setToken] = useLocalStorage(TOKEN_KEY, '')
  const [history, setHistory] = useLocalStorage(HISTORY_KEY, [])

  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('idle')
  const [result, setResult] = useState(null)
  const [error, setError] = useState(null)
  const [rateLimit, setRateLimit] = useState(null)

  const requestRef = useRef(null)

  useEffect(() => {
    return () => {
      requestRef.current?.abort()
    }
  }, [])

  const runSearch = useCallback(
    async (rawInput) => {
      const parsed = parseRepoInput(rawInput)
      requestRef.current?.abort()

      if (!parsed.ok) {
        setStatus('error')
        setError(parsed.error)
        setResult(null)
        return
      }

      const controller = new AbortController()
      requestRef.current = controller
      setQuery(parsed.fullName)
      setStatus('loading')
      setError(null)
      setResult(null)

      try {
        const data = await fetchRepoSize({
          owner: parsed.owner,
          repo: parsed.repo,
          token: token.trim(),
          signal: controller.signal,
        })

        if (controller.signal.aborted) {
          return
        }

        setResult(data.repo)
        setStatus('success')

        if (data.rateLimit) {
          setRateLimit(data.rateLimit)
        }

        setHistory((currentHistory) => {
          const entry = {
            fullName: data.repo.fullName,
            sizeKb: data.repo.sizeKb,
            searchedAt: new Date().toISOString(),
          }

          const clean = Array.isArray(currentHistory)
            ? currentHistory.filter(
                (item) =>
                  item?.fullName?.toLowerCase() !==
                  entry.fullName.toLowerCase(),
              )
            : []

          return [entry, ...clean].slice(0, HISTORY_LIMIT)
        })
      } catch (caught) {
        if (controller.signal.aborted) {
          return
        }

        if (caught instanceof GitHubError) {
          setError(caught)
          setStatus('error')

          if (caught.rateLimit) {
            setRateLimit(caught.rateLimit)
          }
        } else {
          setError(new GitHubError('unknown', 'errors.unknown.message'))
          setStatus('error')
        }
      } finally {
        if (requestRef.current === controller) {
          requestRef.current = null
        }
      }
    },
    [setHistory, token],
  )

  const retry = useCallback(() => {
    runSearch(query)
  }, [query, runSearch])

  const showEmptyState =
    status === 'idle' || (status === 'error' && error?.kind === 'invalid')

  return (
    <div className="relative flex min-h-dvh flex-col overflow-x-hidden">
      <Seo />
      <a
        href="#contenido"
        className="sr-only z-50 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white focus:not-sr-only focus:fixed focus:top-4 focus:left-4"
      >
        {t('app.skipToContent')}
      </a>

      <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col px-4 pt-5 pb-8 sm:px-6 sm:pt-6 lg:px-8">
        <Header isDark={isDark} onToggleTheme={toggleTheme} />

        <main id="contenido" className="flex-1">
          <section className="mx-auto mt-10 max-w-2xl text-center sm:mt-14">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200/70 bg-indigo-50/80 px-3 py-1 text-[11px] font-semibold tracking-wide text-indigo-700 uppercase dark:border-indigo-500/20 dark:bg-indigo-500/10 dark:text-indigo-300">
              <span className="size-1.5 rounded-full bg-indigo-500" />
              {t('app.badge')}
            </span>

            <h1 className="mt-4 text-balance text-3xl font-bold tracking-tight text-slate-900 sm:text-5xl dark:text-white">
              {t('app.title')}
            </h1>

            <p className="mx-auto mt-3 max-w-xl text-balance text-sm leading-relaxed text-slate-500 sm:text-base dark:text-slate-400">
              {t('app.subtitle')}
            </p>
          </section>

          <div className="mx-auto mt-7 max-w-3xl sm:mt-9">
            <SearchForm
              value={query}
              onChange={setQuery}
              onSubmit={runSearch}
              loading={status === 'loading'}
              validationMessage={
                error?.kind === 'invalid' ? translateError(error, t) : null
              }
            />
          </div>

          <div
            aria-live="polite"
            aria-busy={status === 'loading'}
            className="mx-auto mt-6 max-w-3xl sm:mt-8"
          >
            {status === 'loading' ? <ResultSkeleton /> : null}

            {status === 'error' && error && error.kind !== 'invalid' ? (
              <ErrorAlert error={error} onRetry={retry} />
            ) : null}

            {status === 'success' && result ? (
              <RepoResult repo={result} />
            ) : null}

            {showEmptyState ? <EmptyState /> : null}
          </div>

          <div className="mx-auto mt-8 grid max-w-3xl gap-4 md:grid-cols-2">
            <RecentSearches
              items={history}
              onSelect={runSearch}
              onClear={() => setHistory([])}
            />
            <SettingsPanel
              token={token}
              onSaveToken={setToken}
              onClearToken={() => setToken('')}
            />
          </div>

          <SeoContent />
        </main>

        <footer className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-slate-200/70 pt-5 sm:flex-row sm:items-center dark:border-slate-800">
          <div className="flex flex-col items-center gap-1 sm:items-start">
            <p className="text-center text-[11px] leading-relaxed text-slate-400 sm:text-left dark:text-slate-500">
              {t('app.footer')}
            </p>
            <p className="text-center text-[11px] leading-relaxed text-slate-400 sm:text-left dark:text-slate-500">
              {t('app.creditPrefix')}{' '}
              <a
                href="https://github.com/diegoperea20"
                target="_blank"
                rel="noreferrer"
                className="font-medium text-slate-500 underline decoration-slate-300 underline-offset-2 transition hover:text-indigo-600 hover:decoration-indigo-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 dark:text-slate-400 dark:decoration-slate-600 dark:hover:text-indigo-300 dark:hover:decoration-indigo-400"
              >
                Diego Ivan Perea Montealegre
              </a>
            </p>
          </div>
          <RateLimitBadge rateLimit={rateLimit} hasToken={Boolean(token)} />
        </footer>
      </div>
    </div>
  )
}

export default App
