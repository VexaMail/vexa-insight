import type { SpfQualifier } from '@/types/diagnostics'

/** What the `all` mechanism does to unlisted senders, by its qualifier. */
export const SPF_ENFORCEMENT_DETAILS: Readonly<Record<SpfQualifier, string>> = {
  '-': 'SPF uses -all (HardFail). Unauthorized senders will be rejected.',
  '~': 'SPF uses ~all (SoftFail). Consider upgrading to -all for stricter enforcement.',
  '?': 'SPF uses ?all (Neutral). This provides no protection. Use -all or ~all.',
  '+': 'SPF uses +all, which authorizes every sender. Use -all or ~all.',
  '': 'SPF uses a bare all, the same as +all, which authorizes every sender. Use -all or ~all.',
}
