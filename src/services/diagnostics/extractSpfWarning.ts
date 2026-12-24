import { allowsEverySpfSender, findSpfAllTerm } from '@/utils/spf'

/** What to review in a record that receivers can evaluate, or null. */
export function extractSpfWarning(spfRecord: string): string | null {
  if (allowsEverySpfSender(spfRecord)) {
    return 'SPF uses +all, which authorizes every server on the internet to send as this domain. Use ~all or -all.'
  }
  if (findSpfAllTerm(spfRecord)?.qualifier === '~') {
    return 'SPF uses ~all (SoftFail). Consider -all (HardFail) for stricter enforcement.'
  }
  return null
}
