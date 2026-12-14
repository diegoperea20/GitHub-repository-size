import { useI18n } from '../hooks/useI18n'
import { AUTHOR_GITHUB, AUTHOR_NAME, GITHUB_REPO } from '../lib/seo'

const TABLE_ROWS = [
  { unit: '1 KB', equivalent: '1,024 B' },
  { unit: '1 MB', equivalent: '1,024 KB' },
  { unit: '1 GB', equivalent: '1,024 MB' },
]

const linkClass =
  'font-medium text-indigo-600 underline decoration-indigo-300 underline-offset-2 transition hover:text-indigo-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 dark:text-indigo-300 dark:decoration-indigo-500/50 dark:hover:text-indigo-200'

const headingClass =
  'mt-8 text-xl font-bold tracking-tight text-slate-900 sm:text-2xl dark:text-white'

const paragraphClass =
  'mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300'

export default function SeoContent() {
  const { t, messages } = useI18n()
  const steps = Array.isArray(messages.seo?.steps) ? messages.seo.steps : []
  const faq = Array.isArray(messages.faq) ? messages.faq : []

  return (
    <section
      aria-labelledby="seo-about-heading"
      className="mx-auto mt-10 max-w-3xl rounded-3xl border border-slate-200/80 bg-white/70 p-6 shadow-sm backdrop-blur sm:p-8 dark:border-slate-800 dark:bg-slate-900/50"
    >
      <h2
        id="seo-about-heading"
        className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl dark:text-white"
      >
        {t('seo.aboutHeading')}
      </h2>
      <p className={paragraphClass}>{t('seo.aboutParagraph1')}</p>
      <p className={paragraphClass}>{t('seo.aboutParagraph2')}</p>

      <h2 className={headingClass}>{t('seo.howHeading')}</h2>
      <p className={paragraphClass}>{t('seo.howIntro')}</p>

      <ol className="mt-4 grid gap-3 sm:grid-cols-3">
        {steps.map((step, index) => (
          <li
            key={step.title}
            className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950/40"
          >
            <span className="flex size-7 items-center justify-center rounded-lg bg-indigo-50 text-xs font-bold text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-300">
              {index + 1}
            </span>
            <h3 className="mt-2 text-sm font-semibold text-slate-900 dark:text-white">
              {step.title}
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
              {step.description}
            </p>
          </li>
        ))}
      </ol>

      <h2 className={headingClass}>{t('seo.calcHeading')}</h2>
      <p className={paragraphClass}>{t('seo.calcParagraph1')}</p>
      <p className={paragraphClass}>{t('seo.calcParagraph2')}</p>

      <div className="mt-4 overflow-hidden rounded-2xl border border-slate-200/80 dark:border-slate-800">
        <table className="w-full border-collapse text-left text-sm">
          <caption className="sr-only">{t('seo.tableCaption')}</caption>
          <thead className="bg-slate-50 dark:bg-slate-950/60">
            <tr>
              <th
                scope="col"
                className="px-4 py-2.5 text-xs font-semibold tracking-wide text-slate-500 uppercase dark:text-slate-400"
              >
                {t('seo.tableUnit')}
              </th>
              <th
                scope="col"
                className="px-4 py-2.5 text-xs font-semibold tracking-wide text-slate-500 uppercase dark:text-slate-400"
              >
                {t('seo.tableEquivalent')}
              </th>
            </tr>
          </thead>
          <tbody>
            {TABLE_ROWS.map((row) => (
              <tr
                key={row.unit}
                className="border-t border-slate-200/80 dark:border-slate-800"
              >
                <th
                  scope="row"
                  className="px-4 py-2.5 font-mono font-semibold text-slate-900 dark:text-white"
                >
                  {row.unit}
                </th>
                <td className="px-4 py-2.5 font-mono text-slate-600 dark:text-slate-300">
                  {row.equivalent}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2 className={headingClass}>{t('seo.faqHeading')}</h2>

      <div className="mt-4 divide-y divide-slate-200/80 dark:divide-slate-800">
        {faq.map((item) => (
          <details key={item.question} className="group py-3">
            <summary className="flex cursor-pointer list-none items-start justify-between gap-3 text-sm font-semibold text-slate-900 [&::-webkit-details-marker]:hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 dark:text-white">
              <span>{item.question}</span>
              <span
                aria-hidden="true"
                className="mt-0.5 text-lg leading-none text-indigo-500 transition-transform group-open:rotate-45 dark:text-indigo-300"
              >
                +
              </span>
            </summary>
            <p className="mt-2 pr-6 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {item.answer}
            </p>
          </details>
        ))}
      </div>

      <h2 className={headingClass}>{t('seo.relatedHeading')}</h2>
      <ul className="mt-3 space-y-1.5 text-sm">
        <li>
          <a
            href="https://docs.github.com/en/rest/repos/repos#get-a-repository"
            target="_blank"
            rel="noreferrer"
            className={linkClass}
          >
            {t('seo.relatedApi')}
          </a>
        </li>
        <li>
          <a
            href="https://docs.github.com/en/repositories/working-with-files/managing-large-files/about-git-large-file-storage"
            target="_blank"
            rel="noreferrer"
            className={linkClass}
          >
            {t('seo.relatedLfs')}
          </a>
        </li>
        <li>
          <a
            href={GITHUB_REPO}
            target="_blank"
            rel="noreferrer"
            className={linkClass}
          >
            {t('seo.relatedRepo')}
          </a>
        </li>
      </ul>

      <h2 className={headingClass}>{t('seo.authorHeading')}</h2>
      <p className={paragraphClass}>
        {t('seo.authorBio')}{' '}
        <a
          href={AUTHOR_GITHUB}
          target="_blank"
          rel="author noreferrer"
          className={linkClass}
        >
          {t('seo.authorLink')}
        </a>
      </p>
      <p className="mt-2 text-xs text-slate-400 dark:text-slate-500">
        {AUTHOR_NAME}
      </p>
    </section>
  )
}
