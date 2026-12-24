import type { MxRecord } from '@/types/diagnostics'

/** MX records with duplicate priority/exchange pairs removed. */
export function uniqueMxRecords<T extends MxRecord>(records: T[]): T[] {
  return [
    ...new Map(
      records.map((record) => [
        `${String(record.priority)}:${record.exchange}`,
        record,
      ]),
    ).values(),
  ]
}
