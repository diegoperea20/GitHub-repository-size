import { useEffect, useRef, useState } from 'react'
import { useI18n } from '../hooks/useI18n'
import {
  CheckIcon,
  ChevronDownIcon,
  ExternalLinkIcon,
  EyeIcon,
  EyeOffIcon,
  KeyIcon,
  TrashIcon,
} from './icons'

export default function SettingsPanel({
  token,
  onSaveToken,
  onClearToken,
}) {
  const { t } = useI18n()
  const [open, setOpen] = useState(false)
  const [draft, setDraft] = useState(token ?? '')
  const [showToken, setShowToken] = useState(false)
  const [justSaved, setJustSaved] = useState(false)
  const timeoutRef = useRef(null)

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        window.clearTimeout(timeoutRef.current)
      }
    }
  }, [])

  const handleSubmit = (event) => {
    event.preventDefault()
    const nextToken = draft.trim()
    onSaveToken(nextToken)
    setDraft(nextToken)
    setJustSaved(true)

    if (timeoutRef.current) {
      window.clearTimeout(timeoutRef.current)
    }

    timeoutRef.current = window.setTimeout(() => setJustSaved(false), 2000)
  }

  const handleClear = () => {
    onClearToken()
    setDraft('')
    setJustSaved(false)
  }

  const active = Boolean(token)

  return (
    <section
      aria-labelledby="settings-heading"
      className="rounded-2xl border border-slate-200/80 bg-white/70 p-4 shadow-sm backdrop-blur sm:p-5 dark:border-slate-800 dark:bg-slate-900/50"
    >
      <button
        type="button"
        onClick={() => setOpen((current) => !current)}
        aria-expanded={open}
        aria-controls="settings-content"
        className="flex w-full items-center justify-between gap-3 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500"
      >
        <span
          id="settings-heading"
          className="flex items-center gap-1.5 text-xs font-semibold tracking-[0.14em] text-slate-500 uppercase dark:text-slate-400"
        >
          <KeyIcon className="size-3.5" />
          {t('settings.heading')}
        </span>

        <span className="flex items-center gap-2">
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
              active
                ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300'
                : 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
            }`}
          >
            {active ? t('settings.active') : t('settings.inactive')}
          </span>
          <ChevronDownIcon
            className={`size-4 text-slate-400 transition-transform ${open ? 'rotate-180' : ''}`}
          />
        </span>
      </button>

      {open ? (
        <div id="settings-content" className="mt-4">
          <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">
            {t('settings.description')}{' '}
            <code className="font-mono">api.github.com</code>.
          </p>

          <form onSubmit={handleSubmit} className="mt-3 flex flex-col gap-2 sm:flex-row">
            <label htmlFor="github-token" className="sr-only">
              {t('settings.tokenLabel')}
            </label>
            <div className="relative min-w-0 flex-1">
              <input
                id="github-token"
                name="token"
                type={showToken ? 'text' : 'password'}
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                autoComplete="off"
                spellCheck={false}
                placeholder={t('settings.placeholder')}
                className="h-10 w-full rounded-xl border border-slate-200 bg-white pr-10 pl-3 font-mono text-xs text-slate-900 transition outline-none placeholder:text-slate-400 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-500/10 dark:border-slate-700 dark:bg-slate-950/60 dark:text-white dark:placeholder:text-slate-500"
              />
              <button
                type="button"
                onClick={() => setShowToken((current) => !current)}
                aria-label={
                  showToken ? t('settings.hide') : t('settings.show')
                }
                className="absolute top-1/2 right-2 flex size-7 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 dark:hover:bg-slate-800 dark:hover:text-slate-200"
              >
                {showToken ? (
                  <EyeOffIcon className="size-4" />
                ) : (
                  <EyeIcon className="size-4" />
                )}
              </button>
            </div>

            <div className="flex gap-2">
              <button
                type="submit"
                className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-3 text-xs font-semibold text-white transition hover:bg-slate-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 sm:flex-none dark:bg-white dark:text-slate-900 dark:hover:bg-slate-200"
              >
                {justSaved ? (
                  <>
                    <CheckIcon className="size-3.5" />
                    {t('settings.saved')}
                  </>
                ) : (
                  t('settings.save')
                )}
              </button>

              {active ? (
                <button
                  type="button"
                  onClick={handleClear}
                  className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border border-slate-200 px-3 text-xs font-semibold text-slate-600 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 dark:border-slate-700 dark:text-slate-300 dark:hover:border-rose-500/30 dark:hover:bg-rose-500/10 dark:hover:text-rose-300"
                >
                  <TrashIcon className="size-3.5" />
                  {t('settings.remove')}
                </button>
              ) : null}
            </div>
          </form>

          <a
            href="https://github.com/settings/tokens/new?description=Repo%20Size&scopes="
            target="_blank"
            rel="noreferrer"
            className="mt-2.5 inline-flex items-center gap-1 text-xs font-medium text-indigo-600 transition hover:text-indigo-500 dark:text-indigo-300 dark:hover:text-indigo-200"
          >
            {t('settings.create')}
            <ExternalLinkIcon className="size-3" />
          </a>
        </div>
      ) : null}
    </section>
  )
}
