import { isSpfRecord } from '@/utils/spf'

export function extractSpfRecordFromTxt(txtRecords: string[][]): string | null {
  return txtRecords.map((chunks) => chunks.join('')).find(isSpfRecord) ?? null
}
