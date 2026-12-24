import type { SyntheticEvent } from 'react'

export type PublicReverseDnsFormProps = {
  readonly pending: boolean
  readonly submit: (event: SyntheticEvent<HTMLFormElement>) => Promise<void>
}
