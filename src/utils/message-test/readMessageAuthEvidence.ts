import type { MessageAuthEvidence } from '@/types/message-test'
import { domainOfAddress, parseHeaderBlock } from '@/utils/mail-headers'
import { countUntrustedAuthResults } from './countUntrustedAuthResults'
import { isDkimAligned } from './isDkimAligned'
import { isSpfAligned } from './isSpfAligned'
import { parseHeaderFields } from './parseHeaderFields'
import { readDkimResults } from './readDkimResults'
import { readDkimSignatures } from './readDkimSignatures'
import { readReceivedFromIp } from './readReceivedFromIp'
import { readSpfIdentityDomain } from './readSpfIdentityDomain'
import { readTrustedAuthResultClauses } from './readTrustedAuthResultClauses'
import { readTrustedTraceFields } from './readTrustedTraceFields'

/**
 * The authentication evidence in the header section of a message received
 * at a test inbox. `trustedReceiver` is the receiving MTA's host name, used
 * both as its authserv-id and as the `by` host of its Received field. Only
 * trace fields above that Received field count; the MTA should still strip
 * incoming Authentication-Results carrying its id (RFC 8601 section 5).
 */
export function readMessageAuthEvidence(
  headerSection: string,
  trustedReceiver: string,
): MessageAuthEvidence {
  const receiver = trustedReceiver.trim().toLowerCase()
  const fields = parseHeaderFields(headerSection)
  const headers = parseHeaderBlock(headerSection)
  const trustedFields = readTrustedTraceFields(fields, receiver)
  const clauses = readTrustedAuthResultClauses(trustedFields, receiver)
  const fromValues = headers.get('from') ?? []
  const headerFromDomain = domainOfAddress(fromValues[0] ?? null)
  const spfClause = clauses.find((clause) => clause.method === 'spf')
  const spfResult = spfClause?.result ?? null
  const spfDomain = spfClause ? readSpfIdentityDomain(spfClause) : null
  const dkimResults = readDkimResults(clauses)
  const receivedLine = trustedFields.at(-1)
  return {
    trustedReceiver: receiver,
    sourceIp: receivedLine ? readReceivedFromIp(receivedLine.value) : null,
    headerFromDomain,
    headerFromCount: fromValues.length,
    spf: {
      result: spfResult,
      domain: spfDomain,
      aligned: isSpfAligned(spfResult, spfDomain, headerFromDomain),
    },
    dkim: {
      signatures: readDkimSignatures(headers),
      results: dkimResults,
      aligned: isDkimAligned(dkimResults, headerFromDomain),
    },
    dmarcResult:
      clauses.find((clause) => clause.method === 'dmarc')?.result ?? null,
    untrustedAuthResultCount: countUntrustedAuthResults(
      fields,
      trustedFields,
      receiver,
    ),
  }
}
