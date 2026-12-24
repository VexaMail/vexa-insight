import { ACKNOWLEDGEMENT_MAX_DAYS } from '@/constants/dashboard'
import type { ActionItem } from '@/types/dashboard'
import type { IssueState } from '@/types/issues'
import { DAY_SECONDS } from '@/utils/dates'

/**
 * Reopens an issue whose acknowledgement was for an earlier occurrence: one
 * given before this one started or, when the start is unknown, one older than
 * `ACKNOWLEDGEMENT_MAX_DAYS`.
 */
export function endAcknowledgement(
  item: ActionItem,
  state: IssueState | undefined,
  nowSeconds: number,
): IssueState | undefined {
  if (state?.status !== 'acknowledged') return state
  const validSince =
    item.startedAt ?? nowSeconds - ACKNOWLEDGEMENT_MAX_DAYS * DAY_SECONDS
  return state.updatedAt < validSince ? { ...state, status: 'open' } : state
}
