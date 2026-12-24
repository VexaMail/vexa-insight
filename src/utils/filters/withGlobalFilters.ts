import { RANGE_PARAMS } from '@/constants/filters'
import { takesDomainFilter } from './takesDomainFilter'

/**
 * A console link that opens with the date range and the domain of the current
 * address. What the link already says wins: a link with its own range takes no
 * part of the current one.
 */
export function withGlobalFilters(
  href: string,
  current: Pick<URLSearchParams, 'get'>,
): string {
  if (!/^\/(?!\/|api\/|docs)/.test(href)) return href
  const [address = '', ...fragment] = href.split('#')
  const [path = '', query] = address.split('?')
  const params = new URLSearchParams(query)

  const wanted: string[] = RANGE_PARAMS.some((key) => params.has(key))
    ? []
    : [...RANGE_PARAMS]
  if (takesDomainFilter(path) && !params.has('domain')) wanted.push('domain')
  const added = wanted.filter((key) => current.get(key))
  if (added.length === 0) return href

  for (const key of added) params.set(key, current.get(key) ?? '')
  return [`${path}?${params.toString()}`, ...fragment].join('#')
}
