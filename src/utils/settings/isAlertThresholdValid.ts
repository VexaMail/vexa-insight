import type { AlertRuleFormState } from '@/types/settings'

/** A new-source rule has no threshold; its hidden field is not checked. */
export function isAlertThresholdValid(form: AlertRuleFormState): boolean {
  if (form.kind === 'new_source') return true
  const threshold = Number(form.threshold)
  return threshold > 0 && threshold <= 100
}
