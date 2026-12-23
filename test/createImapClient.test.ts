import { afterEach, describe, expect, it, vi } from 'vitest'

const options = vi.hoisted(() => vi.fn())
vi.mock('imapflow', () => ({
  ImapFlow: class {
    constructor(value: unknown) {
      options(value)
    }
    on(): this {
      return this
    }
  },
}))

const { createClient } = await import('../src/services/imap/createClient')

function optionsFor(port: number): Record<string, unknown> {
  options.mockClear()
  createClient({
    server: 'imap.example.com',
    port,
    username: 'user',
    password: 'placeholder',
  } as Parameters<typeof createClient>[0])
  return options.mock.calls[0]?.[0] as Record<string, unknown>
}

describe('createClient', () => {
  afterEach(() => {
    vi.unstubAllEnvs()
  })

  it('uses TLS from the start on port 993', () => {
    expect(optionsFor(993)['secure']).toBe(true)
    expect(optionsFor(993)).not.toHaveProperty('doSTARTTLS')
  })

  it('requires STARTTLS on any other port unless cleartext is allowed', () => {
    expect(optionsFor(143)['doSTARTTLS']).toBe(true)

    vi.stubEnv('VEXA_IMAP_ALLOW_CLEARTEXT', 'true')
    expect(optionsFor(143)).not.toHaveProperty('doSTARTTLS')
  })
})
