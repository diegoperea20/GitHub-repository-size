import { useEffect, useRef, useState } from 'react'
import { useI18n } from '../hooks/useI18n'
import { formatDate, formatInteger, formatSize } from '../lib/github'
import {
  ArchiveIcon,
  BranchIcon,
  CheckIcon,
  ClockIcon,
  CodeIcon,
  CopyIcon,
  ExternalLinkIcon,
  ForkIcon,
  StarIcon,
} from './icons'
import SizeBreakdown from './SizeBreakdown'

async function copyText(text) {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text)
    return
  }

  const textarea = document.createElement('textarea')
  textarea.value = text
  textarea.setAttribute('readonly', '')
  textarea.style.position = 'fixed'
  textarea.style.opacity = '0'
  document.body.appendChild(textarea)
  textarea.select()
  document.execCommand('copy')
  document.body.removeChild(textarea)
}

function StatItem({ icon: Icon, label, value }) {
  return (
    <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 px-3 py-2.5 dark:border-slate-800 dark:bg-slate-950/40">
      <dt className="flex items-center gap-1.5 text-[11px] font-medium tracking-wide text-slate-500 uppercase dark:text-slate-400">
        <Icon className="size-3.5" />
        {label}
      </dt>
      <dd className="mt-0.5 truncate text-sm font-semibold text-slate-900 dark:text-white">
        {value}
      </dd>
    </div>
  )
}

export default function RepoResult({ repo }) {
  const { t, locale } = useI18n()
  const size = formatSize(repo.sizeKb, locale)
  const [copied, setCopied] = useState(false)
  const timeoutRef = useRef(null)

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        window.clearTimeout(timeoutRef.current)
      }
    }
  }, [])

  const handleCopy = async () => {
    const summary = t('result.copySummary', {
      name: repo.fullName,
      size: size.primaryLabel,
      reported: size.reportedLabel,
    })

    try {
      await copyText(summary)
      setCopied(true)

      if (timeoutRef.current) {
        window.clearTimeout(timeoutRef.current)
      }

      timeoutRef.current = window.setTimeout(() => setCopied(false), 2000)
    } catch {
      setCopied(false)
    }
  }

  const pushedAt = formatDate(repo.pushedAt, locale)

  return (
    <article className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl shadow-slate-900/5 dark:border-slate-800 dark:bg-slate-900/70 dark:shadow-black/25">
      <div className="border-b border-slate-100 p-5 sm:p-6 dark:border-slate-800">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <a
              href={repo.htmlUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex max-w-full items-center gap-1.5 font-mono text-sm font-semibold text-indigo-600 transition hover:text-indigo-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 dark:text-indigo-300 dark:hover:text-indigo-200"
            >
              <span className="truncate">{repo.fullName}</span>
              <ExternalLinkIcon className="size-3.5 shrink-0" />
            </a>

            {repo.description ? (
              <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {repo.description}
              </p>
            ) : (
              <p className="mt-1 text-sm text-slate-400 italic dark:text-slate-500">
                {t('result.noDescription')}
              </p>
            )}
          </div>

          <div className="flex flex-wrap gap-1.5">
            {repo.language ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-medium text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-300">
                <CodeIcon className="size-3.5" />
                {repo.language}
              </span>
            ) : null}

            {repo.defaultBranch ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 font-mono text-xs font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                <BranchIcon className="size-3.5" />
                {repo.defaultBranch}
              </span>
            ) : null}

            {repo.isArchived ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-700 dark:bg-amber-500/10 dark:text-amber-300">
                <ArchiveIcon className="size-3.5" />
                {t('result.archived')}
              </span>
            ) : null}
          </div>
        </div>

        <div className="mt-5 rounded-2xl bg-gradient-to-br from-indigo-50 via-white to-sky-50 p-5 ring-1 ring-indigo-100/70 sm:p-6 dark:from-indigo-950/40 dark:via-slate-900 dark:to-sky-950/30 dark:ring-indigo-500/10">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-[11px] font-semibold tracking-[0.14em] text-slate-500 uppercase dark:text-slate-400">
                {t('result.sizeHeading')}
              </p>
              <p className="mt-1 flex flex-wrap items-baseline gap-x-2 gap-y-1">
                <span className="text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl dark:text-white">
                  {size.primaryValueLabel}
                </span>
                <span className="text-lg font-semibold text-indigo-600 dark:text-indigo-300">
                  {size.primaryUnit}
                </span>
              </p>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                {t('result.reported')}{' '}
                <strong className="font-semibold text-slate-900 dark:text-white">
                  {size.reportedLabel}
                </strong>
              </p>
            </div>

            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white/80 px-3 text-xs font-semibold text-slate-600 shadow-sm transition hover:bg-white hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 dark:border-slate-700 dark:bg-slate-900/70 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
            >
              {copied ? (
                <>
                  <CheckIcon className="size-3.5 text-emerald-500" />
                  {t('result.copied')}
                </>
              ) : (
                <>
                  <CopyIcon className="size-3.5" />
                  {t('result.copy')}
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      <div className="grid gap-6 p-5 sm:p-6 md:grid-cols-2 md:gap-8">
        <SizeBreakdown size={size} sizeKb={repo.sizeKb} />

        <div>
          <h3 className="text-xs font-semibold tracking-[0.14em] text-slate-500 uppercase dark:text-slate-400">
            {t('result.dataHeading')}
          </h3>

          <dl className="mt-3 grid grid-cols-2 gap-2.5">
            <StatItem
              icon={StarIcon}
              label={t('result.stars')}
              value={formatInteger(repo.stars, locale)}
            />
            <StatItem
              icon={ForkIcon}
              label={t('result.forks')}
              value={formatInteger(repo.forks, locale)}
            />
            <StatItem
              icon={CodeIcon}
              label={t('result.language')}
              value={repo.language ?? t('result.notDetected')}
            />
            <StatItem
              icon={BranchIcon}
              label={t('result.branch')}
              value={repo.defaultBranch || '—'}
            />
          </dl>

          {pushedAt ? (
            <p className="mt-3 flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
              <ClockIcon className="size-3.5" />
              {t('result.lastPush', { date: pushedAt })}
            </p>
          ) : null}
        </div>
      </div>

      <p className="border-t border-slate-100 bg-slate-50/60 px-5 py-3 text-xs leading-relaxed text-slate-500 sm:px-6 dark:border-slate-800 dark:bg-slate-950/30 dark:text-slate-400">
        {t('result.note')}
      </p>
    </article>
  )
}
