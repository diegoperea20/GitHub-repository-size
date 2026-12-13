import { useI18n } from '../hooks/useI18n'
import { formatDateTime, formatInteger } from '../lib/github'
import { ClockIcon } from './icons'

const TONES = {
  emerald:
    'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-300',
  amber:
    'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-300',
  rose: 'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-500/20 dark:bg-rose-500/10 dark:text-rose-300',
  slate:
    'border-slate-200 bg-white/60 text-slate-500 dark:border-slate-700 dark:bg-slate-900/50 dark:text-slate-400',
}

export default function RateLimitBadge({ rateLimit, hasToken }) {
  const { t, locale } = useI18n()

  if (!rateLimit) {
    return (
      <span
        className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium ${TONES.slate}`}
      >
        {t('rateLimit.noData')}
      </span>
    )
  }

  const remaining = rateLimit.remaining
  const tone =
    remaining === 0
      ? TONES.rose
      : typeof remaining === 'number' && remaining <= 10
        ? TONES.amber
        : TONES.emerald

  const remainingLabel = remaining === null ? '—' : formatInteger(remaining, locale)
  const limitLabel =
    rateLimit.limit === null ? null : formatInteger(rateLimit.limit, locale)

  const label = limitLabel
    ? t('rateLimit.remaining', {
        remaining: remainingLabel,
        limit: limitLabel,
      })
    : t('rateLimit.remainingNoLimit', { remaining: remainingLabel })

  const resetLabel = rateLimit.resetAt
    ? formatDateTime(rateLimit.resetAt, locale)
    : null

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span
        className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium ${tone}`}
      >
        <span
          className={`size-1.5 rounded-full ${
            remaining === 0
              ? 'bg-rose-500'
              : typeof remaining === 'number' && remaining <= 10
                ? 'bg-amber-500'
                : 'bg-emerald-500'
          }`}
          aria-hidden="true"
        />
        {label}
        {hasToken ? ` · ${t('rateLimit.withToken')}` : ''}
      </span>

      {resetLabel ? (
        <span className="inline-flex items-center gap-1 text-[11px] text-slate-400 dark:text-slate-500">
          <ClockIcon className="size-3" />
          {t('rateLimit.reset', { date: resetLabel })}
        </span>
      ) : null}
    </div>
  )
}
