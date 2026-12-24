import type { DiagnosticsProtocolState } from '@/types/diagnostics'
import type { DiagnosticsChange } from '@/types/timeline'

/** The checks whose severity differs between two runs. */
export function diffDiagnosticsProtocols(
  before: readonly DiagnosticsProtocolState[],
  after: readonly DiagnosticsProtocolState[],
): DiagnosticsChange[] {
  return after.flatMap((to) => {
    const from = before.find(({ id }) => id === to.id)
    if (!from || from.severity === to.severity) return []
    return [
      {
        protocol: to.protocol,
        fromSeverity: from.severity,
        fromState: from.state,
        toSeverity: to.severity,
        toState: to.state,
      },
    ]
  })
}
