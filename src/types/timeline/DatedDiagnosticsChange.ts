import type { DiagnosticsChange } from './DiagnosticsChange'

/** `checkedAt` is unix seconds. */
export type DatedDiagnosticsChange = DiagnosticsChange & {
  readonly checkedAt: number
}
