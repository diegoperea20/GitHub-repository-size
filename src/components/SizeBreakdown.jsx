import { useI18n } from '../hooks/useI18n'
import { formatInteger } from '../lib/github'

const GB_IN_KB = 1024 * 1024

function scalePercent(sizeKb) {
  if (!Number.isFinite(sizeKb) || sizeKb <= 0) {
    return 1
  }

  const percent = (Math.log10(sizeKb + 1) / Math.log10(GB_IN_KB)) * 100

  return Math.min(100, Math.max(1.5, percent))
}

export default function SizeBreakdown({ size, sizeKb }) {
  const { t, locale } = useI18n()

  const rows = [
    {
      label: t('result.breakdown.reported'),
      value: `${formatInteger(size.kb, locale)} KB`,
      hint: t('result.breakdown.reportedHint'),
    },
    {
      label: t('result.breakdown.megabytes'),
      value: size.mbLabel,
      hint: t('result.breakdown.megabytesHint'),
    },
    {
      label: t('result.breakdown.gigabytes'),
      value: size.gbLabel,
      hint: t('result.breakdown.gigabytesHint'),
    },
    {
      label: t('result.breakdown.bytes'),
      value: `${formatInteger(size.bytes, locale)} bytes`,
      hint: t('result.breakdown.bytesHint'),
    },
  ]

  return (
    <div>
      <h3 className="text-xs font-semibold tracking-[0.14em] text-slate-500 uppercase dark:text-slate-400">
        {t('result.breakdownHeading')}
      </h3>

      <dl className="mt-3 space-y-1.5">
        {rows.map((row) => (
          <div
            key={row.label}
            className="flex items-baseline justify-between gap-3 rounded-lg px-2.5 py-1.5 odd:bg-slate-50/80 dark:odd:bg-slate-950/40"
          >
            <dt className="text-xs text-slate-500 dark:text-slate-400">
              {row.label}
              <span className="ml-1 text-[10px] text-slate-400 dark:text-slate-500">
                ({row.hint})
              </span>
            </dt>
            <dd className="font-mono text-xs font-semibold text-slate-800 dark:text-slate-100">
              {row.value}
            </dd>
          </div>
        ))}
      </dl>

      <div className="mt-4">
        <div className="flex items-center justify-between text-[10px] font-medium tracking-wide text-slate-400 uppercase dark:text-slate-500">
          <span>1 KB</span>
          <span>1 MB</span>
          <span>1 GB</span>
        </div>
        <div
          className="mt-1 h-2.5 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800"
          role="img"
          aria-label={t('result.breakdown.scaleAria', {
            size: size.primaryLabel,
          })}
        >
          <div
            className="h-full rounded-full bg-gradient-to-r from-indigo-500 via-violet-500 to-sky-400 transition-[width] duration-700 ease-out"
            style={{ width: `${scalePercent(sizeKb)}%` }}
          />
        </div>
        <p className="mt-1.5 text-[10px] text-slate-400 dark:text-slate-500">
          {t('result.breakdown.scaleNote')}
        </p>
      </div>
    </div>
  )
}
