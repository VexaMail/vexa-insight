import { describe, expect, it } from 'vitest'
import { createIpLabeler } from '../src/services/ai/formatters/createIpLabeler'
import { formatReportEventLines } from '../src/services/ai/formatters/formatReportEventLines'
import { redactReportXml } from '../src/services/ai/formatters/redactReportXml'
import { buildReportAnalysisPrompt } from '../src/services/ai/prompts/buildReportAnalysisPrompt'
import { MAX_XML_LENGTH } from '../src/services/ai/prompts/maxXmlLength'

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

describe('mail addresses in the report prompt', () => {
  const redact = (xml: string) => redactReportXml(xml, createIpLabeler())

  it('redacts only the address in XML without whitespace', () => {
    expect(
      redact(
        '<feedback><org_name>example.org</org_name><email>dmarc@example.org</email><policy_published><domain>example.com</domain><p>none</p></policy_published></feedback>',
      ),
    ).toBe(
      '<feedback><org_name>example.org</org_name><email>[redacted-email]</email><policy_published><domain>example.com</domain><p>none</p></policy_published></feedback>',
    )
  })

  it('redacts every address when several share one run of text', () => {
    expect(
      redact(
        '<email>a@example.org</email><extra>mailto:b@example.net,c@example.com</extra>',
      ),
    ).toBe(
      '<email>[redacted-email]</email><extra>mailto:[redacted-email],[redacted-email]</extra>',
    )
  })

  it.each([
    ["<c>o'brien@example.com</c>", '<c>[redacted-email]</c>'],
    ['<c>r&amp;d@example.com</c>', '<c>[redacted-email]</c>'],
    ['<c>&lt;x@example.com&gt;</c>', '<c>&lt;[redacted-email]&gt;</c>'],
    ['<c>x+user=example.org@example.com</c>', '<c>[redacted-email]</c>'],
    ["<c>'x@example.com'</c>", "<c>'[redacted-email]'</c>"],
  ])('redacts the whole address in %s', (xml, expected) => {
    expect(redact(xml)).toBe(expected)
  })

  it('redacts an address that the length limit would cut in two', () => {
    const { userPrompt } = buildReportAnalysisPrompt({
      reportId: 1,
      orgName: 'example.org',
      beginDate: 0,
      endDate: 0,
      relatedDomains: [],
      events: [],
      rawXml: `<a>${'x'.repeat(MAX_XML_LENGTH - 20)}</a><e>someone@example.com</e>`,
    })
    expect(userPrompt).not.toContain('someone')
  })
})
