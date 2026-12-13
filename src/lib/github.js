const API_BASE = 'https://api.github.com'
const REQUEST_TIMEOUT_MS = 10_000
const OWNER_PATTERN = /^[A-Za-z0-9](?:[A-Za-z0-9-]{0,38})$/
const REPO_PATTERN = /^[A-Za-z0-9._-]{1,100}$/

const INTL_LOCALES = {
  en: 'en-US',
  es: 'es-ES',
}

function resolveIntlLocale(locale) {
  return INTL_LOCALES[locale] ?? INTL_LOCALES.en
}

export class GitHubError extends Error {
  constructor(kind, messageKey, params = null, options = {}) {
    super(messageKey, options.cause ? { cause: options.cause } : undefined)
    this.name = 'GitHubError'
    this.kind = kind
    this.messageKey = messageKey
    this.params = params
    this.status = options.status ?? null
    this.resetAt =
      options.resetAt ?? options.rateLimit?.resetAt ?? null
    this.rateLimit = options.rateLimit ?? null
  }
}

/**
 * Acepta "owner/repo", "https://github.com/owner/repo", URLs con rutas
 * adicionales, query string, hash y sufijo .git.
 */
export function parseRepoInput(rawInput) {
  const value = String(rawInput ?? '').trim()

  if (!value) {
    return {
      ok: false,
      error: new GitHubError('invalid', 'errors.invalid.empty'),
    }
  }

  let path = value
    .replace(/^https?:\/\/api\.github\.com\/repos\//i, '')
    .replace(/^api\.github\.com\/repos\//i, '')
    .replace(/^https?:\/\/(?:www\.)?github\.com\//i, '')
    .replace(/^www\.github\.com\//i, '')
    .replace(/^github\.com\//i, '')

  path = path.split(/[?#]/)[0]
  path = path.replace(/\/+$/, '').replace(/\.git$/i, '')

  const segments = path.split('/').filter(Boolean)

  if (segments.length < 2) {
    return {
      ok: false,
      error: new GitHubError('invalid', 'errors.invalid.format'),
    }
  }

  const [owner, rawRepo] = segments
  const repo = rawRepo.replace(/\.git$/i, '')

  if (!OWNER_PATTERN.test(owner)) {
    return {
      ok: false,
      error: new GitHubError('invalid', 'errors.invalid.owner', {
        value: owner,
      }),
    }
  }

  if (!REPO_PATTERN.test(repo)) {
    return {
      ok: false,
      error: new GitHubError('invalid', 'errors.invalid.repo', {
        value: rawRepo,
      }),
    }
  }

  return { ok: true, owner, repo, fullName: `${owner}/${repo}` }
}

function readJson(response) {
  return response.json().catch(() => null)
}

function readRateLimit(headers) {
  const limitRaw = headers.get('x-ratelimit-limit')
  const remainingRaw = headers.get('x-ratelimit-remaining')
  const resetRaw = headers.get('x-ratelimit-reset')

  if (limitRaw === null && remainingRaw === null && resetRaw === null) {
    return null
  }

  const limit = limitRaw === null ? null : Number(limitRaw)
  const remaining = remainingRaw === null ? null : Number(remainingRaw)
  const reset = resetRaw === null ? null : Number(resetRaw)

  return {
    limit: Number.isFinite(limit) ? limit : null,
    remaining: Number.isFinite(remaining) ? remaining : null,
    resetAt:
      Number.isFinite(reset) && reset > 0 ? new Date(reset * 1000) : null,
  }
}

function mapRepoData(data) {
  const number = (candidate) => (Number.isFinite(candidate) ? candidate : 0)

  return {
    fullName: data.full_name,
    name: data.name ?? '',
    owner: data.owner?.login ?? '',
    description: data.description ?? '',
    htmlUrl: data.html_url ?? '',
    stars: number(data.stargazers_count),
    forks: number(data.forks_count),
    openIssues: number(data.open_issues_count),
    watchers: number(data.subscribers_count),
    language: data.language ?? null,
    defaultBranch: data.default_branch ?? '',
    pushedAt: data.pushed_at ?? null,
    updatedAt: data.updated_at ?? null,
    createdAt: data.created_at ?? null,
    isPrivate: Boolean(data.private),
    isArchived: Boolean(data.archived),
    license: data.license?.spdx_id ?? null,
    topics: Array.isArray(data.topics) ? data.topics : [],
    sizeKb: number(data.size),
  }
}

function buildHttpError(status, payload, rateLimit) {
  const apiMessage =
    typeof payload?.message === 'string' && payload.message.trim()
      ? payload.message.trim()
      : null

  const options = { status, rateLimit }

  if (status === 404) {
    return new GitHubError(
      'not-found',
      'errors.not-found.message',
      null,
      options,
    )
  }

  if (status === 451) {
    return new GitHubError('blocked', 'errors.blocked.message', null, options)
  }

  if (status === 401) {
    return new GitHubError(
      'unauthorized',
      'errors.unauthorized.message',
      null,
      options,
    )
  }

  if ((status === 403 || status === 429) && rateLimit?.remaining === 0) {
    return new GitHubError(
      'rate-limit',
      'errors.rate-limit.message',
      null,
      options,
    )
  }

  if (status === 403) {
    return apiMessage
      ? new GitHubError(
          'forbidden',
          'errors.forbidden.messageWithDetail',
          { detail: apiMessage },
          options,
        )
      : new GitHubError(
          'forbidden',
          'errors.forbidden.message',
          null,
          options,
        )
  }

  if (status === 429) {
    return new GitHubError(
      'rate-limit',
      'errors.rate-limit.message',
      null,
      options,
    )
  }

  if (status >= 500) {
    return new GitHubError('server', 'errors.server.message', null, options)
  }

  return apiMessage
    ? new GitHubError(
        'unknown',
        'errors.unknown.messageWithDetail',
        { detail: apiMessage },
        options,
      )
    : new GitHubError('unknown', 'errors.httpStatus', { status }, options)
}

export async function fetchRepoSize({ owner, repo, token, signal }) {
  const controller = new AbortController()
  let timedOut = false

  const timeoutId = window.setTimeout(() => {
    timedOut = true
    controller.abort()
  }, REQUEST_TIMEOUT_MS)

  const abortFromCaller = () => controller.abort()

  if (signal) {
    if (signal.aborted) {
      controller.abort()
    } else {
      signal.addEventListener('abort', abortFromCaller, { once: true })
    }
  }

  try {
    const headers = {
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
    }

    if (token) {
      headers.Authorization = `Bearer ${token}`
    }

    const response = await fetch(
      `${API_BASE}/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}`,
      {
        method: 'GET',
        headers,
        signal: controller.signal,
      },
    )

    const rateLimit = readRateLimit(response.headers)
    const payload = await readJson(response)

    if (!response.ok) {
      throw buildHttpError(response.status, payload, rateLimit)
    }

    if (!payload || typeof payload !== 'object' || !payload.full_name) {
      throw new GitHubError('unknown', 'errors.responseFormat')
    }

    return { repo: mapRepoData(payload), rateLimit }
  } catch (error) {
    if (error instanceof GitHubError) {
      throw error
    }

    if (error?.name === 'AbortError') {
      if (timedOut) {
        throw new GitHubError('timeout', 'errors.timeout.message')
      }

      throw error
    }

    throw new GitHubError(
      'network',
      'errors.network.message',
      null,
      { cause: error },
    )
  } finally {
    window.clearTimeout(timeoutId)

    if (signal) {
      signal.removeEventListener('abort', abortFromCaller)
    }
  }
}

export function formatNumber(value, locale, { precise = false } = {}) {
  const number = Number(value)

  if (!Number.isFinite(number)) {
    return '0'
  }

  return new Intl.NumberFormat(resolveIntlLocale(locale), {
    maximumFractionDigits: precise ? 4 : 2,
  }).format(number)
}

export function formatInteger(value, locale) {
  const number = Number(value)

  if (!Number.isFinite(number)) {
    return '0'
  }

  return new Intl.NumberFormat(resolveIntlLocale(locale), {
    maximumFractionDigits: 0,
  }).format(number)
}

export function formatSize(sizeKb, locale) {
  const kb = Number.isFinite(Number(sizeKb)) ? Number(sizeKb) : 0
  const bytes = kb * 1024
  const mb = kb / 1024
  const gb = kb / (1024 * 1024)

  let primaryValue = kb
  let primaryUnit = 'KB'

  if (gb >= 1) {
    primaryValue = gb
    primaryUnit = 'GB'
  } else if (mb >= 1) {
    primaryValue = mb
    primaryUnit = 'MB'
  }

  return {
    kb,
    bytes,
    mb,
    gb,
    primaryValue,
    primaryUnit,
    primaryValueLabel: formatNumber(primaryValue, locale),
    primaryLabel: `${formatNumber(primaryValue, locale)} ${primaryUnit}`,
    reportedLabel: `${formatInteger(kb, locale)} KB`,
    mbLabel: `${formatNumber(mb, locale)} MB`,
    gbLabel: `${formatNumber(gb, locale, { precise: true })} GB`,
    bytesLabel: `${formatInteger(bytes, locale)} bytes`,
  }
}

export function formatDate(value, locale) {
  if (!value) {
    return null
  }

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) {
    return null
  }

  return new Intl.DateTimeFormat(resolveIntlLocale(locale), {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date)
}

export function formatDateTime(value, locale) {
  if (!value) {
    return null
  }

  const date = value instanceof Date ? value : new Date(value)

  if (Number.isNaN(date.getTime())) {
    return null
  }

  return new Intl.DateTimeFormat(resolveIntlLocale(locale), {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date)
}
