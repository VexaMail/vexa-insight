import type { DnsAdminGuideRule } from '@/types/diagnostics'
import { uncoveredMtaStsHosts } from '@/utils/diagnostics'
import { findDmarcPolicyDamage } from '@/utils/dmarc-record'
import { allowsEverySpfSender } from '@/utils/spf'

import { createDkimNotValidGuide } from './createDkimNotValidGuide'
import { createInvalidDmarcGuide } from './createInvalidDmarcGuide'
import { createInvalidSpfGuide } from './createInvalidSpfGuide'
import { createMissingBimiGuide } from './createMissingBimiGuide'
import { createMissingDmarcGuide } from './createMissingDmarcGuide'
import { createMissingMtaStsGuide } from './createMissingMtaStsGuide'
import { createMissingSpfGuide } from './createMissingSpfGuide'
import { createMissingTlsRptGuide } from './createMissingTlsRptGuide'
import { createMonitoringOnlyDmarcGuide } from './createMonitoringOnlyDmarcGuide'
import { createMtaStsMxMismatchGuide } from './createMtaStsMxMismatchGuide'
import { createMtaStsPolicyUnreachableGuide } from './createMtaStsPolicyUnreachableGuide'
import { createSpfHardeningGuide } from './createSpfHardeningGuide'
import { createSpfOpenToAllGuide } from './createSpfOpenToAllGuide'

/**
 * Evaluated in order, so the emitted guides keep the order the admin view
 * expects: SPF, DMARC, DKIM, BIMI, MTA-STS, TLS-RPT.
 */
export const dnsAdminGuideRules: readonly DnsAdminGuideRule[] = [
  { applies: (dns) => dns.spf === null, build: createMissingSpfGuide },
  {
    applies: (dns) => dns.spf !== null && !dns.spfValid,
    build: createInvalidSpfGuide,
  },
  {
    applies: (dns) =>
      dns.spf !== null && dns.spfValid && allowsEverySpfSender(dns.spf),
    build: createSpfOpenToAllGuide,
  },
  {
    applies: (dns) =>
      dns.spf !== null &&
      dns.spfValid &&
      dns.spfWarning !== null &&
      !allowsEverySpfSender(dns.spf),
    build: createSpfHardeningGuide,
  },
  {
    applies: (dns) => dns.dmarc === null && !dns.dmarcInherited,
    build: createMissingDmarcGuide,
  },
  {
    applies: (dns) =>
      dns.dmarc !== null &&
      (!dns.dmarcValid || findDmarcPolicyDamage(dns.dmarc) !== null),
    build: createInvalidDmarcGuide,
  },
  {
    applies: (dns) =>
      (dns.dmarcInherited?.policy ?? dns.dmarcPolicy) === 'none',
    build: createMonitoringOnlyDmarcGuide,
  },
  {
    applies: (dns) => !dns.dkimParsedRecords.some((record) => record.valid),
    build: createDkimNotValidGuide,
  },
  { applies: (dns) => dns.bimi.raw === null, build: createMissingBimiGuide },
  {
    applies: (dns) => dns.mtaSts.raw === null,
    build: createMissingMtaStsGuide,
  },
  {
    applies: (dns) =>
      dns.mtaSts.raw !== null &&
      (!dns.mtaSts.policyFileAccessible || dns.mtaSts.policyProblem !== null),
    build: createMtaStsPolicyUnreachableGuide,
  },
  {
    applies: (dns) =>
      dns.mtaSts.mode === 'enforce' &&
      dns.mtaSts.valid &&
      dns.mtaSts.policyProblem === null &&
      uncoveredMtaStsHosts(dns).length > 0,
    build: createMtaStsMxMismatchGuide,
  },
  {
    applies: (dns) => dns.tlsRpt.raw === null,
    build: createMissingTlsRptGuide,
  },
]
