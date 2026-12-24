import type { ChangeItem, DomainPeriodTotals } from '@/types/dashboard'
import { failRateOf } from './failRateOf'
import { formatPointChange } from './formatters/formatPointChange'
import { formatRate } from './formatters/formatRate'
import { sumPeriodTotals } from './sumPeriodTotals'

/** How the share of messages failing DMARC moved across all domains, if it did. */
export function failureRateChange(
  domains: DomainPeriodTotals[],
): ChangeItem | null {
  const current = failRateOf(sumPeriodTotals(domains.map((d) => d.current)))
  const previous = failRateOf(sumPeriodTotals(domains.map((d) => d.previous)))
  if (current === null || previous === null) return null
  // Rounded as it is shown, so the wording always matches the figure.
  const delta = Number((current - previous).toFixed(1))
  if (delta === 0) return null
  return {
    id: 'failure-rate',
    value: formatPointChange(delta),
    title: delta < 0 ? 'Failure rate improved' : 'Failure rate worsened',
    subject: 'All domains',
    detail: `${formatRate(previous)} to ${formatRate(current)}`,
    direction: delta < 0 ? 'better' : 'worse',
    isNew: false,
    lastSeenAt: null,
    href: null,
  }
}
