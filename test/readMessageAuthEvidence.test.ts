import { readMessageAuthEvidence } from '@/utils/message-test'
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'

const RECEIVER = 'mx.test.example.org'
const FROM_DOMAIN = 'example.com'
const ESP_DOMAIN = 'esp.example.net'
const TRUSTED_HOP = `Received: from out.example.com ([192.0.2.30]) by ${RECEIVER} with ESMTPS`
const SIGNED = readFileSync(
  path.join(
    __dirname,
    'fixtures',
    'message-test',
    'signed-message-headers.txt',
  ),
  'utf-8',
)

describe('readMessageAuthEvidence', () => {
  it('reports only what the trusted receiver observed', () => {
    expect(readMessageAuthEvidence(SIGNED, 'MX.test.example.org')).toEqual({
      trustedReceiver: RECEIVER,
      sourceIp: '192.0.2.25',
      headerFromDomain: FROM_DOMAIN,
      headerFromCount: 1,
      spf: { result: 'pass', domain: 'mail.example.com', aligned: true },
      dkim: {
        signatures: [
          { domain: FROM_DOMAIN, selector: 's1', algorithm: 'rsa-sha256' },
          {
            domain: ESP_DOMAIN,
            selector: 'esp1',
            algorithm: 'ed25519-sha256',
          },
        ],
        results: [
          { domain: FROM_DOMAIN, selector: 's1', result: 'pass' },
          { domain: ESP_DOMAIN, selector: 'esp1', result: 'fail' },
        ],
        aligned: true,
      },
      dmarcResult: 'pass',
      untrustedAuthResultCount: 2,
    })
  })

  it('ignores results carrying the receiver id below its Received field', () => {
    const evidence = readMessageAuthEvidence(SIGNED, RECEIVER)
    expect(evidence.dkim.results.map((dkim) => dkim.domain)).not.toContain(
      'forged.example',
    )
    expect(evidence.spf.domain).toBe('mail.example.com')
  })

  it('attributes nothing to the receiver when it added no Received field', () => {
    const headers = [
      `Authentication-Results: ${RECEIVER}; spf=pass smtp.mailfrom=example.com; dmarc=pass`,
      'From: sender@example.com',
    ].join('\n')
    const evidence = readMessageAuthEvidence(headers, RECEIVER)
    expect(evidence.spf.result).toBeNull()
    expect(evidence.dmarcResult).toBeNull()
    expect(evidence.untrustedAuthResultCount).toBe(1)
  })

  it('ignores verdicts and hops from any other host', () => {
    const headers = [
      'Authentication-Results: relay.example.net; spf=pass smtp.mailfrom=example.com; dkim=pass header.d=example.com; dmarc=pass',
      'Received: from out.example.net ([192.0.2.9]) by relay.example.net; Thu, 29 Oct 2026 10:00:00 +0000',
      'From: sender@example.com',
    ].join('\n')
    const evidence = readMessageAuthEvidence(headers, RECEIVER)
    expect(evidence.sourceIp).toBeNull()
    expect(evidence.spf).toEqual({ result: null, domain: null, aligned: false })
    expect(evidence.dkim.results).toEqual([])
    expect(evidence.dkim.aligned).toBe(false)
    expect(evidence.dmarcResult).toBeNull()
    expect(evidence.untrustedAuthResultCount).toBe(1)
  })

  it('does not align a passing identity of an unrelated domain', () => {
    const headers = [
      `Authentication-Results: ${RECEIVER}; spf=pass smtp.mailfrom=bounce@esp.example.net; dkim=pass header.d=esp.example.net; dmarc=fail header.from=example.com`,
      TRUSTED_HOP,
      'From: <sender@example.com>',
    ].join('\n')
    const evidence = readMessageAuthEvidence(headers, RECEIVER)
    expect(evidence.spf.aligned).toBe(false)
    expect(evidence.dkim.aligned).toBe(false)
    expect(evidence.dmarcResult).toBe('fail')
  })

  it('falls back to the HELO identity for a null sender', () => {
    const headers = `Authentication-Results: ${RECEIVER} 1; spf=pass smtp.helo=out.example.com; dkim=none\n${TRUSTED_HOP}`
    const evidence = readMessageAuthEvidence(headers, RECEIVER)
    expect(evidence.spf.domain).toBe('out.example.com')
    expect(evidence.dkim.results).toEqual([
      { domain: null, selector: null, result: 'none' },
    ])
  })

  it('counts every From field so a duplicated From is visible', () => {
    const headers = 'From: a@example.com\nFrom: b@example.net'
    const evidence = readMessageAuthEvidence(headers, RECEIVER)
    expect(evidence.headerFromCount).toBe(2)
    expect(evidence.headerFromDomain).toBe(FROM_DOMAIN)
  })

  it('reads an IPv6 connecting address', () => {
    const headers = `Received: from out.example.com (out.example.com [IPv6:2001:db8::25]) by ${RECEIVER} with ESMTPS`
    expect(readMessageAuthEvidence(headers, RECEIVER).sourceIp).toBe(
      '2001:db8::25',
    )
  })

  it.each([
    'spf=pass (sent (by) you; dkim=pass header.d=example.com) smtp.mailfrom=esp.example.net',
    'spf=pass smtp.mailfrom="x; dkim=pass header.d=example.com "@esp.example.net',
    'spf=pass reason = "header.from=example.com; dkim=pass" smtp.mailfrom=esp.example.net',
    'spf=pass (a \\) dkim=pass header.d=example.com; dkim=pass) smtp.mailfrom=esp.example.net',
  ])('reads no verdict from free text: %s', (results) => {
    const headers = `Authentication-Results: ${RECEIVER}; ${results}\n${TRUSTED_HOP}\nFrom: a@example.com`
    const evidence = readMessageAuthEvidence(headers, RECEIVER)
    expect(evidence.dkim.results).toEqual([])
    expect(evidence.spf).toEqual({
      result: 'pass',
      domain: ESP_DOMAIN,
      aligned: false,
    })
  })

  it.each([
    '"billing@example.com" <x@esp.example.net>',
    '"Billing <billing@example.com>" <x@esp.example.net>',
    'billing@example.com <x@esp.example.net>',
    '(billing@example.com) x@esp.example.net',
    '"billing@example.com"@esp.example.net',
  ])('takes the sender from the address, not from the name: %s', (from) => {
    const headers = `Authentication-Results: ${RECEIVER}; spf=pass smtp.mailfrom=example.com\n${TRUSTED_HOP}\nFrom: ${from}`
    const evidence = readMessageAuthEvidence(headers, RECEIVER)
    expect(evidence.headerFromDomain).toBe(ESP_DOMAIN)
    expect(evidence.spf.aligned).toBe(false)
  })

  it.each([
    ['[198.51.100.9] (unknown [192.0.2.30])', '192.0.2.30'],
    ['[192.0.2.30] (port=25 helo=[198.51.100.9])', '192.0.2.30'],
    ['out.example.com (192.0.2.30)', '192.0.2.30'],
    ['out.example.com (out [192.0.2.300])', null],
  ])('reads the address the server saw: %s', (from, ip) => {
    const headers = `Received: from ${from} by ${RECEIVER} with ESMTPS`
    expect(readMessageAuthEvidence(headers, RECEIVER).sourceIp).toBe(ip)
  })
})
