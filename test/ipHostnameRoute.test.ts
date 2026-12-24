import type { NextRequest } from 'next/server'
import { NextResponse } from 'next/server'
import { beforeEach, describe, expect, it, vi } from 'vitest'

const getIpDetail = vi.hoisted(() => vi.fn())
const getIpHostnameEnrichment = vi.hoisted(() => vi.fn())
const requirePermission = vi.hoisted(() => vi.fn())

vi.mock('@/services/api', () => ({
  withApiAuth: (handler: unknown) => handler,
}))
vi.mock('@/services/auth', () => ({ requirePermission }))
vi.mock('@/services/reports', () => ({ getIpDetail }))
vi.mock('@/services/ip-hostname', () => ({ getIpHostnameEnrichment }))

const { GET } = await import('../app/api/v1/ips/[ip]/hostname/route')

const IP = '192.0.2.1'
const RECORD = { ip: IP, hostname: 'mail.example.com', lookupStatus: 'success' }

const call = async () =>
  GET(new Request('https://vexa.example.com/') as unknown as NextRequest, {
    params: Promise.resolve({ ip: IP }),
  })

describe('GET /api/v1/ips/{ip}/hostname', () => {
  beforeEach(() => {
    vi.resetAllMocks()
    requirePermission.mockResolvedValue(null)
    getIpHostnameEnrichment.mockResolvedValue(RECORD)
  })

  it('returns the stored lookup of a source the caller may see', async () => {
    getIpDetail.mockResolvedValue({})
    expect(await (await call()).json()).toEqual(RECORD)
  })

  it('answers for a source out of scope as for an unknown one', async () => {
    getIpDetail.mockResolvedValue(null)
    const res = await call()
    expect(res.status).toBe(200)
    expect(await res.json()).toEqual({
      ip: IP,
      hostname: null,
      lookupStatus: 'not_found_in_db',
    })
  })

  it('needs the permission to read reports', async () => {
    requirePermission.mockResolvedValue(new NextResponse(null, { status: 403 }))
    expect((await call()).status).toBe(403)
    expect(getIpDetail).not.toHaveBeenCalled()
  })
})
