'use client'

import type { UseMarkLegitimateSenderReturn } from '@/types/ips'
import type { SourceVerdict } from '@/types/source-reviews'
import { useCallback } from 'react'
import { useSourceReview } from './useSourceReview'

/**
 * Records the operator verdict `legitimate` for the one domain a source sends
 * for.
 */
export function useMarkLegitimateSender(
  ip: string,
  domain: string,
  initialVerdict: SourceVerdict | null,
): UseMarkLegitimateSenderReturn {
  const { verdict, saving, error, setVerdict } = useSourceReview(
    ip,
    domain,
    initialVerdict,
  )
  const add = useCallback(() => {
    setVerdict('legitimate')
  }, [setVerdict])
  return { listed: verdict === 'legitimate', saving, error, add }
}
