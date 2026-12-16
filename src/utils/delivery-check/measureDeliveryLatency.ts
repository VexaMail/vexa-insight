/** Acceptance-to-arrival time; clock skew between hosts is clamped to zero. */
export function measureDeliveryLatency(
  acceptedAt: number,
  arrivedAt: number,
): number {
  return Math.max(0, arrivedAt - acceptedAt)
}
