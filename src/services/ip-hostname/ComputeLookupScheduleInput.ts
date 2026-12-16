import type { RdnsCheckOutcome } from './RdnsCheckOutcome'

export type ComputeLookupScheduleInput = {
  status: RdnsCheckOutcome['status']
  now: Date
  previousRetryCount: number
  previousSuccessAt: Date | null
}
