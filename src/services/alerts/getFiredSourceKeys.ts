import { newSourceKey } from '@/utils/alerts'
import { listAlertFirings } from './listAlertFirings'

/** Keys of the addresses a new-source rule already fired for. */
export function getFiredSourceKeys(ruleId: number): Set<string> {
  const keys = new Set<string>()
  for (const { matches } of listAlertFirings(ruleId) ?? []) {
    for (const match of matches) {
      if ('ip' in match) keys.add(newSourceKey(match.domain, match.ip))
    }
  }
  return keys
}
