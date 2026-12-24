import { lowerTrim } from './lowerTrim'

/** A reported domain in lower case without its trailing dot; '' when absent. */
export function normalizeReportDomain(value: unknown): string {
  return lowerTrim(value).replace(/\.$/, '')
}
