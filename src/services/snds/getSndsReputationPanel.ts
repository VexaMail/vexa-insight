import { getAllowedDomainIds } from '@/services/auth'
import type { SndsReputationPanelData } from '@/types/snds'
import { getSndsConnectionRow } from './getSndsConnectionRow'
import { listSndsLatestByIp } from './listSndsLatestByIp'
import { listSndsStatusRows } from './listSndsStatusRows'

/**
 * SNDS data for the IPs page, or null when SNDS was never connected and has
 * nothing stored, so the page shows no empty card to instances not using it.
 * SNDS rows belong to no domain, so a user restricted to some never gets them.
 */
export async function getSndsReputationPanel(): Promise<SndsReputationPanelData | null> {
  if ((await getAllowedDomainIds()) !== null) return null
  const rows = listSndsLatestByIp()
  const connection = getSndsConnectionRow()
  if (rows.length === 0 && !connection?.refreshTokenEncrypted) {
    return null
  }
  return {
    rows,
    lastSyncFailed: connection?.lastSyncStatus === 'error',
    statusRows: listSndsStatusRows(),
  }
}
