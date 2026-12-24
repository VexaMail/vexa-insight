import type { SpfCheckResult } from '@/types/diagnostics'
import { definesSpfSenders } from './definesSpfSenders'

export function analyzeAuthorization(spf: string): SpfCheckResult[] {
  const checks: SpfCheckResult[] = []

  const hasSenders = definesSpfSenders(spf)
  checks.push({
    name: 'Authorized senders defined',
    passed: hasSenders,
    detail: hasSenders
      ? 'Authorized sending sources are defined in the record.'
      : 'No authorized senders (ip4, ip6, a, mx, include, exists or redirect) found in the record.',
  })

  const hasBroadIp4 = /ip4:\d+\.\d+\.\d+\.\d+\/\d{1,2}/.test(spf)
  if (hasBroadIp4) {
    const cidrs = spf.match(/ip4:\d+\.\d+\.\d+\.\d+\/\d+/g) ?? []
    const hasTooWide = cidrs.some((cidr) => {
      if (!cidr) return false
      const prefixStr = cidr.split('/')[1]
      if (!prefixStr) return false
      const prefix = parseInt(prefixStr, 10)
      return prefix < 24
    })
    checks.push({
      name: 'No overly broad IP ranges',
      passed: !hasTooWide,
      detail: hasTooWide
        ? 'IP range wider than /24 detected. This authorizes a large number of IPs.'
        : 'IP ranges are within reasonable scope.',
    })
  }

  return checks
}
