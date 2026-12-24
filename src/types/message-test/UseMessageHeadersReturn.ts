import type { AuthResultsField } from './AuthResultsField'
import type { MessageAuthEvidence } from './MessageAuthEvidence'
import type { ReceivedHop } from './ReceivedHop'

export type UseMessageHeadersReturn = {
  readonly text: string
  readonly setText: (text: string) => void
  /** The server the reader trusts; empty until one is chosen. */
  readonly receiver: string
  readonly setReceiver: (receiver: string) => void
  /** The servers in the Received fields, last one first. */
  readonly servers: readonly string[]
  readonly hops: readonly ReceivedHop[]
  readonly authResults: readonly AuthResultsField[]
  readonly evidence: MessageAuthEvidence
}
