import { useId } from 'react'
import { useI18n } from '../hooks/useI18n'
import { SearchIcon, SpinnerIcon, XIcon } from './icons'

const EXAMPLES = [
  'diegoperea20/OpenJustDance',
  'vitejs/vite',
  'facebook/react',
]

export default function SearchForm({
  value,
  onChange,
  onSubmit,
  loading,
  validationMessage,
}) {
  const inputId = useId()
  const errorId = useId()
  const { t } = useI18n()

  const handleSubmit = (event) => {
    event.preventDefault()
    onSubmit(value)
  }

  const handleExample = (example) => {
    onChange(example)
    onSubmit(example)
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="rounded-2xl border border-slate-200/80 bg-white/80 p-3 shadow-lg shadow-slate-900/5 backdrop-blur-xl sm:p-4 dark:border-slate-800 dark:bg-slate-900/60 dark:shadow-black/20"
    >
      <label htmlFor={inputId} className="sr-only">
        {t('search.label')}
      </label>

      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative min-w-0 flex-1">
          <SearchIcon className="pointer-events-none absolute top-1/2 left-3.5 size-5 -translate-y-1/2 text-slate-400 dark:text-slate-500" />
          <input
            id={inputId}
            name="repository"
            type="text"
            inputMode="url"
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            value={value}
            onChange={(event) => onChange(event.target.value)}
            placeholder={t('search.placeholder')}
            aria-invalid={validationMessage ? 'true' : undefined}
            aria-describedby={validationMessage ? errorId : undefined}
            className="h-12 w-full rounded-xl border border-slate-200 bg-white pr-10 pl-11 text-base text-slate-900 shadow-sm transition outline-none placeholder:text-slate-400 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-500/10 dark:border-slate-700 dark:bg-slate-950/60 dark:text-white dark:placeholder:text-slate-500 dark:focus:border-indigo-500"
          />

          {value ? (
            <button
              type="button"
              onClick={() => onChange('')}
              aria-label={t('search.clear')}
              className="absolute top-1/2 right-2.5 flex size-7 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 dark:hover:bg-slate-800 dark:hover:text-slate-200"
            >
              <XIcon />
            </button>
          ) : null}
        </div>

        <button
          type="submit"
          className="inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 text-sm font-semibold text-white shadow-md shadow-indigo-600/20 transition hover:bg-indigo-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 active:scale-[0.99] disabled:cursor-progress disabled:opacity-80"
        >
          {loading ? (
            <SpinnerIcon className="size-4" />
          ) : (
            <SearchIcon className="size-4" />
          )}
          <span>
            {loading ? t('search.loading') : t('search.submit')}
          </span>
        </button>
      </div>

      {validationMessage ? (
        <p
          id={errorId}
          role="alert"
          className="mt-2.5 px-1 text-sm font-medium text-rose-600 dark:text-rose-400"
        >
          {validationMessage}
        </p>
      ) : null}

      <div className="mt-3 flex flex-wrap items-center gap-2 px-1">
        <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
          {t('search.examples')}
        </span>
        {EXAMPLES.map((example) => (
          <button
            key={example}
            type="button"
            onClick={() => handleExample(example)}
            className="rounded-full border border-slate-200 bg-white/60 px-2.5 py-1 font-mono text-[11px] text-slate-600 transition hover:border-indigo-300 hover:text-indigo-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 dark:border-slate-700 dark:bg-slate-800/50 dark:text-slate-300 dark:hover:border-indigo-500/60 dark:hover:text-indigo-300"
          >
            {example}
          </button>
        ))}
      </div>
    </form>
  )
}
