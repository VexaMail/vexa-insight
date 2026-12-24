import type * as Security from '@/services/security'
import { getCACertificates, setDefaultCACertificates } from 'node:tls'
import {
  afterAll,
  afterEach,
  beforeAll,
  describe,
  expect,
  it,
  vi,
} from 'vitest'
import { checkMailServer } from '../src/services/mail-servers/checkMailServer'
import { FakeMailServer } from './setup/FakeMailServer'
import { makeTestCertificate } from './setup/makeTestCertificate'
import type { TestCertificate } from './setup/TestCertificate'

const state = vi.hoisted(() => ({
  port: 0,
  resolve: null as null | (() => Promise<unknown>),
}))

vi.mock('@/constants/mail-servers', async (original) => ({
  ...(await original<object>()),
  MAIL_SERVER_TIMEOUT_MS: 1500,
  get SMTP_PORT() {
    return state.port
  },
}))
vi.mock('@/services/security', async (original) => {
  const actual = await original<typeof Security>()
  return {
    ...actual,
    resolvePublicAddresses: async (host: string) =>
      state.resolve ? state.resolve() : actual.resolvePublicAddresses(host),
  }
})

const HOST = 'mx.example.com'
const GREETING = `220 ${HOST} ESMTP ready\r\n`
const EHLO_WITH_TLS = `250-${HOST}\r\n250-SIZE 1000\r\n250 STARTTLS\r\n`
describe('checkMailServer', () => {
  let server: FakeMailServer | null = null
  let valid: TestCertificate
  let expired: TestCertificate
  const systemCertificates = getCACertificates()

  beforeAll(() => {
    valid = makeTestCertificate(HOST, 90)
    expired = makeTestCertificate(HOST, -1)
    setDefaultCACertificates([valid.cert, expired.cert])
  })

  afterEach(() => {
    server?.close()
    state.resolve = null
  })

  afterAll(() => {
    setDefaultCACertificates(systemCertificates)
  })

  async function listen(
    ...script: ConstructorParameters<typeof FakeMailServer>
  ): Promise<FakeMailServer> {
    server?.close()
    server = new FakeMailServer(...script)
    state.port = await server.listen()
    state.resolve = async () =>
      Promise.resolve({ ok: true, addresses: ['127.0.0.1'] })
    return server
  }

  const withTls = { 'EHLO localhost': EHLO_WITH_TLS, STARTTLS: '220 go\r\n' }

  it('encrypts and reads the certificate, and names no sender', async () => {
    const { commands } = await listen(GREETING, withTls, valid)
    const check = await checkMailServer(HOST)
    expect(check).toMatchObject({
      host: HOST,
      status: 'ok',
      problem: null,
      address: '127.0.0.1',
      banner: `${HOST} ESMTP ready`,
      tlsVersion: 'TLSv1.3',
      certificate: { subject: HOST, issuer: 'Example' },
    })
    const daysLeft =
      (Date.parse(check.certificate?.validTo ?? '') - Date.now()) / 86_400_000
    expect(daysLeft).toBeGreaterThan(89)
    await vi.waitFor(() => {
      expect(commands).toEqual(['EHLO localhost', 'STARTTLS', 'secure QUIT'])
    })
  })

  it('reports a certificate that has expired', async () => {
    await listen(GREETING, withTls, expired)
    const check = await checkMailServer(HOST)
    expect(check.status).toBe('bad_certificate')
    expect(check.problem).toBe('The certificate has expired')
  })

  it('reports a certificate made for another name', async () => {
    await listen(GREETING, withTls, valid)
    const check = await checkMailServer('mail.example.net')
    expect(check.status).toBe('bad_certificate')
    expect(check.problem).toBe('The certificate is for another name')
    expect(check.certificate?.subject).toBe(HOST)
  })

  it('tells a server without STARTTLS from one where it fails', async () => {
    await listen(GREETING, { 'EHLO localhost': `250 ${HOST}\r\n` })
    expect((await checkMailServer(HOST)).status).toBe('no_tls')
    await listen(GREETING, { ...withTls, STARTTLS: '454 not now\r\n' })
    expect(await checkMailServer(HOST)).toMatchObject({
      status: 'tls_failed',
      problem: 'not now',
    })
  })

  it('reports a server that turns the session down', async () => {
    const { commands } = await listen('554-go\r\n554 away\r\n')
    expect(await checkMailServer(HOST)).toMatchObject({
      status: 'rejected',
      banner: 'go',
    })
    expect(commands).toEqual([])
  })

  it('gives up on a server that says nothing, or never stops', async () => {
    await listen('')
    expect(await checkMailServer(HOST)).toMatchObject({
      status: 'unreachable',
      problem: 'No answer in time',
    })
    await listen('x'.repeat(20_000))
    expect((await checkMailServer(HOST)).problem).toBe(
      'The server did not answer in SMTP',
    )
  })

  it('counts the address lookup in the time limit and ignores a late answer', async () => {
    const late = await listen(GREETING, withTls, valid)
    let answer: (value: unknown) => void = () => undefined
    state.resolve = async () =>
      new Promise((resolve) => {
        answer = resolve
      })
    expect((await checkMailServer(HOST)).problem).toBe('No answer in time')
    answer({ ok: true, addresses: ['127.0.0.1'] })
    await new Promise((resolve) => setTimeout(resolve, 50))
    expect(late.connections).toBe(0)
  })

  it.each(['127.0.0.1', '::1', '0:0:0:0:0:0:0:1', '10.0.0.1', '::ffff:a00:1'])(
    'does not connect to %s',
    async (address) => {
      const local = await listen(GREETING)
      state.resolve = null
      const check = await checkMailServer(address)
      expect(check.status).toBe('unreachable')
      expect(check.problem).toMatch(/private\/reserved/)
      expect(local.connections).toBe(0)
    },
  )
})
