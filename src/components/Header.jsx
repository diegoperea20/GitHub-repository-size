import { useI18n } from '../hooks/useI18n'
import { GitHubIcon, MoonIcon, SunIcon } from './icons'

export default function Header({ isDark, onToggleTheme }) {
  const { t } = useI18n()
  const themeLabel = isDark ? t('header.themeToLight') : t('header.themeToDark')

  return (
    <header className="flex items-center justify-between gap-4">
      <div className="flex items-center gap-3">
        <a
          href="https://github.com/diegoperea20/GitHub-repository-size"
          target="_blank"
          rel="noreferrer"
          aria-label={t('header.githubProfile')}
          title={t('header.githubProfile')}
          className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-slate-900 text-white shadow-sm ring-1 ring-slate-900/10 transition hover:bg-slate-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 dark:bg-white dark:text-slate-900 dark:ring-white/20 dark:hover:bg-slate-200"
        >
          <GitHubIcon className="size-5" />
        </a>
        <div className="min-w-0">
          <p className="text-sm font-semibold tracking-tight text-slate-900 dark:text-white">
            {t('header.brand')}
          </p>
          <p className="truncate text-xs text-slate-500 dark:text-slate-400">
            {t('header.tagline')}
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={onToggleTheme}
        aria-label={themeLabel}
        title={themeLabel}
        className="flex size-10 items-center justify-center rounded-xl border border-slate-200 bg-white/80 text-slate-600 shadow-sm backdrop-blur transition hover:bg-white hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 dark:border-slate-700 dark:bg-slate-900/70 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
      >
        {isDark ? (
          <SunIcon className="size-5" />
        ) : (
          <MoonIcon className="size-5" />
        )}
      </button>
    </header>
  )
}
