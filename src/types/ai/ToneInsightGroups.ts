import type { DiagnosticsRenderableInsight } from './DiagnosticsRenderableInsight'

export type ToneInsightGroups = {
  improvements: DiagnosticsRenderableInsight[]
  anomalies: DiagnosticsRenderableInsight[]
  informational: DiagnosticsRenderableInsight[]
}
