import type { DeliveryCheckTimeouts } from '@/types/delivery-check'

/** Connection 30 s, SMTP acceptance 2 min, arrival 15 min after acceptance. */
export const defaultDeliveryCheckTimeouts: DeliveryCheckTimeouts = {
  connectionMs: 30_000,
  smtpAcceptanceMs: 120_000,
  arrivalMs: 900_000,
}
