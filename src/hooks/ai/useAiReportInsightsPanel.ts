'use client'

import type { UseAiReportInsightsPanelReturn } from '@/types/ai'
import { useCallback } from 'react'
import { useAiAutoTrigger } from './useAiAutoTrigger'
import { useReportInsights } from './useReportInsights'

/**
 * Presentation hook for the AI report insights panel.
 * Auto-triggers fetch on mount when hasEvents is true.
 */
export function useAiReportInsightsPanel(
  reportId: number,
  hasEvents: boolean,
): UseAiReportInsightsPanelReturn {
  const { state, fetchInsights } = useReportInsights(reportId)

  useAiAutoTrigger(reportId, hasEvents, fetchInsights)

  const handleAnalyze = useCallback(() => {
    void fetchInsights(true)
  }, [fetchInsights])

  return { state, handleAnalyze }
}
