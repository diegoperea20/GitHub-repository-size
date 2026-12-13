import { useI18n } from '../hooks/useI18n'
import { CodeIcon, GitHubIcon, SearchIcon } from './icons'

const STEPS = [
  { icon: SearchIcon, key: 'paste' },
  { icon: GitHubIcon, key: 'api' },
  { icon: CodeIcon, key: 'convert' },
]

export default function EmptyState() {
  const { t } = useI18n()

  return (
    <div className="rounded-3xl border border-dashed border-slate-300 bg-white/50 p-6 text-center backdrop-blur sm:p-8 dark:border-slate-700 dark:bg-slate-900/40">
      <div className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-300">
        <GitHubIcon className="size-6" />
      </div>
      <p className="mt-4 text-base font-semibold text-slate-900 dark:text-white">
        {t('empty.title')}
      </p>
      <p className="mx-auto mt-1 max-w-md text-sm text-slate-500 dark:text-slate-400">
        {t('empty.description')}
      </p>

      <div className="mt-6 grid gap-3 text-left sm:grid-cols-3">
        {STEPS.map(({ icon: Icon, key }, index) => (
          <div
            key={key}
            className="rounded-2xl border border-slate-200/80 bg-white/70 p-4 dark:border-slate-800 dark:bg-slate-900/60"
          >
            <div className="flex items-center gap-2">
              <span className="flex size-7 items-center justify-center rounded-lg bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                <Icon className="size-3.5" />
              </span>
              <span className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase dark:text-slate-500">
                {t('empty.step', { number: index + 1 })}
              </span>
            </div>
            <p className="mt-2 text-sm font-semibold text-slate-900 dark:text-white">
              {t(`empty.steps.${key}.title`)}
            </p>
            <p className="mt-0.5 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
              {t(`empty.steps.${key}.description`)}
            </p>
          </div>
        ))}
      </div>
    </div>
  )
}
