import { allowsEverySpfSender, findSpfAllTerm } from '@/utils/spf'

export function extractSpfWarning(
  spfRecord: string,
  allSpfRecords: string[],
): string | null {
  if (allSpfRecords.length > 1) {
    return 'Multiple SPF records found. Only one is allowed per domain — this will cause a PermError.'
  }
  if (allowsEverySpfSender(spfRecord)) {
    return 'SPF uses +all, which authorizes every server on the internet to send as this domain. Use ~all or -all.'
  }
  if (findSpfAllTerm(spfRecord)?.qualifier === '~') {
    return 'SPF uses ~all (SoftFail). Consider -all (HardFail) for stricter enforcement.'
  }
  return null
}
