import type { RetryUnreadableMailResponse } from '@/types/ingest'

/** One line on what reading the kept mail again produced. */
export function describeRetryResult({
  read,
  unreadable,
  errors,
}: RetryUnreadableMailResponse['data']): string {
  const failed = errors.length > 0 ? ', some reports could not be stored' : ''
  return `${String(read)} read, ${String(unreadable)} still unreadable${failed}`
}
