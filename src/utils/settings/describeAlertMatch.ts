import type { AlertMatch } from '@/types/alerts'

/** What a rule saw, e.g. "80% DMARC pass, was 95%, 1,000 messages". */
export function describeAlertMatch(match: AlertMatch): string {
  const { currentRate, messages } = match
  const details = [`${String(currentRate)}% DMARC pass`]
  if ('ip' in match) {
    if (match.firstReportDate !== null) {
      details.push(`first report ${match.firstReportDate}`)
    }
  } else if (match.previousRate !== null) {
    details.push(`was ${String(match.previousRate)}%`)
  }
  details.push(
    `${messages.toLocaleString('en-US')} message${messages === 1 ? '' : 's'}`,
  )
  return details.join(', ')
}
