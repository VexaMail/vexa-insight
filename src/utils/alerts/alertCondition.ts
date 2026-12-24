import type { AlertRule } from '@/types/alerts'

/**
 * What a compliance rule checks, as one comparable string. The name, the
 * domain and the on/off switch are left out: none changes when a domain fires.
 */
export function alertCondition(rule: AlertRule): string {
  const { kind, threshold, windowDays, minMessages } = rule
  return [kind, threshold, windowDays, minMessages].join(' ')
}
