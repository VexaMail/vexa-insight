import type { DeliveryCheckPlacement } from './DeliveryCheckPlacement'
import type { DeliveryCheckStageState } from './DeliveryCheckStageState'

/** Classified run: each stage reported separately, never collapsed. */
export type DeliveryCheckResult = {
  connection: DeliveryCheckStageState
  smtpAcceptance: DeliveryCheckStageState
  arrival: DeliveryCheckStageState
  placement: DeliveryCheckPlacement
  /** SMTP acceptance to arrival; null until the message arrives. */
  latencyMs: number | null
}
