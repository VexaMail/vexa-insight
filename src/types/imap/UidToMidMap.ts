import type { UidInfo } from './UidInfo'

export type UidToMidMap = {
  uidToMidMap: Map<number, UidInfo>
  messageIdsToLookup: string[]
}
