import * as db from '@/lib/db'
import { disconnectSnds } from '@/services/snds'
import { renderToStaticMarkup } from 'react-dom/server'
import { beforeAll, expect, it } from 'vitest'
import { SndsReputationPanel } from '../src/components/ips/SndsReputationPanel'
import { replaceSndsStatusRows } from '../src/services/snds/replaceSndsStatusRows'
import { setupTestDb } from './setup/setupTestDb'

beforeAll(() => {
  setupTestDb()
  db.runMigrations()
})

it('forgets which ranges are flagged when SNDS is disconnected', () => {
  replaceSndsStatusRows(
    [
      {
        firstIp: '192.0.2.1',
        lastIp: '192.0.2.9',
        blocked: 'Yes',
        details: null,
        raw: 'row',
      },
    ],
    new Date(),
  )
  disconnectSnds()
  expect(db.getDb().select().from(db.sndsIpStatus).all()).toEqual([])
})

it.each([true, false])('says the last sync failed: %s', (lastSyncFailed) => {
  const html = renderToStaticMarkup(
    <SndsReputationPanel
      panel={{ rows: [], statusRows: [], lastSyncFailed }}
    />,
  )
  expect(html.includes('sync failed')).toBe(lastSyncFailed)
})
