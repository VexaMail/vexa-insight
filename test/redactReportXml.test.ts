import { describe, expect, it } from 'vitest'
import { createIpLabeler } from '../src/services/ai/formatters/createIpLabeler'
import { formatReportEventLines } from '../src/services/ai/formatters/formatReportEventLines'
import { redactReportXml } from '../src/services/ai/formatters/redactReportXml'

describe('addresses in the report prompt', () => {
  it('replaces IPv4 and IPv6 with the same labels in the XML and the events', () => {
    const labelIp = createIpLabeler()
    const ips = ['192.0.2.7', '2001:db8::1', '2001:DB8::1']
    const lines = formatReportEventLines(
      ips.map((sourceIp) => ({
        sourceIp,
        count: 1,
        spfResult: 'pass',
        spfAligned: true,
        dkimResult: 'pass',
        dkimAligned: true,
        disposition: 'none',
      })),
      labelIp,
    )
    const xml = redactReportXml(
      ips.map((ip) => `<source_ip>${ip}</source_ip>`).join('') +
        '<t>12:30:45</t> x@example.com',
      labelIp,
    )

    expect(xml).toBe(
      '<source_ip>ip_1</source_ip><source_ip>ip_2</source_ip><source_ip>ip_2</source_ip><t>12:30:45</t> [redacted-email]',
    )
    expect(lines).toContain('IP: ip_1 |')
    expect(lines).not.toMatch(/192\.0|2001/)
  })
})
