import { auditLog, getDb, ownSenders, runMigrations } from '@/lib/db'
import { createOwnSender, getSenderClassifier } from '@/services/senders'
import type { NextRequest } from 'next/server'
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { DELETE, PATCH } from '../app/api/v1/admin/own-senders/[id]/route'
import { GET, POST } from '../app/api/v1/admin/own-senders/route'
import { setupTestDb } from './setup/setupTestDb'

const getSession = vi.hoisted(() => vi.fn<() => Promise<unknown>>())
vi.mock('@/services/auth/getSession', () => ({ getSession }))

const NAME = 'Office relay'
const RANGE = '192.0.2.0/24'

const request = (method: string, body?: unknown) =>
  new Request('https://vexa.example.com/api/v1/admin/own-senders', {
    method,
    headers: { origin: 'https://vexa.example.com' },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  }) as unknown as NextRequest
const context = (id: number) => ({
  params: Promise.resolve({ id: String(id) }),
})
const signInAs = (role: string) => {
  getSession.mockResolvedValue({
    user: { id: 'u1', username: 'user@example.com', role },
  })
}

beforeAll(() => {
  setupTestDb()
  runMigrations()
})

beforeEach(() => {
  getDb().delete(ownSenders).run()
  getDb().delete(auditLog).run()
  signInAs('admin')
})

describe('getSenderClassifier', () => {
  it('names a source inside an own address or range, IPv4 and IPv6', async () => {
    await createOwnSender({
      name: NAME,
      addresses: [RANGE, '198.51.100.7', '2001:db8:1::/48'],
    })
    const nameSender = await getSenderClassifier()
    const own = { name: NAME, category: 'own-server', matchedOn: 'address' }
    for (const ip of [
      '192.0.2.200',
      '198.51.100.7',
      '2001:db8:1:2::3',
      '2001:0DB8:0001:0000:0000:0000:0000:0001',
      '::ffff:192.0.2.9',
    ]) {
      expect(nameSender({ ip })).toEqual(own)
    }
    for (const ip of ['198.51.100.8', '203.0.113.1', '2001:db8:2::1', '']) {
      expect(nameSender({ ip })).toBeNull()
    }
  })

  it('puts the own name before the catalog, which still names the rest', async () => {
    await createOwnSender({ name: NAME, addresses: [RANGE] })
    await createOwnSender({ name: 'Second', addresses: ['192.0.2.1'] })
    const nameSender = await getSenderClassifier()
    const hostname = 'o1.ptr1.sendgrid.net'
    expect(nameSender({ ip: '192.0.2.1', hostname })?.name).toBe(NAME)
    expect(nameSender({ ip: '203.0.113.1', hostname })?.name).toBe('SendGrid')
  })
})

describe('own senders API', () => {
  it('creates, lists, changes and deletes a server, and audits it', async () => {
    const created = await POST(
      request('POST', { name: ` ${NAME} `, addresses: [RANGE] }),
    )
    expect(created.status).toBe(201)
    const { data } = (await created.json()) as { data: { id: number } }

    const patched = await PATCH(
      request('PATCH', { addresses: ['2001:db8::1'] }),
      context(data.id),
    )
    expect(patched.status).toBe(200)
    expect(await (await GET(request('GET'))).json()).toEqual({
      data: [{ id: data.id, name: NAME, addresses: ['2001:db8::1'] }],
    })

    expect((await DELETE(request('DELETE'), context(data.id))).status).toBe(200)
    expect((await DELETE(request('DELETE'), context(data.id))).status).toBe(404)
    expect(
      getDb()
        .select({ action: auditLog.action })
        .from(auditLog)
        .orderBy(auditLog.action)
        .all(),
    ).toEqual([
      { action: 'own_sender.created' },
      { action: 'own_sender.deleted' },
      { action: 'own_sender.updated' },
    ])
  })

  it.each([
    'mail.example.com',
    '192.0.2.0/33',
    '192.0.2.300',
    '2001:db8::/129',
  ])('refuses %s and says which entry is wrong', async (entry) => {
    const res = await POST(
      request('POST', { name: NAME, addresses: [RANGE, entry] }),
    )
    expect(res.status).toBe(400)
    expect(await res.json()).toMatchObject({
      error: { message: `Not an IP address or CIDR range: ${entry}` },
    })
    expect(getDb().select().from(ownSenders).all()).toEqual([])
  })

  it('is closed to users who cannot change settings', async () => {
    const id = await createOwnSender({ name: NAME, addresses: [RANGE] })
    signInAs('viewer')
    const body = { name: 'Changed', addresses: [RANGE] }
    expect((await POST(request('POST', body))).status).toBe(403)
    expect((await PATCH(request('PATCH', body), context(id))).status).toBe(403)
    expect((await DELETE(request('DELETE'), context(id))).status).toBe(403)
    expect(getDb().select().from(ownSenders).all()).toHaveLength(1)
  })
})
