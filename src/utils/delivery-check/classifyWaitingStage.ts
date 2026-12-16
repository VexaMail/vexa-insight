/**
 * State of a stage still waiting for its outcome: timed out once the budget
 * counted from `since` is spent, pending before that.
 */
export function classifyWaitingStage(
  since: number,
  budgetMs: number,
  now: number,
): 'pending' | 'timedOut' {
  return now - since >= budgetMs ? 'timedOut' : 'pending'
}
