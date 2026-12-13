import { useI18n } from '../hooks/useI18n'
import { formatDateTime } from '../lib/github'
import { AlertIcon, ClockIcon, ExternalLinkIcon, KeyIcon } from './icons'

const KNOWN_KINDS = [
  'not-found',
  'rate-limit',
  'unauthorized',
  'forbidden',
  'blocked',
  'network',
  'timeout',
  'server',
  'unknown',
]

const TONE_BY_KIND = {
  'not-found': 'amber',
  'rate-limit': 'rose',
  unauthorized: 'rose',
  forbidden: 'amber',
  blocked: 'amber',
  network: 'rose',
  timeout: 'amber',
  server: 'amber',
  unknown: 'rose',
}

const TONES = {
  rose: {
    wrapper:
      'border-rose-200 bg-rose-50/80 text-rose-900 dark:border-rose-500/20 dark:bg-rose-500/10 dark:text-rose-100',
    icon: 'bg-rose-100 text-rose-600 dark:bg-rose-500/15 dark:text-rose-300',
    title: 'text-rose-900 dark:text-rose-100',
    body: 'text-rose-700/90 dark:text-rose-200/80',
  },
  amber: {
    wrapper:
      'border-amber-200 bg-amber-50/80 text-amber-900 dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-100',
    icon: 'bg-amber-100 text-amber-600 dark:bg-amber-500/15 dark:text-amber-300',
    title: 'text-amber-900 dark:text-amber-100',
    body: 'text-amber-800/90 dark:text-amber-200/80',
  },
}

function resolveKind(kind) {
  return KNOWN_KINDS.includes(kind) ? kind : 'unknown'
}

export default function ErrorAlert({ error, onRetry }) {
  const { t, locale } = useI18n()
  const kind = resolveKind(error.kind)
  const tone = TONES[TONE_BY_KIND[kind]] ?? TONES.rose
  const message = error.messageKey
    ? t(error.messageKey, error.params)
    : error.message
  const resetLabel =
    kind === 'rate-limit' && error.resetAt
      ? formatDateTime(error.resetAt, locale)
      : null

  return (
    <div
      role="alert"
      className={`rounded-2xl border p-4 shadow-sm sm:p-5 ${tone.wrapper}`}
    >
      <div className="flex gap-3">
        <span
          className={`flex size-9 shrink-0 items-center justify-center rounded-xl ${tone.icon}`}
        >
          <AlertIcon className="size-5" />
        </span>

        <div className="min-w-0 flex-1">
          <h2 className={`text-sm font-semibold ${tone.title}`}>
            {t(`errors.${kind}.title`)}
          </h2>
          <p className={`mt-1 text-sm leading-relaxed ${tone.body}`}>
            {message}
          </p>
          <p className={`mt-1.5 text-xs leading-relaxed ${tone.body}`}>
            {t(`errors.${kind}.hint`)}
          </p>

          {resetLabel ? (
            <p
              className={`mt-2 inline-flex items-center gap-1.5 text-xs font-medium ${tone.body}`}
            >
              <ClockIcon className="size-3.5" />
              {t('errors.rate-limit.reset', { date: resetLabel })}
            </p>
          ) : null}

          {kind === 'rate-limit' ? (
            <p className={`mt-2 inline-flex items-center gap-1.5 text-xs ${tone.body}`}>
              <KeyIcon className="size-3.5" />
              <a
                href="https://github.com/settings/tokens"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 font-semibold underline decoration-current/30 underline-offset-2 hover:decoration-current"
              >
                {t('errors.rate-limit.createToken')}
                <ExternalLinkIcon className="size-3" />
              </a>
            </p>
          ) : null}

          {onRetry ? (
            <button
              type="button"
              onClick={onRetry}
              className="mt-3 inline-flex h-9 items-center justify-center rounded-lg border border-current/20 bg-white/70 px-3 text-xs font-semibold transition hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current dark:bg-slate-900/40 dark:hover:bg-slate-900/70"
            >
              {t('common.retry')}
            </button>
          ) : null}
        </div>
      </div>
    </div>
  )
}
