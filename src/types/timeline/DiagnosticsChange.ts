import type { DiagnosticsFindingSeverity } from '@/types/diagnostics'

/** A protocol check that came out better or worse than the time before. */
export type DiagnosticsChange = {
  readonly protocol: string
  readonly fromSeverity: DiagnosticsFindingSeverity
  readonly fromState: string
  readonly toSeverity: DiagnosticsFindingSeverity
  readonly toState: string
}
