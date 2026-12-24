import type { DiagnosticsChange } from '@/types/diagnostics'

/** `checkedAt` is unix seconds. */
export type DatedDiagnosticsChange = DiagnosticsChange & {
  readonly checkedAt: number
}
