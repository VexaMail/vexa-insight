/**
 * Outcome of one sequential delivery-check stage. `notReached` means an
 * earlier stage did not pass, so this one was never attempted.
 */
export type DeliveryCheckStageState =
  'pending' | 'passed' | 'deferred' | 'failed' | 'timedOut' | 'notReached'
