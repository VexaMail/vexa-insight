import type { SyntheticEvent } from 'react'

export type PublicDkimLookupFormProps = {
  pending: boolean
  submit: (event: SyntheticEvent<HTMLFormElement>) => Promise<void>
}
