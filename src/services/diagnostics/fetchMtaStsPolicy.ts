import { readCappedText, safeFetch } from '@/services/security'
import type { MtaStsPolicyFile } from '@/types/diagnostics'
import { parseMtaStsPolicyText } from '@/utils/diagnostics'
import { DNS_TIMEOUT_MS } from './dnsTimeoutMs'
import { isTemporaryDnsFailure } from './isTemporaryDnsFailure'
import { markDnsLookupFailure } from './markDnsLookupFailure'
import { MTA_STS_POLICY_MAX_BYTES } from './mtaStsPolicyMaxBytes'

/**
 * Fetches the policy file over HTTPS the way senders do, so a redirect is not
 * followed (RFC 8461 3.3) and counts as inaccessible. A file that answers but
 * is not a usable policy is accessible, with the reason in `policyProblem`.
 */
export async function fetchMtaStsPolicy(
  domain: string,
): Promise<MtaStsPolicyFile> {
  const policyUrl = `https://mta-sts.${domain}/.well-known/mta-sts.txt`
  const res = await safeFetch(policyUrl, {
    method: 'GET',
    timeoutMs: DNS_TIMEOUT_MS,
    followRedirects: false,
  })
  if (isTemporaryDnsFailure(res.error?.message)) {
    markDnsLookupFailure(`mta-sts.${domain}`)
  }
  if (!res.ok || !res.response || !res.response.ok) {
    return {
      policyFileAccessible: false,
      policyProblem: null,
      mode: null,
      fileAge: null,
      mxRecords: [],
    }
  }
  try {
    const policyText = await readCappedText(
      res.response,
      MTA_STS_POLICY_MAX_BYTES,
      DNS_TIMEOUT_MS,
    )
    return { policyFileAccessible: true, ...parseMtaStsPolicyText(policyText) }
  } catch {
    // Policy body not readable
    return {
      policyFileAccessible: true,
      policyProblem: 'its body is unreadable or larger than 64 KB',
      mode: null,
      fileAge: null,
      mxRecords: [],
    }
  }
}
