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
  const walk =
    records?.length === 0 ? await walkDmarcTree(domain, resolveTxtOrNull) : null
  if (records === null || walk?.failed) markDnsLookupFailure(host)
  const parent = walk?.candidate
  return {
    ...deriveDmarcSummary(records ?? []),
    dmarcInherited: parent
      ? {
          ...parent,
          policy:
            parseDmarcPolicy(toSubdomainDmarcRecord(parent.record)) ?? 'none',
        }
      : null,
  }
}
