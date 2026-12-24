import type { SndsReputationPanelData } from '@/types/snds'

export type SndsReputationCardProps = Omit<
  SndsReputationPanelData,
  'lastSyncFailed'
> &
  Partial<Pick<SndsReputationPanelData, 'lastSyncFailed'>>
