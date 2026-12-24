import type {
  DiagnosticsFinding,
  DiagnosticsFindingsInput,
} from '@/types/diagnostics'
import { buildInvalidMtaStsRecordFinding } from './buildInvalidMtaStsRecordFinding'
import { buildMtaStsModeFinding } from './buildMtaStsModeFinding'
import { buildUnusableMtaStsFileFinding } from './buildUnusableMtaStsFileFinding'
import { mtaStsFindingBase } from './mtaStsFindingBase'
import { mtaStsPolicyId } from './mtaStsPolicyId'

export function buildMtaStsFinding({
  dns,
  checkedAt,
}: DiagnosticsFindingsInput): DiagnosticsFinding {
  const base = mtaStsFindingBase(dns)
  const policyUrl = `https://mta-sts.${dns.domain}/.well-known/mta-sts.txt`
  if (dns.mtaSts.raw === null) {
    return {
      ...base,
      severity: 'medium',
      state: 'No MTA-STS policy',
      detail: `No TXT record at _mta-sts.${dns.domain}: senders may deliver to your MX without verified TLS.`,
      recommendation: `Publish the TXT record and serve the policy at ${policyUrl}, starting with mode: testing.`,
      fix: {
        host: `_mta-sts.${dns.domain}`,
        value: `v=STSv1; id=${mtaStsPolicyId(checkedAt)}`,
      },
      tileValue: 'Missing',
      tileHint: 'Optional hardening',
    }
  }
  if (!dns.mtaSts.valid) return buildInvalidMtaStsRecordFinding(dns)
  if (!dns.mtaSts.policyFileAccessible || dns.mtaSts.policyProblem !== null) {
    return buildUnusableMtaStsFileFinding(dns)
  }
  return buildMtaStsModeFinding(dns)
}
