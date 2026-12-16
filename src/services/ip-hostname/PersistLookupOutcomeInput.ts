import type { HostnameLookupSchedule } from './HostnameLookupSchedule'
import type { RdnsCheckOutcome } from './RdnsCheckOutcome'

export type PersistLookupOutcomeInput = {
  ip: string
  now: Date
  lookup: RdnsCheckOutcome
  schedule: HostnameLookupSchedule
}
