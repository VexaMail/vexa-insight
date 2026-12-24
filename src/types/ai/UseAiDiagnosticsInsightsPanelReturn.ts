import type { DiagnosticsInsightsState } from './DiagnosticsInsightsState'

export type UseAiDiagnosticsInsightsPanelReturn = {
  state: DiagnosticsInsightsState
  handleAnalyze: () => void
}
