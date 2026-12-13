import { useI18n } from '../hooks/useI18n'
import { formatSize } from '../lib/github'
import { ClockIcon, TrashIcon } from './icons'

function safeEntries(items) {
  if (!Array.isArray(items)) {
    return []
  }

  return items.filter(
    (item) => item && typeof item.fullName === 'string' && item.fullName,
  )
}

export default function RecentSearches({ items, onSelect, onClear }) {
  const { t, locale } = useI18n()
  const entries = safeEntries(items)

  return (
    <section
      aria-labelledby="recent-heading"
      className="rounded-2xl border border-slate-200/80 bg-white/70 p-4 shadow-sm backdrop-blur sm:p-5 dark:border-slate-800 dark:bg-slate-900/50"
    >
      <div className="flex items-center justify-between gap-3">
        <h2
          id="recent-heading"
          className="flex items-center gap-1.5 text-xs font-semibold tracking-[0.14em] text-slate-500 uppercase dark:text-slate-400"
        >
          <ClockIcon className="size-3.5" />
          {t('recent.heading')}
        </h2>

        {entries.length > 0 ? (
          <button
            type="button"
            onClick={onClear}
            className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-slate-500 transition hover:bg-slate-100 hover:text-rose-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-rose-400"
          >
            <TrashIcon className="size-3.5" />
            {t('recent.clear')}
          </button>
        ) : null}
      </div>

      {entries.length === 0 ? (
        <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">
          {t('recent.empty')}
        </p>
      ) : (
        <ul className="mt-3 space-y-1.5">
          {entries.map((entry) => {
            const sizeLabel = formatSize(entry.sizeKb, locale).primaryLabel

            return (
              <li key={entry.fullName}>
                <button
                  type="button"
                  onClick={() => onSelect(entry.fullName)}
                  className="group flex w-full items-center justify-between gap-3 rounded-xl px-2.5 py-2 text-left transition hover:bg-slate-100/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 dark:hover:bg-slate-800/60"
                >
                  <span className="truncate font-mono text-xs text-slate-700 group-hover:text-indigo-600 dark:text-slate-300 dark:group-hover:text-indigo-300">
                    {entry.fullName}
                  </span>
                  <span className="shrink-0 rounded-full bg-slate-100 px-2 py-0.5 font-mono text-[10px] font-semibold text-slate-500 dark:bg-slate-800 dark:text-slate-300">
                    {sizeLabel}
                  </span>
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}
