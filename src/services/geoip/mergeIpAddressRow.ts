import { ipAddresses, normalizedEvents } from '@/lib/db'
import type { ReportTransaction } from '@/types/reports'
import { eq, sql } from 'drizzle-orm'

/** Moves the events of address `from` to `to`, renaming the row if it is alone. */
export function mergeIpAddressRow(
  tx: ReportTransaction,
  from: string,
  to: string,
): void {
  const row = (ip: string) =>
    tx.select().from(ipAddresses).where(eq(ipAddresses.ip, ip)).get()
  const source = row(from)
  if (!source) return
  const target = row(to)
  if (!target) {
    tx.update(ipAddresses)
      .set({ ip: to })
      .where(eq(ipAddresses.id, source.id))
      .run()
    return
  }
  tx.update(normalizedEvents)
    .set({ ipAddressId: target.id })
    .where(eq(normalizedEvents.ipAddressId, source.id))
    .run()
  const seconds = (date: Date) => Math.floor(date.getTime() / 1000)
  tx.update(ipAddresses)
    .set({
      firstSeenAt: sql`min(${ipAddresses.firstSeenAt}, ${seconds(source.firstSeenAt)})`,
      lastSeenAt: sql`max(${ipAddresses.lastSeenAt}, ${seconds(source.lastSeenAt)})`,
    })
    .where(eq(ipAddresses.id, target.id))
    .run()
  tx.delete(ipAddresses).where(eq(ipAddresses.id, source.id)).run()
}
