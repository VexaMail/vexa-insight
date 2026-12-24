import type { ReceivedHop } from '@/types/message-test'

export type ReceivedHopRowProps = Readonly<{
  hop: ReceivedHop
  /** The server the reader trusts. */
  isOwn: boolean
  /** Below that server, where the sender can have written anything. */
  isForgeable: boolean
}>
