import type {
  FailingSourceAccumulator,
  FailingSourceSummary,
  SourcePeriodRow,
} from '@/types/dashboard'
import { addSourceRow } from './addSourceRow'

/**
 * Folds per-domain source rows into one row per IP: totals across domains,
 * the domain it fails most for, sorted by failing messages. A domain where an
 * operator marked the IP a forwarder or unauthorized is left out: those fail
 * as expected.
 */
export function summarizeFailingSources(
  rows: SourcePeriodRow[],
): FailingSourceSummary[] {
  const byIp = new Map<string, FailingSourceAccumulator>()
  for (const row of rows) {
    const expected =
      row.verdict === 'forwarder' || row.verdict === 'unauthorized'
    if (row.currentTotal > 0 && !expected)
      byIp.set(row.ip, addSourceRow(byIp.get(row.ip), row))
  }
  return [...byIp.values()]
    .filter((s) => s.failed > 0)
    .sort((a, b) => b.failed - a.failed)
    .map(({ exampleFailed: _exampleFailed, ...summary }) => summary)
}
