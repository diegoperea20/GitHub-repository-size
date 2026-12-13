import { useI18n } from '../hooks/useI18n'

export default function ResultSkeleton() {
  const { t } = useI18n()

  return (
    <div
      role="status"
      aria-label={t('search.loading')}
      className="animate-pulse overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl shadow-slate-900/5 dark:border-slate-800 dark:bg-slate-900/70 dark:shadow-black/20"
    >
      <div className="border-b border-slate-100 p-5 sm:p-6 dark:border-slate-800">
        <div className="h-4 w-40 rounded-full bg-slate-200 dark:bg-slate-700" />
        <div className="mt-3 h-3 w-3/4 rounded-full bg-slate-100 dark:bg-slate-800" />
        <div className="mt-6 rounded-2xl bg-slate-100/80 p-5 dark:bg-slate-800/50">
          <div className="h-3 w-32 rounded-full bg-slate-200 dark:bg-slate-700" />
          <div className="mt-3 h-10 w-52 rounded-xl bg-slate-200 dark:bg-slate-700" />
          <div className="mt-3 h-3 w-44 rounded-full bg-slate-200/70 dark:bg-slate-700/70" />
        </div>
      </div>
      <div className="grid gap-6 p-5 sm:p-6 md:grid-cols-2">
        <div className="space-y-3">
          {[0, 1, 2, 3].map((row) => (
            <div
              key={row}
              className="h-4 rounded-full bg-slate-100 dark:bg-slate-800"
            />
          ))}
        </div>
        <div className="grid grid-cols-2 gap-3">
          {[0, 1, 2, 3].map((item) => (
            <div
              key={item}
              className="h-14 rounded-xl bg-slate-100 dark:bg-slate-800"
            />
          ))}
        </div>
      </div>
    </div>
  )
}
