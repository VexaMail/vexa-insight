import type { FetchReportsParams } from '@/types/reports'

/** Merges the date filter with paging, order and the optional filters. */
export function buildReportsQuery({
  page,
  pageSize,
  dateFilterParams,
  org,
  domain,
  domainId,
  search,
  sortKey,
  sortDir,
}: FetchReportsParams): string {
  const params = new URLSearchParams(dateFilterParams)
  params.set('page', String(page))
  params.set('pageSize', String(pageSize))
  if (domainId) params.set('domainId', String(domainId))
  if (org) params.set('org', org)
  if (domain) params.set('domain', domain)
  if (search) params.set('search', search)
  params.set('sort', sortKey)
  params.set('dir', sortDir)

  return params.toString()
}
