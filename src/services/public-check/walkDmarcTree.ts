import type { DmarcWalkResult } from '../../types/public-check/DmarcWalkResult'
import type { PublicDmarcCandidate } from '../../types/public-check/PublicDmarcCandidate'
import { getPublicDmarcPsdFlag } from './getPublicDmarcPsdFlag'
import { getPublicDmarcWalkNames } from './getPublicDmarcWalkNames'
import { readPublicDmarcCandidate } from './readPublicDmarcCandidate'

/**
 * Finds the parent record that covers a domain without one of its own, with
 * the DNS tree walk of RFC 9989. `resolveTxt` answers null for a failed lookup.
 */
export async function walkDmarcTree(
  domain: string,
  resolveTxt: (name: string) => Promise<string[][] | null>,
): Promise<DmarcWalkResult> {
  const failed = { failed: true, candidate: null }
  const deadline = Date.now() + 8000
  let selected: PublicDmarcCandidate | null = null
  for (const name of getPublicDmarcWalkNames(domain).slice(1)) {
    if (Date.now() > deadline) return failed
    const records = await resolveTxt(`_dmarc.${name}`)
    if (records === null) return failed
    const candidate = readPublicDmarcCandidate(records, name)
    if (!candidate) continue
    const psd = getPublicDmarcPsdFlag(candidate.record)
    if (psd === 'y') {
      const boundary = domain
        .split('.')
        .slice(-(name.split('.').length + 1))
        .join('.')
      if (selected?.source !== boundary) selected = candidate
      break
    }
    selected = candidate
    if (psd === 'n') break
  }
  return { failed: false, candidate: selected }
}
