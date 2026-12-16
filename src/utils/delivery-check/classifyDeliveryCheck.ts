import { notReachedDeliveryCheckResult } from '@/constants/delivery-check'
import type {
  DeliveryCheckObservation,
  DeliveryCheckResult,
  DeliveryCheckStageState,
  DeliveryCheckTimeouts,
} from '@/types/delivery-check'
import { classifyPlacement } from './classifyPlacement'
import { classifySmtpReplyCode } from './classifySmtpReplyCode'
import { classifyWaitingStage } from './classifyWaitingStage'
import { measureDeliveryLatency } from './measureDeliveryLatency'

/**
 * Classifies a run stage by stage: connection, SMTP acceptance, arrival and
 * placement. Each stage starts only when the previous one passed, and its
 * budget is counted from that moment.
 */
export function classifyDeliveryCheck(
  observation: DeliveryCheckObservation,
  timeouts: DeliveryCheckTimeouts,
  now: number,
): DeliveryCheckResult {
  const { startedAt, connectedAt, smtpRepliedAt, smtpReplyCode, arrivedAt } =
    observation

  if (connectedAt === null) {
    const connection: DeliveryCheckStageState = observation.connectionFailed
      ? 'failed'
      : classifyWaitingStage(startedAt, timeouts.connectionMs, now)
    return { ...notReachedDeliveryCheckResult, connection }
  }

  if (smtpReplyCode === null || smtpRepliedAt === null) {
    return {
      ...notReachedDeliveryCheckResult,
      connection: 'passed',
      smtpAcceptance: classifyWaitingStage(
        connectedAt,
        timeouts.smtpAcceptanceMs,
        now,
      ),
    }
  }

  const smtpAcceptance = classifySmtpReplyCode(smtpReplyCode)
  if (smtpAcceptance !== 'passed') {
    return {
      ...notReachedDeliveryCheckResult,
      connection: 'passed',
      smtpAcceptance,
    }
  }

  if (arrivedAt === null) {
    return {
      ...notReachedDeliveryCheckResult,
      connection: 'passed',
      smtpAcceptance,
      arrival: classifyWaitingStage(smtpRepliedAt, timeouts.arrivalMs, now),
    }
  }

  return {
    connection: 'passed',
    smtpAcceptance,
    arrival: 'passed',
    placement: classifyPlacement(observation.arrivalFolderRole),
    latencyMs: measureDeliveryLatency(smtpRepliedAt, arrivedAt),
  }
}
