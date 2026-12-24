import type { ReactNode } from 'react'
import type { HealthVerdict } from './HealthVerdict'

/** One health dimension: its name, its verdict, and the facts behind it. */
export type HealthTileProps = {
  readonly title: string
  readonly icon: ReactNode
  readonly verdict: HealthVerdict
  /** The facts: `dt` and `dd` groups. */
  readonly children?: ReactNode
  /** What to say or link to under the facts. */
  readonly note?: ReactNode
}
