import type { SndsConnectionPublic } from '@/types/snds'

export type UseSndsConnectionReturn = {
  readonly connection: SndsConnectionPublic | null
  /** The connection could not be read, so its state is unknown. */
  readonly loadFailed: boolean
  readonly setConnection: (value: SndsConnectionPublic) => void
}
