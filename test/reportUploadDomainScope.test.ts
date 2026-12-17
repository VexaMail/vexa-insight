import { domains, getDb, rawReports, runMigrations, tlsReports } from '@/lib/db'
import type { NextRequest } from 'next/server'
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { resetDmarcDb } from './setup/resetDmarcDb'
import { setupTestDb } from './setup/setupTestDb'

const access = vi.hoisted(() => ({ names: null as Set<string> | null }))
vi.mock('@/services/api', () => ({
  withApiAuth: (handler: unknown) => handler,
  getCallerRateLimitKey: async () => Promise.resolve('user:u1'),
}))
vi.mock('@/services/auth', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  requirePermission: () => null,
  getAllowedDomainNames: async () => Promise.resolve(access.names),
}))

const { POST } = await import('../app/api/v1/reports/upload/route')

const upload = async (fixture: string): Promise<Response> => {
  const form = new FormData()
  const bytes = readFileSync(path.join(__dirname, 'fixtures', fixture))
  form.set('file', new File([new Uint8Array(bytes)], path.basename(fixture)))
  return POST(
    new Request('https://vexa.example.com/api/v1/reports/upload', {
      method: 'POST',
      body: form,
    }) as unknown as NextRequest,
  )
}

describe('POST /api/v1/reports/upload domain scope', () => {
  beforeAll(() => {
    setupTestDb()
    runMigrations()
  })

  beforeEach(() => {
    getDb().delete(tlsReports).run()
    resetDmarcDb()
  })

  it.each(['dmarc/single-record.xml', 'tlsrpt/sts-with-failures.json'])(
    'refuses %s from a caller restricted to another domain',
    async (fixture) => {
      access.names = new Set(['allowed.example'])
      expect((await upload(fixture)).status).toBe(403)
      expect(getDb().select().from(domains).all()).toHaveLength(0)
      expect(getDb().select().from(rawReports).all()).toHaveLength(0)
      expect(getDb().select().from(tlsReports).all()).toHaveLength(0)
    },
  )

  it.each([
    ['a caller restricted to its domain', new Set(['example.com'])],
    ['an unrestricted caller', null],
  ])('stores the report for %s', async (_name, names) => {
    access.names = names
    expect((await upload('dmarc/single-record.xml')).status).toBe(201)
    expect(getDb().select().from(rawReports).all()).toHaveLength(1)
  })
})
