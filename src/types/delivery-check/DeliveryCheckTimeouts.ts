/** Per-stage budgets in milliseconds, each counted from the previous stage. */
export type DeliveryCheckTimeouts = {
  connectionMs: number
  smtpAcceptanceMs: number
  arrivalMs: number
}
