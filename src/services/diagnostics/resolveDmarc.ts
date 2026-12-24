import type { DmarcSummary } from '@/types/diagnostics'
import { toSubdomainDmarcRecord } from '@/utils/dmarc-record'
import { walkDmarcTree } from '../public-check/walkDmarcTree'
import { deriveDmarcSummary } from './deriveDmarcSummary'
import { markDnsLookupFailure } from './markDnsLookupFailure'
import { parseDmarcPolicy } from './parseDmarcPolicy'
import { resolveTxtOrNull } from './resolveTxtOrNull'

/** The domain's own DMARC record or, without one, the parent's that covers it. */
export async function resolveDmarc(domain: string): Promise<DmarcSummary> {
  const host = `_dmarc.${domain}`
  const records = await resolveTxtOrNull(host)
  const own = deriveDmarcSummary(records ?? [])
  const walk =
    records !== null && own.dmarc === null
      ? await walkDmarcTree(domain, resolveTxtOrNull)
      : null
  if (records === null || walk?.failed) markDnsLookupFailure(host)
  const parent = walk?.candidate
  return {
    ...own,
    dmarcInherited: parent
      ? {
          ...parent,
          policy:
            parseDmarcPolicy(toSubdomainDmarcRecord(parent.record)) ?? 'none',
        }
      : null,
  }
}
