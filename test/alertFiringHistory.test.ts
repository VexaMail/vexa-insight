import { ALERT_FIRING_HISTORY_LIMIT } from '@/constants/alerts'
import { alertFirings, getDb, runMigrations } from '@/lib/db'
import {
  createAlertRule,
  deleteAlertRule,
  listAlertFirings,
} from '@/services/alerts'
import type { NextRequest } from 'next/server'
import { beforeAll, describe, expect, it, vi } from 'vitest'
import { GET } from '../app/api/v1/admin/alert-rules/[id]/firings/route'
import { recordAlertFiring } from '../src/services/alerts/recordAlertFiring'
import { setupTestDb } from './setup/setupTestDb'

const getSession = vi.hoisted(() => vi.fn<() => Promise<unknown>>())
vi.mock('@/services/auth/getSession', () => ({ getSession }))

const NOW = 1_797_760_380

describe('alert firing history', () => {
  const createRule = async () =>
    createAlertRule({
      name: 'New senders',
      kind: 'new_source',
      domainName: null,
      threshold: 10,
      windowDays: 7,
      minMessages: 100,
      enabled: true,
    })
  const get = async (id: string) =>
    GET(
      new Request(
        `https://vexa.example.com/api/v1/admin/alert-rules/${id}/firings`,
      ) as unknown as NextRequest,
      { params: Promise.resolve({ id }) },
    )
  const signInAs = (role: string) => {
    getSession.mockResolvedValue({
      user: { id: 'u1', username: 'user@example.com', role },
    })
  }

  beforeAll(() => {
    setupTestDb()
    runMigrations()
  })

  it('keeps the newest firings of a rule and drops them with it', async () => {
    const id = await createRule()
    const other = await createRule()
    recordAlertFiring(other, [], NOW - 1)
    for (let i = 0; i <= ALERT_FIRING_HISTORY_LIMIT; i++) {
      recordAlertFiring(id, [], NOW + i)
    }
    const firings = listAlertFirings(id)
    expect(firings).toHaveLength(ALERT_FIRING_HISTORY_LIMIT)
    expect(firings?.[0]?.firedAt).toBe(NOW + ALERT_FIRING_HISTORY_LIMIT)
    expect(firings?.at(-1)?.firedAt).toBe(NOW + 1)
    expect(listAlertFirings(other)).toHaveLength(1)

    await deleteAlertRule(id)
    expect(listAlertFirings(id)).toBeNull()
    expect(getDb().select().from(alertFirings).all()).toHaveLength(1)
  })

  it('is served to administrators only', async () => {
    const id = await createRule()
    recordAlertFiring(id, [], NOW)
    signInAs('admin')
    const res = await get(String(id))
    expect(res.status).toBe(200)
    expect(await res.json()).toMatchObject({
      data: [{ firedAt: NOW, matches: [] }],
    })
    expect((await get('9999')).status).toBe(404)
    signInAs('viewer')
    expect((await get(String(id))).status).toBe(403)
  })
})
