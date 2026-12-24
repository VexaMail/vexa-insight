import type { PublicReverseDnsReport } from '@/types/public-check'
import { publicCheckState } from './publicCheckState'
import { runPublicReverseDnsCheck } from './runPublicReverseDnsCheck'

/** Null when four addresses are being looked up already. */
export async function getPublicReverseDnsReport(
  address: string,
): Promise<PublicReverseDnsReport | null> {
  const { pendingAddresses } = publicCheckState
  const pending = pendingAddresses.get(address)
  if (pending) return pending
  if (pendingAddresses.size >= 4) return null
  const task = runPublicReverseDnsCheck(address)
  pendingAddresses.set(address, task)
  try {
    return await task
  } finally {
    pendingAddresses.delete(address)
  }
}
