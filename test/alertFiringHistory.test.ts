import { ALERT_FIRING_HISTORY_LIMIT } from '@/constants/alerts'
import { alertFirings, getDb, runMigrations } from '@/lib/db'
import { createAlertRule, deleteAlertRule } from '@/services/alerts'
import type { ComplianceMatch } from '@/types/alerts'
import type { NextRequest } from 'next/server'
import { beforeAll, describe, expect, it, vi } from 'vitest'
import { GET } from '../app/api/v1/admin/alert-rules/[id]/firings/route'
import { GET as listRules } from '../app/api/v1/admin/alert-rules/route'
import { listAlertFirings } from '../src/services/alerts/listAlertFirings'
import { recordAlertFiring } from '../src/services/alerts/recordAlertFiring'
import { insertSeedDomains } from './setup/insertSeedDomains'
import { setupTestDb } from './setup/setupTestDb'

const getSession = vi.hoisted(() => vi.fn<() => Promise<unknown>>())
vi.mock('@/services/auth/getSession', () => ({ getSession }))

const NOW = 1_797_760_380

describe('alert firing history', () => {
  const createRule = async (domainName: string | null = null) =>
    createAlertRule({
      name: 'New senders',
      kind: 'new_source',
      domainName,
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
  const signInAs = (role: string, allowed: string[] | null = null) => {
    getSession.mockResolvedValue({
      user: {
        id: 'u1',
        username: 'user@example.com',
        role,
        allowedDomains: allowed && JSON.stringify(allowed),
      },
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
    expect(firings[0]?.firedAt).toBe(NOW + ALERT_FIRING_HISTORY_LIMIT)
    expect(firings.at(-1)?.firedAt).toBe(NOW + 1)
    expect(listAlertFirings(other)).toHaveLength(1)

    await deleteAlertRule(id)
    expect(listAlertFirings(id)).toEqual([])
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

  it('shows a restricted operator only their domains', async () => {
    insertSeedDomains(2, new Date())
    const [own, foreign] = ['example0.com', 'example1.com'].map((domain) => ({
      domain,
      currentRate: 50,
      previousRate: null,
      messages: 100,
    })) as [ComplianceMatch, ComplianceMatch]
    const shared = await createRule()
    recordAlertFiring(shared, [foreign], NOW)
    recordAlertFiring(shared, [foreign, own], NOW + 1)
    const theirs = await createRule('example1.com')
    signInAs('operator', ['example0.com'])

    expect(await (await get(String(shared))).json()).toMatchObject({
      data: [{ firedAt: NOW + 1, matches: [own] }],
    })
    expect((await get(String(theirs))).status).toBe(404)
    const rules = (await (
      await listRules(
        new Request(
          'https://vexa.example.com/api/v1/admin/alert-rules',
        ) as unknown as NextRequest,
      )
    ).json()) as { data: { id: number }[] }
    const ids = rules.data.map(({ id }) => id)
    expect(ids).toContain(shared)
    expect(ids).not.toContain(theirs)
  })
})
